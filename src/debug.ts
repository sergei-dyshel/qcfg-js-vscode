/**
 * @file Debug commands and helpers for use in extensions
 */

import { checkNotNull } from "@sergei-dyshel/typescript/error";
import { env } from "vscode";
import type { BaseRequiredCommandMetadata } from "./commands";
import { toggleErrorMessages } from "./error-handling";
import { ExtensionContext } from "./extension-context";
import { Commands } from "./namespaces/commands";

export function defineCommonDebugCommands(metadata: BaseRequiredCommandMetadata) {
  @Commands.Global({ ...metadata })
  class DebugCommands {
    @Commands.GlobalCommand({
      title: "Open extension workspace data directory",
    })
    static async openExtensionGlobalDataDir() {
      const uri = ExtensionContext.storageUri();
      checkNotNull(uri, "No workspace or folder opened");
      await env.openExternal(uri);
    }

    @Commands.GlobalCommand({
      title: "Open extension global data directory",
    })
    static async openExtensionWorkspaceDataDir() {
      await env.openExternal(ExtensionContext.globalStorageUri());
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
