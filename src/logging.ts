/**
 * @file VScode-specific logging infrastructure, integrated with `@sergei-dyshel/node/logging`
 */

import { AnsiColor } from "@sergei-dyshel/node/ansi-color";
import {
  BaseLogFormatter,
  type BaseLogFormatterOptions,
  ConsoleAppender,
  LogFormat,
  type LogHandlerType,
  LogLevel,
  type LogRecord,
  configureLogging as baseConfigureLogging,
} from "@sergei-dyshel/node/logging";
import { assertNotNull } from "@sergei-dyshel/typescript/error";
import { type LogOutputChannel, window } from "vscode";

let channel: LogOutputChannel | undefined;

/**
 * Log handler that logs to vscode output channel.
 */
class OuputChannelLogHandler implements LogHandlerType {
  private formatter: BaseLogFormatter;

  constructor(
    readonly channel: LogOutputChannel,
    readonly options?: {
      formatter?: BaseLogFormatterOptions;
    },
  ) {
    this.formatter = new BaseLogFormatter(this.options?.formatter);
  }

  handle(record: LogRecord) {
    const [fullMessage] = this.formatter.format(record);
    switch (record.level) {
      case LogLevel.TRACE:
        this.channel.trace(fullMessage, ...record.args);
        break;
      case LogLevel.DEBUG:
        this.channel.debug(fullMessage, ...record.args);
        break;
      case LogLevel.INFO:
        this.channel.info(fullMessage, ...record.args);
        break;
      case LogLevel.WARN:
        this.channel.warn(fullMessage, ...record.args);
        break;
      case LogLevel.ERROR:
      case LogLevel.FATAL:
        this.channel.error(fullMessage, ...record.args);
        break;
    }
  }
}

/**
 * Show main logging output channel in UI.
 */
export function showLogChannel() {
  assertNotNull(channel, "Log channel is not initialized yet");
  channel.show();
}

/**
 * Configure logging for extension.
 *
 * Configures handlers:
 *
 * - DevTools console.
 * - Log output channel.
 */
export function configureLogging(name: string) {
  channel = window.createOutputChannel(name, { log: true });
  const channelHandler = new OuputChannelLogHandler(channel);

  baseConfigureLogging({
    handler: {
      formatter: {
        template: [
          AnsiColor.green(name),
          LogFormat.date,
          LogFormat.level,
          LogFormat.instance,
          LogFormat.message,
        ],
        format: {
          level: {
            warn: { colorizeLevel: AnsiColor.yellow },
            error: { colorizeLevel: AnsiColor.red },
          },
          date: { showMilliseconds: true },
          separator: "    ",
        },
      },
      // overriding console.stdout to stderr causes all messages to appear red
      // in DevTools
      appenders: [new ConsoleAppender({ default: true })],
    },
    handlers: [channelHandler],
  });
}
