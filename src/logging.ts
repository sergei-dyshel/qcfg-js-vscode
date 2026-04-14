/**
 * @file VScode-specific logging infrastructure, integrated with `@sergei-dyshel/node/logging`
 */

import {
  BaseLogFormatter,
  type BaseLogFormatterOptions,
  type LogHandlerType,
  LogLevel,
  type LogRecord,
} from "@sergei-dyshel/node/logging";
import { type LogOutputChannel, window } from "vscode";
import { ExtensionContext } from "./extension-context";

/**
 * Log handler that logs to vscode output channel.
 *
 * Must call {@link OuputChannelLogHandler.register} before first use.
 */
export class OuputChannelLogHandler implements LogHandlerType {
  channel!: LogOutputChannel;
  private formatter: BaseLogFormatter;

  constructor(
    readonly options: {
      /** Output channel name */
      name: string;
      formatter?: BaseLogFormatterOptions;
    },
  ) {
    this.formatter = new BaseLogFormatter(this.options.formatter);
  }

  register() {
    this.channel = window.createOutputChannel(this.options.name, { log: true });
    ExtensionContext.get().subscriptions.push(this.channel);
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
