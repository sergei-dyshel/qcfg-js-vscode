import { defaultCompare } from "@sergei-dyshel/typescript/array";
import { assert } from "@sergei-dyshel/typescript/error";
import {
  Location,
  Position,
  Range,
  Selection,
  type TextEditor,
  Uri,
  type ViewColumn,
  window,
} from "vscode";
import { URI } from "./uri";
import { getActiveTextEditor } from "./window";

//
// Position
//

export function positionOffset(pos: Position, offset: { line?: number; character?: number }) {
  return pos.with(pos.line + (offset.line ?? 0), pos.character + (offset.character ?? 0));
}

export function positionAsRange(pos: Position) {
  return new Range(pos, pos);
}
export function positionCompare(pos1: Position, pos2: Position): number {
  return defaultCompare(pos1.line, pos2.line) || defaultCompare(pos1.character, pos2.character);
}

export function positionToString(position: Position) {
  return `${position.line + 1}:${position.character + 1}`;
}

//
// Range
//

/**
 * A range in the editor. This interface is suitable for serialization.
 *
 * Taken from vscode sources. Used in some commands
 */
export interface IRange {
  /**
   * Line number on which the range starts (starts at 1).
   */
  readonly startLineNumber: number;
  /**
   * Column on which the range starts in line `startLineNumber` (starts at 1).
   */
  readonly startColumn: number;
  /**
   * Line number on which the range ends.
   */
  readonly endLineNumber: number;
  /**
   * Column on which the range ends in line `endLineNumber`.
   */
  readonly endColumn: number;
}

export function rangeToIRange(range: Range): IRange {
  return {
    startLineNumber: range.start.line + 1,
    startColumn: range.start.character + 1,
    endLineNumber: range.end.line + 1,
    endColumn: range.end.character + 1,
  };
}

export function rangeAsSelection(range: Range, reverse = false) {
  const anchor = reverse ? range.end : range.start;
  const active = reverse ? range.start : range.end;
  return new Selection(anchor, active);
}

export function rangeStrictlyContains(range: Range, that: Range) {
  return range.contains(that) && !range.isEqual(that);
}

/** Range corresponding to zero-based line numbers */
export function lineRange(startLine: number, endLine?: number) {
  return new Range(new Position(startLine, 0), new Position(endLine ?? startLine + 1, 0));
}

export function rangeIsLinewise(range: Range) {
  return range.start.character === 0 && range.end.character === 0 && !range.isEmpty;
}

export function rangeExpandLinewise(range: Range) {
  return new Range(
    range.start.with(undefined /* line */, 0 /* character */),
    range.end.with(
      range.end.character === 0 && !range.start.isEqual(range.end)
        ? range.end.line
        : range.end.line + 1,
      0 /* character */,
    ),
  );
}

export function rangeToString(range: Range) {
  if (range.isEmpty) return positionToString(range.start);
  return `${positionToString(range.start)}-${positionToString(range.end)}`;
}

export function rangeFromPosition(position: Position) {
  return new Range(position, position);
}

export function rangeCompare(range1: Range, range2: Range): number {
  return positionCompare(range1.start, range2.start) || positionCompare(range1.end, range2.end);
}

//
// Location
//

export function locationCompare(loc1: Location, loc2: Location): number {
  return defaultCompare(loc1.uri.fsPath, loc2.uri.fsPath) || rangeCompare(loc1.range, loc2.range);
}

export function showLocation(
  location: Location,
  options?: {
    viewColumn?: ViewColumn;
    preserveFocus?: boolean;
    preview?: boolean;
  },
): Thenable<TextEditor> {
  return window.showTextDocument(location.uri, {
    selection: location.range,
    ...options,
  });
}

export function locationEquals(loc1: Location, loc2: Location) {
  return URI.equals(loc1.uri, loc2.uri) && loc1.range.isEqual(loc2.range);
}

export function locationToString(location: Location) {
  return `${location.uri.toString()}:${rangeToString(location.range)}`;
}

export function locationStart(loc: Location) {
  return new Location(loc.uri, loc.range.start);
}

export function reverseSelection(sel: Selection): Selection {
  return new Selection(sel.active, sel.anchor);
}

//
// Line number context menu
//

/** Passed as argument to commands running from line number context menu */
export interface LineContext {
  uri: Uri;
  /** 1-based line number */
  lineNumber: number;
}

/** Lines a command runs on, as resolved by {@link getLineRangeContext}. */
export interface LineRangeContext {
  uri: Uri;
  /** 1-based */
  startLine: number;
  /** 1-based */
  endLine: number;
}

/**
 * Resolve the line a command runs on: the clicked line in the line number context menu, otherwise
 * the cursor line of the active editor.
 */
export function getLineContext(contextOrUri: LineContext | Uri | undefined): LineContext {
  if (contextOrUri === undefined || contextOrUri instanceof Uri) {
    const editor = getActiveTextEditor();
    const uri = contextOrUri ?? editor.document.uri;
    assert(URI.equals(uri, editor.document.uri), "Active editor has wrong URI");
    return {
      uri,
      lineNumber: editor.selection.active.line + 1,
    };
  }
  return contextOrUri;
}

/**
 * Resolve the lines a command runs on: the lines of the primary selection of the active editor, or
 * the clicked line in the line number context menu of another editor.
 *
 * In the active editor the line number context menu passes only the clicked line, so the selection
 * is used instead. Right-clicking a line number outside the selection selects that line, and
 * right-clicking one inside the selection keeps it, so the selection always holds the clicked
 * line.
 */
export function getLineRangeContext(contextOrUri: LineContext | Uri | undefined): LineRangeContext {
  if (contextOrUri === undefined || contextOrUri instanceof Uri) {
    const editor = getActiveTextEditor();
    const uri = contextOrUri ?? editor.document.uri;
    assert(URI.equals(uri, editor.document.uri), "Active editor has wrong URI");
    return { uri, ...selectionLines(editor) };
  }
  const { uri, lineNumber } = contextOrUri;
  const editor = window.activeTextEditor;
  if (editor && URI.equals(uri, editor.document.uri)) return { uri, ...selectionLines(editor) };
  return { uri, startLine: lineNumber, endLine: lineNumber };
}

// PRIVATE

/**
 * Get the 1-based lines that the primary selection of the editor covers.
 */
function selectionLines(editor: TextEditor) {
  // a selection ending at column 0 does not cover that line
  const lines = rangeExpandLinewise(editor.selection);
  return { startLine: lines.start.line + 1, endLine: lines.end.line };
}
