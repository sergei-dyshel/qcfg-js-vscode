/* eslint-disable @typescript-eslint/no-extraneous-class */
export class EventEmitter {}

export class TreeItem {}

export class ThemeIcon {}

export class ThemeColor {}

export enum TreeItemCollapsibleState {
  EXPANDED = 0,
}

export class workspace {
  fs = undefined;
}

// eslint-disable-next-line unicorn/no-static-only-class -- mocks the `Uri` class of vscode
export class Uri {
  static from(..._args: any[]) {
    return undefined;
  }
}

export class extensions {}

export class window {}

export class tasks {}

export class commands {}

export class ProcessExecution {}

export class ShellExecution {}

export class Task {}

export class TaskRevealKind {}

export class TaskScope {}

export class TabInputText {}

export class TabInputTextDiff {}

export class TabInputTextMultiDiff {}

export class TabInputWebview {}

export class ProgressLocation {}

export class Disposable {}

export class FileType {}

export class DataTransferItem {}

export class FileDecoration {}

export class MarkdownString {}

export class env {}

export class InputBoxValidationSeverity {}

export class FileChangeType {}

export class StatusBarAlignment {}

export class TextEditorRevealType {}

export class CommentThreadState {}

export class CommentThreadCollapsibleState {}

export class Range {}

export class CommentMode {}

export class comments {}

export class ExtensionMode {}

export class Position {}

export class Location {}

export class CompletionItem {}

export class CodeLens {}

export class DocumentLink {}

export enum CodeActionKind {
  Empty = "",
}

export class CallHierarchyItem {}

export class TypeHierarchyItem {}

export enum SymbolKind {}

export enum TreeItemCheckboxState {
  Checked,
  Unchecked,
}

export class Selection {}

export enum QuickPickItemKind {}

export class RelativePattern {}

export class CallHierarchyIncomingCall {}

export class CallHierarchyOutgoingCall {}

export enum ConfigurationTarget {}

export class FileSystemError {}

export enum CompletionItemKind {}

export class languages {}

export class SnippetString {}

export class TextSearchMatch2 {}

export class DocumentSymbol {}

export class CancellationTokenSource {}

export class WorkspaceEdit {}

export class TaskGroup {}

export enum TaskPanelKind {}

export class Hover {}

export class SymbolInformation {}

export enum DiagnosticSeverity {}

export enum ViewColumn {}

export class SelectionRange {}

export class CommentThreadFocus {}
