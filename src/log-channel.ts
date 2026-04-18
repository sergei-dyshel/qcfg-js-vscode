/**
 * @file Main log output channel used by extension
 *
 *   Exists in separate file mainly to avoid circular dependency between error handling and loggig.
 */
import { assertNotNull } from "@sergei-dyshel/typescript/error";
import type { LogOutputChannel } from "vscode";

let channel: LogOutputChannel | undefined;

export function setLogChannel(ch: LogOutputChannel) {
  channel = ch;
}

export function getLogChannel(): LogOutputChannel {
  assertNotNull(channel, "Log channel is not initialized yet");
  return channel;
}

/**
 * Show main logging output channel in UI.
 */
export function showLogChannel() {
  getLogChannel().show();
}
