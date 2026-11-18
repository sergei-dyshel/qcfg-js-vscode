/**
 * @module
 * Programmatically build vscode "when" clauses.
 *
 * Defines constants (e.g. context key names) as well as the boolean expression primitives (`and`,
 * `or`, `not`) with simple serialization.
 *
 * See https://code.visualstudio.com/api/references/when-clause-contexts.
 */

import { escapeRegExp } from "@sergei-dyshel/typescript";
import { assert } from "@sergei-dyshel/typescript/error";
import { BuiltinCommand } from "../builtin-commands-ns";

export interface Operand {
  toString: () => string;
}

class Literal<T extends number | string> implements Operand {
  constructor(readonly value: T) {}
  toString() {
    return String(this.value);
  }
}

export class Context implements Operand {
  constructor(readonly key: string) {}
  toString() {
    return this.key;
  }
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- T constrains set() value type for callers
class UserContext<T extends BuiltinCommand.ContextValue> extends Context {
  async set(value: T) {
    await BuiltinCommand.setContext(this.key, value);
  }
}

export const UserStringContext = UserContext<string>;

export class StringContext extends Context {
  equals(other: string) {
    return new Binary(this, "==", new Literal(other));
  }
  notEquals(other: string) {
    return new Binary(this, "!=", new Literal(other));
  }
  match(other: string) {
    return Binary.match(this, other);
  }
  startsWith(other: string) {
    return this.match(`^${escapeRegExp(other)}`);
  }
  in(...values: string[]) {
    return or(...values.map((value) => this.equals(value)));
  }
}

export class UriContext extends StringContext {
  hasScheme(scheme: string) {
    return this.startsWith(scheme + ":");
  }
}

/**
 * Context whose value is a comma-separated list of flags, built with {@link Flags}, which
 * {@link FlagsContext.has} matches one flag of.
 *
 * NOTE: every context over the same key, such as `viewItem`, shares one flag namespace, so a flag
 * name must be unique across the node classes of a view.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- T constrains has() argument type for callers
export class FlagsContext<T extends string> extends Context {
  has(other: T) {
    return Binary.match(this, `(^|,)${other}($|,)`);
  }
}

const MATCHES = "=~";
type Operator = "==" | "!=" | typeof MATCHES;

const MAX_PRIORITY = 10;
const MIN_PRIORITY = 0;

export abstract class Clause {
  protected abstract stringImpl(): string;

  constructor(readonly priority: number = MIN_PRIORITY) {
    assert(priority < MAX_PRIORITY);
  }

  toString(outerPriority = MAX_PRIORITY) {
    if (outerPriority < this.priority) return `(${this.stringImpl()})`;
    return this.stringImpl();
  }
}

class Binary extends Clause {
  constructor(
    readonly left: Operand,
    readonly op: Operator,
    readonly right: Operand,
  ) {
    super(1 /* priority */);
  }

  static match(left: Operand, right: string) {
    return new Binary(left, MATCHES, new Literal(`/${right}/`));
  }

  stringImpl() {
    return `${this.left.toString()} ${this.op} ${this.right.toString()}`;
  }
}

class And extends Clause {
  constructor(readonly clauses: readonly Clause[]) {
    super(2 /* priority */);
  }

  stringImpl(): string {
    return this.clauses.map((cl) => cl.toString(this.priority)).join(" && ");
  }
}

class Or extends Clause {
  constructor(readonly clauses: readonly Clause[]) {
    super(3 /* priority */);
  }

  stringImpl(): string {
    return this.clauses.map((cl) => cl.toString(this.priority)).join(" || ");
  }
}

class Not extends Clause {
  constructor(readonly clause: Clause) {
    super();
  }

  stringImpl(): string {
    return "!" + this.clause.toString(this.priority);
  }
}

export class BooleanContext extends Clause {
  constructor(private readonly key: string) {
    super();
  }

  stringImpl() {
    return this.key;
  }

  not() {
    return new Not(this);
  }
}

export class UserBooleanContext extends BooleanContext {
  private readonly context: UserContext<boolean>;
  constructor(key: string) {
    super(key);
    this.context = new UserContext<boolean>(key);
  }
  async set(value = true) {
    await this.context.set(value);
  }

  async unset() {
    await this.context.set(false);
  }
}

export function and(...clauses: readonly (Clause | boolean)[]): Clause {
  for (const cl of clauses) if (isFalse(cl)) return False;
  const realClauses = clauses.filter((cl) => !isTrue(cl)) as Clause[];
  if (realClauses.length === 0) return True;
  if (realClauses.length === 1) return realClauses[0];
  return new And(realClauses);
}

/**
 * Like {@link and} but consider `undefined` as `true`.
 */
export function combine(...clauses: readonly (Clause | boolean | undefined)[]) {
  const definedClauses = clauses.filter((cl) => cl !== undefined);
  if (definedClauses.length === 0) return undefined;
  const result = and(...definedClauses);
  return isTrue(result) ? undefined : result;
}

export function or(...clauses: readonly (Clause | boolean)[]): Clause {
  for (const cl of clauses) if (isTrue(cl)) return True;
  const realClauses = clauses.filter((cl) => !isFalse(cl)) as Clause[];
  if (realClauses.length === 0) return True;
  if (realClauses.length === 1) return realClauses[0];
  return new Or(realClauses);
}

export function not(clause: boolean): boolean;
export function not(clause: Clause): Not;
export function not(clause: Clause | boolean) {
  if (typeof clause === "boolean") return !clause;
  return new Not(clause);
}

class BooleanLiteral extends Clause {
  constructor(public readonly value: boolean) {
    super();
  }

  stringImpl() {
    return String(this.value);
  }
}

export function isFalse(clause: Clause | boolean) {
  return clause === false || (clause instanceof BooleanLiteral && !clause.value);
}

export function isTrue(clause: Clause | boolean) {
  return clause === true || (clause instanceof BooleanLiteral && clause.value);
}

export const False = new BooleanLiteral(false);
export const True = new BooleanLiteral(true);

export const commentController = new StringContext("commentController");
export const commentThreadIsEmpty = new BooleanContext("commentThreadIsEmpty");
export const resourceScheme = new StringContext("resourceScheme");
export const activeEditor = new StringContext("activeEditor");
export const view = new StringContext("view");
export const viewItem = new StringContext("viewItem");
export const commentIsEmpty = new BooleanContext("commentIsEmpty");
export const diffEditorOriginalUri = new UriContext("diffEditorOriginalUri");
export const diffEditorModifiedUri = new UriContext("diffEditorModifiedUri");

export const inMultiDiffEditor = activeEditor.equals("multiDiffEditor");

export const fileResourceScheme = resourceScheme.equals("file");
export const remoteResourceScheme = resourceScheme.equals("vscode-remote");

export const activeWebviewPanelId = new StringContext("activeWebviewPanelId");

/** Extension is running in development mode */
export const isDevelopment = new BooleanContext("isDevelopment");

export const editorFocus = new BooleanContext("editorFocus");
export const editorTextFocus = new BooleanContext("editorTextFocus");
export const editorHasMultipleSelections = new BooleanContext("editorHasMultipleSelections");
export const editorHasSelection = new BooleanContext("editorHasSelection");
export const editorReadonly = new BooleanContext("editorReadonly");
export const editorHasDefinitionProvider = new BooleanContext("editorHasDefinitionProvider");
export const editorHasReferenceProvider = new BooleanContext("editorHasReferenceProvider");
export const inputFocus = new BooleanContext("inputFocus");
export const inQuickOpen = new BooleanContext("inQuickOpen");
export const listFocus = new BooleanContext("listFocus");
export const suggestWidgetVisible = new BooleanContext("suggestWidgetVisible");
export const referenceSearchVisible = new BooleanContext("referenceSearchVisible");
export const referenceSearchTreeFocused = new BooleanContext("referenceSearchTreeFocused");
export const searchViewletFocus = new BooleanContext("searchViewletFocus");
export const treeElementCanCollapse = new BooleanContext("treeElementCanCollapse");
export const treeElementCanExpand = new BooleanContext("treeElementCanExpand");
export const explorerViewletVisible = new BooleanContext("explorerViewletVisible");
export const filesExplorerFocus = new BooleanContext("filesExplorerFocus");
export const explorerResourceReadonly = new BooleanContext("explorerResourceReadonly");
export const commentEditorFocused = new BooleanContext("commentEditorFocused");

/**
 * Mapping from context keys (flags) to boolean values
 *
 * By supplying a correct union of context keys as template parameter you can ensure that all of the
 * are covered in the record.
 */
export type FlagsMap<T extends string> = Record<T, boolean>;

/**
 * Build tree item context value out of flags map.
 */
// REFACTOR: make lowercase
export function Flags<T extends string>(flags: FlagsMap<T>) {
  const val = Object.keys(flags)
    .filter((key) => flags[key as T])
    .join(",");
  // context must be non-empty string, otherwise comment thread does not refresh
  return val != "" ? val : " ";
}
