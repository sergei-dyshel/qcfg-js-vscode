/**
 * @file Debug commands and helpers for use in extensions
 */

import { checkNotNull } from "@sergei-dyshel/typescript/error";
import type { BaseRequiredCommandMetadata } from "./commands";
import { toggleErrorMessages } from "./error-handling";
import { ExtensionContext } from "./extension-context";
import { Commands } from "./namespaces/commands";
import { openPathExternal, type OpenPathExternalConfig } from "./open-external";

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
