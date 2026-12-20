/**
 * @file Typed wrappers over VSCode's persistent storage (mementos).
 *
 *   Exposes single-value and keyed-object storage in either global or workspace scope, along with
 *   access to the underlying memento and on-disk storage path.
 *
 *   Storage keys are already scoped to the extension by VSCode, so they need no extension-specific
 *   prefix — name them after what they store and nothing more. Can add version when the stored
 *   format actually changes incompatibly and the old value must be ignored.
 */

import type { Memento } from "vscode";
import { ExtensionContext } from "./extension-context";

export enum PersistentScope {
  GLOBAL = "global",
  WORKSPACE = "workspace",
}

export interface PersistentStorage<T> {
  get: () => T;
  update: (value: T) => Promise<void>;
}

export function getMemento(scope: PersistentScope) {
  return scope === PersistentScope.GLOBAL
    ? ExtensionContext.get().globalState
    : ExtensionContext.get().workspaceState;
}

export function getStoragePath(scope: PersistentScope) {
  return scope === PersistentScope.GLOBAL
    ? ExtensionContext.get().globalStorageUri.fsPath
    : ExtensionContext.get().storageUri?.fsPath;
}

/**
 * Wrapper for reading/writing to persistent storage.
 *
 * NOTE: Can be initialized at any time, but `get/update` are only allowed after extension is
 * activated.
 */
export class PersistentState<T> implements PersistentStorage<T> {
  constructor(
    /** Name of key in persistent storage */
    private readonly key: string,

    /** Value to return in `get` is not set before */
    private readonly defaultValue: T,

    /** Scope of persistent storage */
    private readonly scope: PersistentScope,
  ) {}

  /**
   * Read the stored value, or the default value when none is stored.
   *
   * NOTE: the memento returns its cached value itself, and the default value is shared too, so an
   * object or array that `get` returns must be copied before it is changed. A change made in place
   * shows in every later `get` of the window without being stored.
   */
  get(): T {
    return this.memento().get<T>(this.key, this.defaultValue);
  }

  async update(value: T): Promise<void> {
    return this.memento().update(this.key, value);
  }

  async delete(): Promise<void> {
    return this.memento().update(this.key, undefined);
  }

  private memento(): Memento {
    return getMemento(this.scope);
  }
}

export class PersistentObject<T> {
  constructor(
    /** Name of key in persistent storage */
    private readonly key: string,
    /** Scope of persistent storage */
    private readonly scope: PersistentScope,
  ) {}

  get(key: string): T | undefined {
    const obj = this.object();
    return obj ? obj[key] : undefined;
  }

  async set(key: string, value: T) {
    const obj = this.object() ?? {};
    obj[key] = value;
    await this.memento().update(this.key, obj);
  }

  async delete(key: string) {
    const obj = this.object();
    if (!obj) return;
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
    delete obj[key];
    await this.memento().update(this.key, obj);
  }

  private object() {
    return this.memento().get<Record<string, T>>(this.key);
  }

  private memento(): Memento {
    return getMemento(this.scope);
  }
}
