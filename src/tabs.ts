import { normalizeArray } from "@sergei-dyshel/typescript/array";
import { fail } from "@sergei-dyshel/typescript/error";
import { isConstructor, type Arrayable } from "@sergei-dyshel/typescript/types";
import {
  commands,
  TabInputText,
  TabInputTextDiff,
  TabInputTextMultiDiff,
  window,
  type Tab,
  type TabGroup,
  type TabInputCustom,
  type TabInputNotebook,
  type TabInputNotebookDiff,
  type TabInputTerminal,
  type TabInputWebview,
  type ViewColumn,
} from "vscode";
import { focusNextGroup } from "./builtin-commands";

/** Possible classes for {@link Tab["input"]} instance */
export type TabInputClass =
  | typeof TabInputText
  | typeof TabInputTextDiff
  | typeof TabInputTextMultiDiff
  | typeof TabInputCustom
  | typeof TabInputWebview
  | typeof TabInputNotebook
  | typeof TabInputNotebookDiff
  | typeof TabInputTerminal;

export type FindTabPredicate = NonNullable<Arrayable<TabInputClass>> | ((_: Tab) => boolean);

export function tabMatches(tab: Tab, predicate: FindTabPredicate) {
  if (typeof predicate === "function" && !isConstructor(predicate))
    return (predicate as (_: Tab) => boolean)(tab);
  for (const cls of normalizeArray(predicate)) if (tab.input instanceof cls) return true;
  return false;
}

/**
 * Find tab group with active tab of one of given types
 *
 * @param toTheSide Always return group to the side of the active one (will split if needed)
 */
export async function findTabGroup(
  predicate: FindTabPredicate,
  toTheSide?: boolean,
): Promise<TabGroup | undefined>;
export async function findTabGroup(predicate: FindTabPredicate, toTheSide: true): Promise<TabGroup>;
export async function findTabGroup(
  predicate: FindTabPredicate,
  toTheSide = false,
): Promise<TabGroup | undefined> {
  const tabGroups = window.tabGroups.all;
  const activeTabGroup = window.tabGroups.activeTabGroup;

  // return current active tabgroup if its active tab matches predicate
  if (activeTabGroup.activeTab && tabMatches(activeTabGroup.activeTab, predicate))
    return activeTabGroup;

  // if only one tabgroup exists, split it
  if (tabGroups.length === 1) {
    if (toTheSide) {
      await commands.executeCommand("workbench.action.splitEditorRight");
      return window.tabGroups.all[1];
    }
    return tabGroups[0];
  }

  // return any other tabgroup whose active tab matches predicate
  for (const tabGroup of tabGroups) {
    if (tabGroup.activeTab && tabMatches(tabGroup.activeTab, predicate)) return tabGroup;
  }

  // return any other tabgroup, there should be at least one
  if (toTheSide) {
    for (const tabGroup of tabGroups) if (tabGroup !== activeTabGroup) return tabGroup;
    fail("No tab group found");
  }

  return;
}

export async function getViewColumnToTheSide() {
  const tabGroup = await findTabGroup(
    (tab) => tab === window.tabGroups.activeTabGroup.activeTab,
    true /* toTheSide*/,
  );
  return tabGroup.viewColumn;
}

export function findTextTabGroup(toTheSide = false) {
  return findTabGroup(TabInputText, toTheSide);
}

export function findDiffTabGroup(toTheSide = false) {
  return findTabGroup([TabInputTextDiff, TabInputTextMultiDiff], toTheSide);
}

/** Best-effort try to cycle groups until current group has this view column */
export async function focusViewColumn(viewColumn: ViewColumn) {
  const firstGroup = window.tabGroups.activeTabGroup;
  while (window.tabGroups.activeTabGroup.viewColumn != viewColumn) {
    await focusNextGroup();
    if (window.tabGroups.activeTabGroup == firstGroup) {
      // didn't find
      return;
    }
  }
}
