import { jsoncParser } from "@sergei-dyshel/typescript";
import { assert } from "@sergei-dyshel/typescript/error";
import type { Awaitable } from "@sergei-dyshel/typescript/types";
import { basename } from "node:path";
import * as vscode from "vscode";
import { BuiltinCommand } from "./builtin-commands-ns";
import { documentRange } from "./document";
import { ExtensionContext } from "./extension-context";
import { Extensions } from "./extensions";
import { Message } from "./namespaces/message";
import { getActiveTextEditor } from "./window";

export namespace ProposedApi {
  /**
   * Allowlist given extension by modifying argv.json
   *
   * @returns True if extension was not allowlisted before, `undefined` if editing argv.json failed,
   *   which leaves its editor open.
   */
  export async function allowlistExtension(extensionId: string) {
    await vscode.commands.executeCommand("workbench.action.configureRuntimeArguments");
    const editor = getActiveTextEditor();
    const document = editor.document;
    assert(basename(document.fileName) === "argv.json", "Could not open runtime arguments file");
    const text = editor.document.getText();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const json = jsoncParser.parse(text);
    const KEY = "enable-proposed-api";
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const allowlist = json[KEY] as string[] | undefined;
    if (allowlist && Array.isArray(allowlist) && allowlist.includes(extensionId)) {
      await BuiltinCommand.closeActiveEditor();
      return false;
    }
    const newArray = [...(allowlist ?? []), extensionId];
    const edit = jsoncParser.modify(editor.document.getText(), [KEY], newArray, {
      formattingOptions: { insertSpaces: true, tabSize: 2 },
    });
    const newText = jsoncParser.applyEdits(text, edit);
    if (
      !(await editor.edit((builder) => builder.replace(documentRange(document), newText))) ||
      !(await document.save())
    )
      return undefined;
    await BuiltinCommand.closeActiveEditor();
    return true;
  }

  /**
   * Detect if extension is using proposed APIs and is not allowlisted. If so - propose user to add
   * allowlist.
   *
   * @param callback Function to run that should use some proposed API. If now allowlist, the
   *   function is expected to fail.
   */
  export async function detectAllowlist<T>(callback: () => Awaitable<T>) {
    const name = Extensions.name(ExtensionContext.get().extension);
    try {
      return await callback();
    } catch (err) {
      if (err instanceof Error && err.message.includes("CANNOT use API proposal")) {
        if (
          !(await Message.confirm(
            `Extension "${name}" is using proposed APIs and needs to be allowlisted in runtime arguments. Do you want to proceed?`,
            true /* modal */,
          ))
        )
          return;
        const allowlisted = await allowlistExtension(ExtensionContext.get().extension.id);
        if (allowlisted === undefined) {
          await Message.showModal(
            "error",
            "Editing the runtime arguments file failed.",
            `Add "${ExtensionContext.get().extension.id}" to its "enable-proposed-api" list by hand.`,
          );
          return;
        }
        if (!allowlisted) {
          await Message.showModal(
            "error",
            "Extension is already allowlisted. Try restarting the editor again.",
          );
          return;
        }
        await Message.showModal(
          "info",
          "Now please restart the editor. Note that you need to quiet entire application, not just close single window.",
        );
        return;
      }
      throw err;
    }
  }

  /**
   * Detect proposed api allowlisting using example API.
   *
   * The assumption is that all packages that use this library also inherit all proposed APIs.
   */
  export async function detectStandard() {
    const disposable = await detectAllowlist(() =>
      vscode.window.registerQuickDiffProvider("a", {}, "a", "b"),
    );
    if (disposable) disposable.dispose();
  }
}
