/**
 * @file VScode-specific logging infrastructure, integrated with `@sergei-dyshel/node/logging`
 */

import { AnsiColor } from "@sergei-dyshel/node/ansi-color";
import {
  type BaseLogFormatOptions,
  type BaseLogFormatterOptions,
  ConsoleAppender,
  LogFormat,
  LogFormatter,
  LogHandler,
  type LogHandlerType,
  LogLevel,
  LogLevels,
  type LogRecord,
  RootLogger,
  type SerializeOptions,
  configureLogging as baseConfigureLogging,
} from "@sergei-dyshel/node/logging";
import { assertNotNull } from "@sergei-dyshel/typescript/error";
import { inspect } from "node:util";
import { type LogOutputChannel, window } from "vscode";
import { Commands } from "./namespaces/commands";
import { GenericQuickPick } from "./quick-pick";

let channel: LogOutputChannel | undefined;

const logger = RootLogger.get();

/**
 * Show main logging output channel in UI.
 */
export function showLogChannel() {
  assertNotNull(channel, "Log channel is not initialized yet");
  channel.show();
}

let consoleHandler: LogHandler | undefined;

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
  const channelHandler = new LogOutputChannelLogHandler(channel, {
    formatter: {
      format: {
        separator: "\t",
      },
      template: LogFormat.FULL_BASE,
      serializeArgs: true,
      serialize: inspect,
    },
  });

  consoleHandler = new LogHandler({
    // overriding console.stdout to stderr causes all messages to appear red
    // in DevTools
    appenders: [new ConsoleAppender({ default: true })],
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
  });

  baseConfigureLogging({
    handlers: [consoleHandler, channelHandler],
  });
}

export function defineCommonLoggingCommands(metadata: Commands.BaseRequiredCommandMetadata) {
  @Commands.Global({ ...metadata })
  class LoggingCommands {
    @Commands.GlobalCommand({
      title: "Show log panel",
    })
    static showLogPanel() {
      showLogChannel();
    }

    @Commands.GlobalCommand({
      title: "Set console log level",
    })
    static async setConsoleLogLevel() {
      assertNotNull(consoleHandler, "Console log is not initialized yet");
      await promptForLevel(consoleHandler, "console");
    }
  }

  return LoggingCommands;
}

async function promptForLevel(handler: LogHandler, name: string) {
  const qp = new GenericQuickPick<LogLevel>(
    (level) => ({
      label: LogLevels.toString(level),
    }),
    [...LogLevels.values],
  );
  if (handler.level) qp.activeItem = handler.level;
  const level = await qp.select();
  if (level !== undefined) {
    handler.level = level;
    logger.info(`Set ${name} log level to ${LogLevels.toString(level)}`);
  }
}

/**
 * Log handler that logs to vscode output channel.
 *
 * Leaving {@link SerializeOptions.serializeArgs} as false will force using vscode's builtin
 * serialization (`JSON.stringify`).
 *
 * Also {@link BaseLogFormatOptions.separator} must be either space (default) or tab, due to [parsing
 * regex]{@link https://github.com/sergei-dyshel/vscode/blob/072586267e68ece9a47aa43f8c108e0dcbf44622/src/vs/workbench/contrib/output/common/outputChannelModel.ts#L29}
 */
class LogOutputChannelLogHandler implements LogHandlerType {
  private formatter: LogFormatter;

  constructor(
    readonly channel: LogOutputChannel,
    readonly options?: {
      formatter?: BaseLogFormatterOptions & SerializeOptions;
    },
  ) {
    this.formatter = new LogFormatter(this.options?.formatter);
  }

  handle(record: LogRecord) {
    const [fullMessage, args] = this.formatter.format(record);
    switch (record.level) {
      case LogLevel.TRACE:
        this.channel.trace(fullMessage, ...args);
        break;
      case LogLevel.DEBUG:
        this.channel.debug(fullMessage, ...args);
        break;
      case LogLevel.INFO:
        this.channel.info(fullMessage, ...args);
        break;
      case LogLevel.WARN:
        this.channel.warn(fullMessage, ...args);
        break;
      case LogLevel.ERROR:
      case LogLevel.FATAL:
        this.channel.error(fullMessage, ...args);
        break;
    }
  }
}
