/**
 * @file VScode-specific logging infrastructure, integrated with `@sergei-dyshel/node/logging`
 */

import { AnsiColor } from "@sergei-dyshel/node/ansi-color";
import {
  configureLogging as baseConfigureLogging,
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
  LogSerialize,
  registerLogHandlers,
  RootLogger,
  type SerializeOptions,
} from "@sergei-dyshel/node/logging";
import { assertNotNull } from "@sergei-dyshel/typescript/error";
import { mkdir, open } from "node:fs/promises";
import { join } from "node:path";
import { type LogOutputChannel, window } from "vscode";
import { ExtensionContext } from "./extension-context";
import { setLogChannel, showLogChannel } from "./log-channel";
import { Commands } from "./namespaces/commands";
import { openPathExternal, type OpenPathExternalConfig } from "./open-external";
import { GenericQuickPick } from "./quick-pick";

const logger = RootLogger.get();

/** Max length of log argument before truncation */
const MAX_ARG_LENGTH = 1024;

/** Max number of lines log argument before truncation */
const MAX_ARG_LINES = 6;

let consoleHandler: LogHandler | undefined;

let logFilePath: string | undefined;
let fileHandler: LogHandler | undefined;

/**
 * Configure logging for extension.
 *
 * Configures handlers:
 *
 * - DevTools console.
 * - Log output channel.
 */
export async function configureLogging(name: string) {
  const channel = window.createOutputChannel(name, { log: true });
  setLogChannel(channel);
  const channelHandler = new LogOutputChannelLogHandler(channel, {
    formatter: {
      template: [LogFormat.module, LogFormat.instance, LogFormat.message],
      serialize: LogSerialize.limitLength({ maxLength: MAX_ARG_LENGTH, maxLines: MAX_ARG_LINES }),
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

  logFilePath = await getLogFilePath(name);
  if (logFilePath) {
    fileHandler = new LogHandler({
      level: LogLevel.DEBUG,
      appenders: [
        new ConsoleAppender({
          filehandle: await open(logFilePath, "w"),
        }),
      ],
      formatter: {
        format: {
          separator: "   ",
        },
        template: LogFormat.FULL,
      },
    });

    registerLogHandlers(fileHandler);

    logger.info("Logging to " + logFilePath);
  }
}

export function defineCommonLoggingCommands(
  metadata: Commands.BaseRequiredCommandMetadata,
  options?: {
    openPathExternalConfig?: OpenPathExternalConfig;
  },
) {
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

    @Commands.GlobalCommand({
      title: "Set file log level",
    })
    static async setFileLogLevel() {
      assertNotNull(fileHandler, "File log is not initialized");
      await promptForLevel(fileHandler, "file");
    }

    @Commands.GlobalCommand({
      title: "Reveal log file",
    })
    static async revealLogFile() {
      assertNotNull(logFilePath, "File log is not initialized");
      await openPathExternal(logFilePath, { config: options?.openPathExternalConfig });
    }
  }

  return LoggingCommands;
}

async function getLogFilePath(name: string) {
  const wsStorageUri = ExtensionContext.storageUri();
  if (wsStorageUri) {
    const wsStoragePath = wsStorageUri.fsPath;
    await mkdir(wsStoragePath, { recursive: true });
    return join(wsStoragePath, name + ".log");
  }
  return undefined;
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
 * Leaving {@link SerializeOptions.serialize} unset will force using vscode's builtin serialization
 * (`JSON.stringify`).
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
