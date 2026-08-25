/**
 * @file
 *
 *   Open filesystem paths and URI links in external programs. Supports default configuration
 */

import { zod } from "@sergei-dyshel/typescript/zod";
import { env, Uri, window } from "vscode";
import { BuiltinCommand } from "./builtin-commands-ns";
import { Config } from "./config";
import { Message } from "./namespaces/message";
import { RemoteEnv } from "./remote-dev";

/** Common options when prompt for action on filesystem path or URI */
export interface OpenExternalPromptOptions {
  /**
   * Title for input when prompting.
   */
  title?: string;
}

//
// Filesystem path
//

/** Common options when prompt for action on filesystem path */
export interface OpenPathExternalPromptOptions extends OpenExternalPromptOptions {
  /**
   * The path is a directory, instead of revealing directory itself, show it contents.
   */
  directory?: boolean;
}

/**
 * Open filesystem path externally by either:
 *
 * - Revealing in OS file explorer
 * - Copying to clipboard
 * - Presenting input box for user to choose
 */
export async function openPathExternal(
  path: string,
  options?: OpenPathExternalPromptOptions & {
    /**
     * Config property for default action.
     *
     * If not given, default to 'Prompt'.
     */
    config?: OpenPathExternalConfig;
  },
) {
  let action = options?.config?.get() ?? DEFAULT;
  if (action == DEFAULT) action = RemoteEnv.current() ? "Prompt" : "Reveal";
  switch (action) {
    case "Copy":
      await env.clipboard.writeText(path);
      Message.short("Copied path to clipboard: " + path);
      break;
    case "Reveal":
      await revealPathInOs(path, options?.directory);
      break;
    case "Prompt":
      await promptOpenPathExternal(path, options);
      break;
  }
}

export async function promptOpenPathExternal(
  path: string,
  options?: OpenPathExternalPromptOptions,
) {
  const result = await window.showInputBox({
    title: options?.title,
    value: path,
    valueSelection: [0, path.length],
    prompt: "Press Enter to reveal or Esc to cancel",
  });
  if (result) {
    await revealPathInOs(path, options?.directory);
  }
}

/**
 * If the path is a directory, instead of revealing directory itself, show it contents.
 */
export async function revealPathInOs(path: string, directory = false) {
  if (directory) {
    await env.openExternal(Uri.file(path));
  } else {
    await BuiltinCommand.revealFileInOs(Uri.file(path));
  }
}

const DEFAULT = "Default";

const pathConfigSchema = zod.enum([DEFAULT, "Reveal", "Copy", "Prompt"]).default(DEFAULT);

export type OpenPathExternalConfig = Config.PropertyObject<typeof pathConfigSchema>;

export const openPathExternalConfigProperty = Config.property({
  schema: pathConfigSchema,
  scope: "machine",
  description: "Action to perform for opening filesystem path externally",
  markdownEnumDescriptions: [
    "`Reveal` for local environment and `Prompt` for remote environment",
    "Reveal in OS file explorer",
    "Copy path to clipboard",
    "Prompt for action",
  ],
});

//
// URI
//

export async function promptOpenUriExternal(uri: Uri, options?: OpenExternalPromptOptions) {
  const uriStr = uri.toString(true /* skipEncoding */);
  const result = await window.showInputBox({
    title: options?.title,
    value: uriStr,
    valueSelection: [0, uriStr.length],
    prompt: "Press Enter to open in browser or Esc to cancel",
  });
  if (result) {
    await env.openExternal(Uri.parse(result));
  }
}

const uriConfigSchema = Config.boolean(false);

export const openUriExternalConfigProperty = Config.property({
  schema: uriConfigSchema,
  description: "Prompt before opening URI in browser",
});

/**
 * Open URI link externally by either (according to configuration):
 *
 * - Opening with OS.
 * - Presenting input box to user so that they could just copy to clipboard themselves.
 */
export async function openUriExternal(
  uri: Uri,
  options?: OpenExternalPromptOptions & {
    /**
     * Config property for default action.
     *
     * If not given, default to 'Prompt'.
     */
    config?: Config.PropertyObject<typeof uriConfigSchema>;
  },
) {
  const shouldPrompt = options?.config?.get() ?? false;
  if (shouldPrompt) {
    await promptOpenUriExternal(uri, options);
  } else {
    await env.openExternal(uri);
  }
}
