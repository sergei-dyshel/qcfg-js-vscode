import { UserCancelError } from "@sergei-dyshel/typescript/error";
import type { Awaitable } from "@sergei-dyshel/typescript/types";
import type { Config } from "@sergei-dyshel/vscode/config";
import { setTimeout } from "node:timers/promises";
import { ProgressLocation, window, type MessageOptions, type Progress } from "vscode";
import type { DisposableLike } from "./disposable";

type Severity = "info" | "warn" | "error";

function showImpl<T extends string>(
  severity: Severity,
  message: string,
  options: MessageOptions,
  ...items: T[]
): Thenable<T | undefined> {
  const func = {
    ["info"]: window.showInformationMessage,
    ["warn"]: window.showWarningMessage,
    ["error"]: window.showErrorMessage,
  }[severity];

  return func(message, options, ...items);
}

async function selectImpl<T>(
  askFn: typeof ask,
  severity: Severity,
  message: string,
  items: [item: string, callback: () => Awaitable<T>][],
): Promise<T | undefined> {
  const answer = await askFn(severity, message, ...items.map(([item]) => item));
  if (!answer) return;
  const [_, callback] = items.find(([item]) => item === answer)!;
  return await callback();
}

export function show(severity: Severity, message: string) {
  void showImpl(severity, message, {});
}

export function showModal(severity: Severity, message: string, detail?: string) {
  return showImpl(severity, message, { modal: true, detail });
}

export function ask<T extends readonly string[]>(
  severity: Severity,
  message: string,
  ...items: T
): Thenable<(typeof items)[number] | undefined> {
  return showImpl(severity, message, {}, ...items);
}

/**
 * Show message with button, execute callback depending on button pressed
 */
export async function select<T>(
  severity: Severity,
  message: string,
  ...items: [item: string, callback: () => Awaitable<T>][]
): Promise<T | undefined> {
  return selectImpl(ask, severity, message, items);
}

/**
 * Like {@link ask} but shows the message as a modal dialog.
 */
export function askModal<T extends readonly string[]>(
  severity: Severity,
  message: string,
  ...items: T
): Thenable<(typeof items)[number] | undefined> {
  return showImpl(severity, message, { modal: true }, ...items);
}

/**
 * Like {@link select} but shows the message as a modal dialog.
 */
export async function selectModal<T>(
  severity: Severity,
  message: string,
  ...items: [item: string, callback: () => Awaitable<T>][]
): Promise<T | undefined> {
  return selectImpl(askModal, severity, message, items);
}

/**
 * Ask a yes/no question whose answer the user can make permanent in `property`.
 *
 * The "Always" and "Never" answers store themselves in `property` and the question is not asked
 * again while it holds them. An answer from `extraAnswers` is returned as given.
 */
export async function confirmWithConfig<E extends string = never>(
  message: string,
  property: Config.PropertyObject<typeof Config.confirmSchema>,
  options?: {
    /** Show the message as a modal dialog. */
    modal?: boolean;

    /** Answers offered before "Yes" and returned as given when chosen. */
    extraAnswers?: readonly E[];
  },
): Promise<boolean | E> {
  switch (property.get()) {
    case "always":
      return true;
    case "never":
      return false;
    case "ask": /* fallthrough */
  }

  const answers = [...(options?.extraAnswers ?? []), "Yes", "No", "Always", "Never"] as const;
  // XXX: if only ERROR guarantees message will not disappear on timeout
  // consider removing option of severity
  // see: https://github.com/microsoft/vscode/issues/90452
  const answer = options?.modal
    ? await askModal("info", message, ...answers)
    : await ask("error", message, ...answers);
  switch (answer) {
    case "No":
      return false;
    case undefined:
      throw new UserCancelError("User cancelled dialog");
    case "Yes":
      return true;
    case "Always":
      await property.update("always", true);
      return true;
    case "Never":
      await property.update("never", true /* global */);
      return false;
    default:
      return answer;
  }
}

export async function confirm(message: string, modal = false): Promise<boolean> {
  const answers = ["Yes", "No"] as const;
  // Use ERROR message to prevent it disappearing on timeout
  const answer = modal
    ? await askModal("info", message, ...answers)
    : await ask("error", message, ...answers);
  switch (answer) {
    case "No":
    case undefined:
      return false;
    case "Yes":
      return true;
  }
}

const DEFAULT_SHORT_TIMEOUT_MS = 3000;

/**
 * Show notification banner which will be dismissed manually or by timer.
 *
 * @param text Notification message text. No icons ( $(...) ) or newlines are allowed.
 * @param timeoutMs Timeout in milliseconds to dismiss the message. Defaults to
 *   {@link DEFAULT_SHORT_TIMEOUT_MS}. If `0` will show until manually cancelled (with
 *   {@link ShortNotificationMessage.cancel}).
 * @returns Object of type {@link ShortNotificationMessage} which can be used to modify or cancel the
 *   notification.
 */
export function short(text: string, timeoutMs?: number): DisposableLike {
  return new ShortNotificationMessage(text, timeoutMs);
}

/**
 * Internal implementation for {@link short}.
 */
class ShortNotificationMessage implements DisposableLike {
  constructor(text: string, timeoutMs?: number) {
    this.cancelPromise = new Promise((resolve, _reject) => {
      this.resolveCancel = resolve;
    });

    const promises = [this.cancelPromise];
    timeoutMs ??= DEFAULT_SHORT_TIMEOUT_MS;
    if (timeoutMs !== 0) promises.push(setTimeout(timeoutMs));

    this.promise = window.withProgress(
      {
        location: ProgressLocation.Notification,
      },
      async (progress, _token) => {
        this.progress = progress;
        this.progress.report({ message: text, increment: 99.9 });
        await Promise.race(promises);
        this.progress.report({ increment: 100 });
      },
    );
  }

  async wait() {
    return this.promise;
  }

  cancel() {
    this.resolveCancel();
  }

  dispose() {
    this.cancel();
  }

  private readonly promise: Thenable<void>;
  private resolveCancel!: () => void;
  private readonly cancelPromise: Promise<void>;
  private progress!: Progress<{
    message?: string | undefined;
    increment?: number | undefined;
  }>;
}
