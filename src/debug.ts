/**
 * @file Debug commands and helpers for use in extensions
 */

import { isJsonSerializable } from "@sergei-dyshel/typescript";
import { checkNotNull } from "@sergei-dyshel/typescript/error";
import { inspect, type InspectOptions } from "node:util";
import { window, workspace } from "vscode";
import type { BaseRequiredCommandMetadata } from "./commands";
import { toggleErrorMessages } from "./error-handling";
import { ExtensionContext } from "./extension-context";
import { Commands } from "./namespaces/commands";
import { openPathExternal, type OpenPathExternalConfig } from "./open-external";

/**
 * Define the common debug commands of an extension, such as toggling error messages.
 */
export function defineCommonDebugCommands(
  metadata: BaseRequiredCommandMetadata,
  options?: {
    openPathExternalConfig?: OpenPathExternalConfig;
  },
) {
  const config = options?.openPathExternalConfig;

  @Commands.Global({ ...metadata })
  class DebugCommands {
    @Commands.GlobalCommand({
      title: "Open extension workspace data directory",
    })
    static async openExtensionGlobalDataDir() {
      const uri = ExtensionContext.storageUri();
      checkNotNull(uri, "No workspace or folder opened");
      await openPathExternal(uri.fsPath, { config, directory: true });
    }

    @Commands.GlobalCommand({
      title: "Open extension global data directory",
    })
    static async openExtensionWorkspaceDataDir() {
      await openPathExternal(ExtensionContext.globalStorageUri().fsPath, {
        config,
        directory: true,
      });
    }

    @Commands.GlobalCommand({
      title: "Toggle error messages",
    })
    static toggleErrorMessages() {
      toggleErrorMessages();
    }
  }

  return DebugCommands;
}

/**
 * Dump arbitrary value to text and show in untitled text editor.
 *
 * Can be used for debugging, for example for inspecting large objects that `console.log()` will
 * choke on (vscode specific limitation).
 */
export async function dumpToTextEditor(
  value: any,
  options?: {
    /**
     * Serialization method for non-string values
     *
     * By default use JSON when JSON-serializable objects, otherwise `util.inspect`
     */
    serialize?: "json" | "inspect";
    /**
     * Indentation for JSON. See {@link JSON.stringify}.
     *
     * By default use `editor.tabSize` setting for JSON
     */
    space?: number | string;
    inspect?: InspectOptions;
  },
) {
  workspace.getConfiguration();
  const openOptions = (() => {
    if (typeof value === "string") return { content: value };
    let serialize = options?.serialize;
    serialize ??= isJsonSerializable(value) ? "json" : "inspect";
    switch (serialize) {
      case "json":
        return {
          language: "json",
          content: JSON.stringify(
            value,
            undefined,
            options?.space ??
              workspace.getConfiguration("", { languageId: "json" }).get<number>("editor.tabSize"),
          ),
        };
      case "inspect":
        return { content: inspect(value, options?.inspect) };
    }
  })();

  return window.showTextDocument(await workspace.openTextDocument(openOptions));
}
