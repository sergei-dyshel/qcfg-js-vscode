import { normalizeArray } from "@sergei-dyshel/typescript/array";
import type { Arrayable } from "@sergei-dyshel/typescript/types";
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

function tabInputMatches(tab: Tab, tabInputClass: Arrayable<TabInputClass>) {
  for (const cls of normalizeArray(tabInputClass)) if (tab.input instanceof cls) return true;
  return false;
}

/**
 * Find tab group with active tab of one of given types
 *
 * @param toTheSide Always return group to the side of the active one (will split if needed)
 */
export async function findTabGroup(
  tabInputClass: Arrayable<TabInputClass>,
  toTheSide = false,
): Promise<TabGroup | undefined> {
  const tabGroups = window.tabGroups.all;
  if (tabGroups.length === 1) {
    if (toTheSide) {
      await commands.executeCommand("workbench.action.splitEditorRight");
      return window.tabGroups.all[1];
    }
    return tabGroups[0];
  }
  const activeTabGroup = window.tabGroups.activeTabGroup;
  if (activeTabGroup.activeTab && tabInputMatches(activeTabGroup.activeTab, tabInputClass))
    return activeTabGroup;
  for (const tabGroup of tabGroups) {
    if (!tabGroup.activeTab) continue;
    if (toTheSide && tabGroup !== activeTabGroup) return tabGroup;
    if (tabInputMatches(tabGroup.activeTab, tabInputClass)) return tabGroup;
  }
  return;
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
