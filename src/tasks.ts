/**
 * @file Lightweight wrapper around VSCode's `tasks` API.
 *
 *   Exposes a simple {@link run} entry point for executing a task described by {@link Parameters} and
 *   an {@link Execution} handle that tracks the task's exit code and lifetime.
 */

import { randomAlphaNumChars, type AbortSignalContext } from "@sergei-dyshel/node";
import {
  joinCommand,
  logRun,
  resolveAbortSignal,
  RunResult,
  type Command,
  type Runner,
  type RunOptions,
} from "@sergei-dyshel/node/runner";
import { deepMerge } from "@sergei-dyshel/typescript/deep-merge";
import { assert, AssertionError } from "@sergei-dyshel/typescript/error";
import { filterDefinedValues } from "@sergei-dyshel/typescript/object";
import {
  ProcessExecution,
  ShellExecution,
  Task,
  tasks,
  TaskScope,
  type TaskDefinition,
  type TaskEndEvent,
  type TaskExecution,
  type TaskPresentationOptions,
  type TaskProcessEndEvent,
  type WorkspaceFolder,
} from "vscode";
import { listen } from "./error-handling";
import { ExtensionContext } from "./extension-context";

/** Parameters used to construct and execute a VSCode task via {@link run}. */
export interface Parameters {
  /**
   * Task definition; see {@link Task.definition}.
   *
   * NOTE: when task with identical definition is already running, new task will be blocked
   */
  definition: TaskDefinition;

  /** Human-readable task name; see {@link Task.name}. */
  name: string;

  /**
   * Identifier of the task's source (e.g. extension id); see {@link Task.source}.
   *
   * Will be prepended to terminal name.
   */
  source: string;

  /**
   * Workspace folder or global/workspace scope the task runs in; see {@link Task.scope}.
   *
   * When `undefined`, the task is created without a scope (using the deprecated unscoped `Task`
   * constructor).
   */
  scope?: WorkspaceFolder | TaskScope;

  /** What the task actually runs (process or shell command); see {@link Task.execution}. */
  execution: ProcessExecution | ShellExecution;

  /** How the task's terminal is shown; see {@link Task.presentationOptions}. */
  presentationOptions?: TaskPresentationOptions;

  /**
   * When raised, the task's underlying execution is terminated.
   *
   * If `undefined`, the ambient {@link AbortSignalContext} signal (if any) is used. Pass `null` to
   * opt out of any signal handling entirely.
   */
  abortSignal?: AbortSignal | null;
}

/** Handle to a running task; tracks its exit code and end-of-task event. */
export class Execution {
  constructor(readonly taskExecution: TaskExecution) {
    const { promise, resolve } = Promise.withResolvers<number | undefined>();
    this.endPromise = promise;
    this.resolveEnd = resolve;
  }

  /** Process exit code; `undefined` until the task's process has ended. */
  get exitCode(): number | undefined {
    return this.exitCode_;
  }

  /** Wait for the task to fully end; resolves with the process exit code. */
  wait(): Promise<number | undefined> {
    return this.endPromise;
  }

  // PRIVATE

  /** Called by {@link onDidEndTaskProcess} to capture the exit code. */
  setExitCode(exitCode: number | undefined) {
    this.exitCode_ = exitCode;
  }

  /** Called by {@link onDidEndTask} once the task fully ended. */
  end() {
    this.resolveEnd(this.exitCode_);
  }

  private exitCode_: number | undefined;
  private readonly endPromise: Promise<number | undefined>;
  private readonly resolveEnd: (exitCode: number | undefined) => void;
}

/** Run a task described by `parameters` and return a handle to track it. */
export async function run(parameters: Parameters): Promise<Execution> {
  assert(isRegistered, "Can not run before registering the module");

  const task = new Task(
    parameters.definition,
    parameters.scope ?? TaskScope.Global,
    parameters.name,
    parameters.source,
    parameters.execution,
  );

  if (parameters.presentationOptions) task.presentationOptions = parameters.presentationOptions;
  const taskExecution = await tasks.executeTask(task);
  const execution = new Execution(taskExecution);
  allExecutions.set(task, execution);
  const abortSignal = resolveAbortSignal(parameters.abortSignal);
  if (abortSignal) {
    const onAbort = () => {
      taskExecution.terminate();
    };
    if (abortSignal.aborted) onAbort();
    else abortSignal.addEventListener("abort", onAbort, { once: true });
  }
  return execution;
}

/**
 * Register the module's VSCode event listeners.
 *
 * Must be called exactly once at extension activation, before any calls to {@link run}.
 */
export function register() {
  assert(!isRegistered, "tasks.register() called twice");
  isRegistered = true;
  ExtensionContext.get().subscriptions.push(
    listen(tasks.onDidEndTaskProcess, onDidEndTaskProcess),
    listen(tasks.onDidEndTask, onDidEndTask),
  );
}

/** Run options accepted by the task-based runner returned by {@link runner}. */
export interface TaskRunnerOptions extends RunOptions {
  /** How the task's terminal is shown; see {@link Task.presentationOptions}. */
  presentationOptions?: TaskPresentationOptions;
}

export function runner(taskSource: string, options?: TaskRunnerOptions): Runner<TaskRunnerOptions> {
  return async (command, opts) => {
    const mergedOptions = deepMerge(options, opts);
    logRun(command, mergedOptions.log);

    const execution = await run({
      /**
       * Random ID will make each task unique preventing VSCOde from blocking tasks with same
       * parameters
       */
      definition: { type: RUNNER_TASK_TYPE, id: randomAlphaNumChars(12) },
      name: joinCommand(command),
      source: taskSource,
      scope: TaskScope.Global,
      execution: buildExecution(command, mergedOptions),
      abortSignal: mergedOptions.signal,
      presentationOptions: mergedOptions.presentationOptions,
    });

    await execution.wait();
    const result = new TaskRunResult(command, mergedOptions, execution);
    if (mergedOptions.check) result.check();
    return result;
  };
}

/** {@link RunResult} backed by a VSCode task execution. */
export class TaskRunResult extends RunResult {
  constructor(
    command: Command,
    options: RunOptions | undefined,
    public readonly execution: Execution,
  ) {
    super(command, options);
  }

  override get exitCode() {
    return this.execution.exitCode ?? null;
  }

  override get stdout(): never {
    throw notCapturedError("stdout");
  }

  override get stderr(): never {
    throw notCapturedError("stderr");
  }

  override get stdoutBuffer(): never {
    throw notCapturedError("stdoutBuffer");
  }
}

// PRIVATE

/** Task definition type used by tasks created through {@link runner}. */
const RUNNER_TASK_TYPE = "qcfg-runner";

/** Whether {@link register} has been called; gates {@link run} and prevents double-registration. */
let isRegistered = false;

function notCapturedError(stream: string) {
  return new AssertionError(`${stream} is not captured by VSCode task runner`);
}

function buildExecution(command: Command, options: RunOptions): ProcessExecution | ShellExecution {
  const env = options.env ? filterDefinedValues(options.env) : undefined;
  const shellExecOptions = {
    cwd: options.cwd,
    env,
    executable: typeof options.shell === "string" ? options.shell : undefined,
  };
  const procExecOptions = { cwd: options.cwd, env };
  if (typeof command === "string") {
    return options.shell
      ? new ShellExecution(command, shellExecOptions)
      : new ProcessExecution(command, [], procExecOptions);
  }
  if (options.shell)
    return new ShellExecution(joinCommand(command, true /* shell */), shellExecOptions);
  const [cmd, ...args] = command;
  return new ProcessExecution(cmd, args, procExecOptions);
}

function onDidEndTaskProcess(event: TaskProcessEndEvent) {
  const execution = allExecutions.get(event.execution.task);
  if (!execution) return;
  execution.setExitCode(event.exitCode);
}

function onDidEndTask(event: TaskEndEvent) {
  const execution = allExecutions.get(event.execution.task);
  if (!execution) return;
  execution.end();
  allExecutions.delete(event.execution.task);
}

const allExecutions = new Map<Task, Execution>();
