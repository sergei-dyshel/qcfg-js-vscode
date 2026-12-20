/** @file Special vscode commands defined as functions. */

import { assert, assertNotNull, fail } from "@sergei-dyshel/typescript/error";
import {
  commands,
  TextEditorRevealType,
  Uri,
  ViewColumn,
  type FormattingOptions,
  type Range,
  type TextDocumentShowOptions,
  type TextEdit,
} from "vscode";
import { rangeAsSelection, rangeToIRange } from "./location";
import { URI } from "./uri";
import { getActiveTextEditor } from "./window";

export type ContextValue = null | number | string | boolean | string[] | Record<string, any>;

export async function setContext(name: string, value: ContextValue) {
  await commands.executeCommand("setContext", name, value);
}

/** Focus current window */
export function focusWindow() {
  return commands.executeCommand("workbench.action.focusWindow");
}

/** Various directions for editor/tab-group navigation/movement */
export enum ViewDirection {
  Last = "Last",
}

/**
 * `workbench.action.focus*EditorGroup`
 */
export async function focusEditorGroup(viewColumn: ViewColumn | ViewDirection.Last) {
  switch (viewColumn) {
    case ViewDirection.Last:
      return commands.executeCommand("workbench.action.focusLastEditorGroup");
    case ViewColumn.Active:
      return commands.executeCommand("workbench.action.focusActiveEditorGroup");
    case ViewColumn.Beside:
      fail("ViewColumn.Beside is not supported for focusTabGroup() function");
      break;
    case ViewColumn.One:
      return commands.executeCommand("workbench.action.focusFirstEditorGroup");
    case ViewColumn.Two:
      return commands.executeCommand("workbench.action.focusSecondEditorGroup");
    case ViewColumn.Three:
      return commands.executeCommand("workbench.action.focusThirdEditorGroup");
    case ViewColumn.Four:
      return commands.executeCommand("workbench.action.focusFourthEditorGroup");
    case ViewColumn.Five:
      return commands.executeCommand("workbench.action.focusFifthEditorGroup");
    case ViewColumn.Six:
      return commands.executeCommand("workbench.action.focusSixthEditorGroup");
    case ViewColumn.Seven:
      return commands.executeCommand("workbench.action.focusSeventhEditorGroup");
    case ViewColumn.Eight:
      return commands.executeCommand("workbench.action.focusEighthEditorGroup");
    case ViewColumn.Nine:
      return commands.executeCommand("workbench.action.focusNinthEditorGroup");
  }

  fail("Unexpected view column", viewColumn);
}

/** Includes other windows */
export async function focusNextGroup() {
  return commands.executeCommand("workbench.action.focusNextGroup");
}

/** Includes other windows */
export async function focusPreviousGroup() {
  return commands.executeCommand("workbench.action.focusPreviousGroup");
}

/** Within current window only */
export async function focusLeftGroup() {
  return commands.executeCommand("workbench.action.focusNextGroup");
}

/** Within current window only */
export async function focusRightGroup() {
  return commands.executeCommand("workbench.action.focusRightGroup");
}

export function closeActiveTextEditor() {
  return commands.executeCommand("workbench.action.closeActiveEditor");
}

export async function openFileDiff(
  label: string,
  fromUri: Uri,
  toUri: Uri,
  options?: ViewColumn | TextDocumentShowOptions,
) {
  await commands.executeCommand("vscode.diff", fromUri, toUri, label, options);
}

export async function executeFormatDocumentProvider(
  uri: Uri,
  options?: FormattingOptions,
): Promise<TextEdit[] | undefined> {
  return commands.executeCommand("vscode.executeFormatDocumentProvider", uri, options);
}

export interface MultiDiffEditorResource {
  /**
   * The left hand side text editor to open inside a diff editor.
   */
  originalUri: Uri;

  /**
   * The right hand side text editor to open inside a diff editor.
   */
  modifiedUri: Uri;
}

export interface MultiDiffEditorRevealOptions {
  /**
   * Must be one of resources.
   */
  modifiedUri: Uri;

  /** Range to reveal and select. */
  range?: Range;
}

export interface MultiDiffEditorOptions {
  /**
   * A unique identifier of this multi diff editor input. If a second multi diff editor with the
   * same uri is opened, the existing one is revealed instead (even if the resources list is
   * different!).
   */
  multiDiffSourceUri?: Uri;

  /**
   * The list of resources to compare. If not set, the resources are dynamically derived from the
   * {@link MultiDiffEditorOptions.multiDiffSourceUri}.
   */
  resources?: MultiDiffEditorResource[];

  /** Reveal specific range in of the files */
  reveal?: MultiDiffEditorRevealOptions;
}

/**
 * Open a multi-diff editor with the given title and options, then select the range to reveal.
 */
export async function openMultiDiffEditor(
  title: string,
  options: MultiDiffEditorOptions,
): Promise<void> {
  const reveal = options.reveal;

  // verify that revealed URI is one of diff resources
  // vscode does this check itself but we better catch it early
  if (reveal) {
    assertNotNull(options.resources);
    const resourceToReveal = options.resources.find((resource) =>
      URI.equals(resource.modifiedUri, reveal.modifiedUri),
    );
    assertNotNull(
      resourceToReveal,
      "reveal URI in multi-file diff editor command must be one of resources'",
    );
  }

  await commands.executeCommand("_workbench.openMultiDiffEditor", {
    ...options,
    title,
    reveal: reveal
      ? {
          ...reveal,
          // command accetps only serializable range
          range: reveal.range ? rangeToIRange(reveal.range) : undefined,
        }
      : undefined,
  });

  /**
   * NOTE: we can't verify window.tabGroups.activeTabGroup.activeTab.input here since activeTabGroup
   * won't update if auxilary window was focused
   */

  // vscode doesn't reveal specific range reliably so we need to adjust manually
  if (!reveal?.range) return;
  const editor = getActiveTextEditor();
  assert(
    URI.equals(editor.document.uri, reveal.modifiedUri),
    "Expected active editor to be modified resource of multi-diff editor",
  );
  /**
   * Vscode only scrolls to the range and does not select it. Accidental press of e.g. arrow keys
   * will scroll back to previous location
   */
  editor.selection = rangeAsSelection(reveal.range);
  /** If range is not visible, put it in the center. */
  editor.revealRange(reveal.range, TextEditorRevealType.InCenterIfOutsideViewport);
}

export function restartExtensionHost() {
  return commands.executeCommand("workbench.action.restartExtensionHost");
}

export function reloadWindow() {
  return commands.executeCommand("workbench.action.reloadWindow");
}

export function quitVscode() {
  return commands.executeCommand("workbench.action.quit");
}

export function closeActiveEditor() {
  return commands.executeCommand("workbench.action.closeActiveEditor");
}

/**
 * Open workspace/folder
 *
 * See
 * {@link https://github.com/sergei-dyshel/vscode/blob/78a1c2301661c322bac61f1db87d7c950705bedb/src/vs/workbench/browser/actions/workspaceCommands.ts#L167}
 * for details
 */
export async function openFolder(
  path: string | Uri,
  newWindow?:
    | boolean
    | {
        forceNewWindow?: boolean;
        forceReuseWindow?: boolean;
        noRecentEntry?: boolean;
        forceLocalWindow?: boolean;
        forceProfile?: string;
        forceTempProfile?: boolean;
      },
) {
  const uri = typeof path === "string" ? Uri.file(path) : path;
  return commands.executeCommand("vscode.openFolder", uri, newWindow);
}

/**
 * Arguments for "Find in files" command
 *
 * Source: grep vscode source for IFindInFilesArgs
 */
export interface FindInFilesArgs {
  query?: string;
  replace?: string;
  preserveCase?: boolean;
  triggerSearch?: boolean;
  filesToInclude?: string;
  filesToExclude?: string;
  isRegex?: boolean;
  isCaseSensitive?: boolean;
  matchWholeWord?: boolean;
  useExcludeSettingsAndIgnoreFiles?: boolean;
  onlyOpenEditors?: boolean;
  showIncludesExcludes?: boolean;
}

export async function findInFiles(args?: FindInFilesArgs) {
  await commands.executeCommand("workbench.action.findInFiles", args);
}

export async function addComment(options?: { range?: Range; fileComment?: boolean }) {
  await commands.executeCommand("workbench.action.addComment", options);
}

export async function expandAllComments() {
  await commands.executeCommand("workbench.action.expandAllComments");
}

export async function expandUnresolvedComments() {
  await commands.executeCommand("workbench.action.expandUnresolvedComments");
}

export async function collapseAllComments() {
  await commands.executeCommand("workbench.action.collapseAllComments");
}

/** Copied from `preferences.contribution.ts` */

interface IOpenSettingsActionOptions {
  openToSide?: boolean;
  query?: string;
  revealSetting?: {
    key: string;
    edit?: boolean;
  };
  focusSearch?: boolean;
}

export async function openSettings(options?: string | IOpenSettingsActionOptions) {
  return commands.executeCommand("workbench.action.openSettings", options);
}

/**
 * Open a walkthrough on the Getting Started page.
 *
 * When `walkthroughID` is omitted the Welcome page opens. A string selects a walkthrough category;
 * an object additionally reveals a specific step. For an extension-contributed walkthrough the
 * category id is `<publisher>.<extensionName>#<walkthroughId>` and the step id is
 * `<category>#<stepId>`.
 *
 * See `workbench.action.openWalkthrough` in
 * https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/welcomeGettingStarted/browser/gettingStarted.contribution.ts
 */
export async function openWalkthrough(
  walkthroughID?: string | { category: string; step: string },
  optionsOrToSide: boolean | { toSide?: boolean; inactive?: boolean } = {},
) {
  await commands.executeCommand(
    "workbench.action.openWalkthrough",
    walkthroughID,
    // vscode chokes on `undefined`
    optionsOrToSide,
  );
}

export async function openDeveloperTools() {
  return commands.executeCommand("workbench.action.webview.openDeveloperTools");
}

export async function terminalMoveIntoNewWindow() {
  return commands.executeCommand("workbench.action.terminal.moveIntoNewWindow");
}

export async function revealFileInOs(uri: Uri) {
  return commands.executeCommand("revealFileInOS", uri);
}

export async function quickOpen() {
  return commands.executeCommand("workbench.action.quickOpen");
}

export async function openPreviousEditorFromHistory() {
  return commands.executeCommand("workbench.action.openPreviousEditorFromHistory");
}

export async function gotoSymbol() {
  return commands.executeCommand("workbench.action.gotoSymbol");
}

export async function showAllSymbols() {
  return commands.executeCommand("workbench.action.showAllSymbols");
}

export async function terminalScrollToBottom() {
  return commands.executeCommand("workbench.action.terminal.scrollToBottom");
}

/**
 * Change read-only status of current editor
 *
 * @param value `true` to make read-only, `false` to make writable
 *
 *   See `updateReadonly` in
 *   https://github.com/sergei-dyshel/vscode/blob/072586267e68ece9a47aa43f8c108e0dcbf44622/src/vs/workbench/services/filesConfiguration/common/filesConfigurationService.ts#L242
 */
export async function setActiveEditorReadonlyInSession(value: boolean | "toggle" | "reset" = true) {
  switch (value) {
    case true:
      await commands.executeCommand("workbench.action.files.setActiveEditorReadonlyInSession");
      break;
    case false:
      await commands.executeCommand("workbench.action.files.setActiveEditorWriteableInSession");
      break;
    case "toggle":
      await commands.executeCommand("workbench.action.files.toggleActiveEditorReadonlyInSession");
      break;
    case "reset":
      await commands.executeCommand("workbench.action.files.resetActiveEditorReadonlyInSession");
      break;
  }
}

/**
 * Show markdown preview of given URI, which is provided by builtin markdown extension.
 *
 * Implementation is based on internas, see
 * https://github.com/sergei-dyshel/vscode/blob/072586267e68ece9a47aa43f8c108e0dcbf44622/extensions/markdown-language-features/src/commands/showPreview.ts#L64
 */
export async function markdownShowPreview(
  uri: Uri,
  options?: {
    sideBySide?: boolean;
    locked?: boolean;
  },
) {
  if (options?.sideBySide) {
    await commands.executeCommand("markdown.showPreviewToSide", uri, { locked: options.locked });
  } else {
    await commands.executeCommand("markdown.showPreview", uri, undefined, {
      locked: options?.locked,
    });
  }
}

/**
 * Go to specific file inside multi-diff editor
 */
export async function multiDiffEditorGoToFile(uri: Uri) {
  await commands.executeCommand("multiDiffEditor.goToFile", uri);
}

/**
 * Get list of all command palette actions
 *
 * See:
 * https://github.com/sergei-dyshel/vscode/blob/fc3def6774c76082adf699d366f31a557ce5573f/src/vs/workbench/contrib/preferences/browser/preferencesActions.ts#L235
 */
export async function getAllCommands(filterByPrecondition?: boolean) {
  return commands.executeCommand("_getAllCommands", filterByPrecondition) as Promise<
    {
      command: string;
      label: string;
      description?: string;
      precondition?: string;
      keybinding: string;
    }[]
  >;
}
