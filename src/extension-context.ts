import { assert, assertNotNull } from "@sergei-dyshel/typescript/error";
import * as vscode from "vscode";
import type { ExtensionManifest } from "./extensions";

export namespace ExtensionContext {
  let currentContext: vscode.ExtensionContext | undefined;

  /**
   * Alias to {@link vscode.ExtensionContext} to avoid name clash
   */
  export type Type = vscode.ExtensionContext;

  export function get() {
    assertNotNull(currentContext, `Extension is not activated`);
    return currentContext;
  }

  export function globalStorageUri() {
    // fix sceme from `vscode-userdata` to 'file'
    return get().globalStorageUri.with({ scheme: "file" });
  }

  export function storageUri() {
    // fix sceme from `vscode-userdata` to 'file'
    return get().storageUri?.with({ scheme: "file" });
  }

  export function inDevelopmentMode() {
    return get().extensionMode === vscode.ExtensionMode.Development;
  }

  export function set(context: vscode.ExtensionContext | undefined) {
    assert(currentContext === undefined, "Extension context already set");
    currentContext = context;
  }

  export function packageJSON() {
    return get().extension.packageJSON as ExtensionManifest;
  }
}
