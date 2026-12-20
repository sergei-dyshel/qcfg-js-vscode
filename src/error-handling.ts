import type { StackFrameFormatOptions } from "@sergei-dyshel/node/callsites";
import { LogLevel, RootLogger } from "@sergei-dyshel/node/logging";
import {
  NonCriticalError,
  UserCancelError,
  causedByInstance,
  formatError,
  wrapWithCatch,
} from "@sergei-dyshel/typescript/error";
import type { AnyFunction } from "@sergei-dyshel/typescript/types";
import type { TextEditor, TextEditorEdit } from "vscode";
import * as vscode from "vscode";
import { BuiltinCommand } from "./builtin-commands-ns";
import { ExtensionContext } from "./extension-context";
import { showLogChannel } from "./log-channel";
import { Message } from "./namespaces/message";

const logger = RootLogger.get();

let errorMessagesEnabled = true;

export function toggleErrorMessages() {
  errorMessagesEnabled = !errorMessagesEnabled;
  const text = errorMessagesEnabled ? "ENABLED" : "DISABLED";
  Message.short("Error messages " + text);
}

interface ReportErrorsParams {
  prefix?: string;
}

/**
 * Log the error and, depending on how critical it is, show it to the user.
 */
export function handleError(
  err: unknown,
  options?: {
    /**
     * Handle the error as critical one.
     *
     * By default (if undefined) - infer from source exception class type.
     */
    critical?: boolean;
    /** Prefix for message shown as notification */
    msgPrefix?: string;
    /** Prefix for log message. `null` disables default prefix. */
    logPrefix?: string | null;
  },
) {
  const stackFrameFormat: StackFrameFormatOptions = {
    file: ExtensionContext.inDevelopmentMode() ? "url" : "relative",
  };

  // prefer, in this order: empty (if null) => options => default
  const logPrefix = (default_: string) =>
    options?.logPrefix === null ? "" : (options?.logPrefix ?? default_ + ": ");

  if (options?.critical !== true && causedByInstance(err, UserCancelError)) {
    logger.logError(err, {
      prefix: logPrefix("User aborted"),
      level: LogLevel.WARN,
      hideName: true,
      stackFrameFormat,
    });
  } else if (
    options?.critical !== true &&
    (options?.critical === false || causedByInstance(err, NonCriticalError))
  ) {
    const cause = causedByInstance(err, NonCriticalError)!;
    logger.logError(err, {
      prefix: logPrefix("Non-critical exception thrown"),
      level: cause.severity === "error" ? LogLevel.ERROR : LogLevel.WARN,
      hideName: true,
      stackFrameFormat,
    });
    Message.short(formatError(cause, { hideName: true }));
    // Message.show(cause.severity, formatError(cause, { hideName: true }));
  } else {
    logger.logError(err, {
      prefix: logPrefix("Exception thrown"),
      stackFrameFormat,
      showData: true,
    });
    if (errorMessagesEnabled) {
      const msg = (options?.msgPrefix ?? "") + formatError(err, { showCause: true });
      const showLog = "Show log";
      const showConsole = "Show console";
      void Message.ask("error", msg, showLog, showConsole).then((result) => {
        if (result === showLog) {
          showLogChannel();
        } else if (result === showConsole) {
          void BuiltinCommand.openDeveloperTools();
        }
      });
    }
  }
}

export function reportErrorsAndRethrow<F extends AnyFunction>(
  func: F,
  options?: ReportErrorsParams,
) {
  return wrapWithCatch(func, (err) => {
    handleError(err, { msgPrefix: options?.prefix });
    throw err;
  }) as F;
}

export function reportErrorsNoRethrow<T extends AnyFunction>(
  func: T,
  options?: ReportErrorsParams,
) {
  return wrapWithCatch(func, (err) => {
    handleError(err, { msgPrefix: options?.prefix });
    return undefined;
  });
}

export function registerCommand(command: string, callback: AnyFunction): vscode.Disposable {
  return vscode.commands.registerCommand(
    command,
    reportErrorsNoRethrow(callback, { prefix: `Failed to run command "${command}": ` }),
  );
}

export function registerTextEditorCommand(
  command: string,
  callback: (textEditor: TextEditor, edit: TextEditorEdit, ...args: any[]) => void,
): vscode.Disposable {
  return vscode.commands.registerTextEditorCommand(
    command,
    reportErrorsNoRethrow(callback, { prefix: `Failed to run command "${command}": ` }),
  );
}

export function reportAsyncErrors<T>(promise: Thenable<T>) {
  void (async () => {
    try {
      await promise;
    } catch (err) {
      handleError(err);
    }
  })();
}

export function listen<T>(
  event: vscode.Event<T>,
  listener: (e: T) => void | Thenable<void>,
): vscode.Disposable {
  return event(reportErrorsNoRethrow(listener));
}
