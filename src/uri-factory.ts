import type { Flat } from "@sergei-dyshel/typescript";
import { assert } from "@sergei-dyshel/typescript/error";
import type { Awaitable } from "@sergei-dyshel/typescript/types";
import * as vscode from "vscode";
import { When } from "./when";

/**
 * Construct and parse URIs that are used to identify resources of special type.
 */
export class UriFactory<S extends Flat.Schema> {
  constructor(
    /** Unique URI scheme */
    public readonly scheme: string,
    /** Schema for objects that are referenced by this URI */
    private readonly querySchema: Flat.Class<S>,
    /**
     * Function that constructos path out of data object (optional).
     *
     * This part is optional and can be used to specify filename to be display in vscode editor that
     * renders a document with given URI.
     */
    private readonly dataToPath?: (data: Flat.Object<S>) => string,
  ) {}

  create(data: Flat.Object<S>): vscode.Uri {
    const query = this.querySchema.stringify(data);
    return vscode.Uri.from({ scheme: this.scheme, query, path: this.dataToPath?.(data) });
  }

  parse(uri: vscode.Uri): Flat.Object<S> {
    assert(
      uri.scheme === this.scheme,
      `Unexpected URI scheme: expected ${this.scheme}, got ${uri.scheme}`,
    );
    return this.querySchema.parse(JSON.parse(uri.query) as Flat.Object<S>);
  }

  match(data: unknown): data is Flat.Object<S> {
    return this.querySchema.match(data);
  }

  get whenResourceScheme() {
    return When.resourceScheme.equals(this.scheme);
  }
}

export class ReadOnlyFileSystemProvider<S extends Flat.Schema>
  implements vscode.FileSystemProvider
{
  protected onDidChangeFileEmitter = new vscode.EventEmitter<vscode.FileChangeEvent[]>();
  protected generation = 0;

  constructor(
    readonly uri: UriFactory<S>,
    readonly read: (data: Flat.Object<S>) => Awaitable<Uint8Array>,
  ) {}

  register() {
    return vscode.Disposable.from(
      this.onDidChangeFileEmitter,
      vscode.workspace.registerFileSystemProvider(this.uri.scheme, this, {
        isCaseSensitive: true,
        isReadonly: true,
      }),
    );
  }

  didChange(uri: vscode.Uri, type: vscode.FileChangeType) {
    /* XXX: URI generation should be per file */
    this.generation++;
    this.onDidChangeFileEmitter.fire([{ uri, type }]);
  }

  stat(_uri: vscode.Uri) {
    return {
      type: vscode.FileType.File,
      ctime: 0,
      mtime: this.generation,
      size: 0,
    };
  }

  readFile(uri: vscode.Uri) {
    const data = this.uri.parse(uri);
    return this.read(data);
  }

  onDidChangeFile = this.onDidChangeFileEmitter.event;

  watch(
    _uri: vscode.Uri,
    _options: { readonly recursive: boolean; readonly excludes: readonly string[] },
  ): vscode.Disposable {
    // return empty watcher, as commit file contents can't change
    return {
      dispose: () => {},
    };
  }

  readDirectory(
    _uri: vscode.Uri,
  ): [string, vscode.FileType][] | Thenable<[string, vscode.FileType][]> {
    throw new Error("Method not implemented.");
  }
  createDirectory(_uri: vscode.Uri): void | Thenable<void> {
    throw new Error("Method not implemented.");
  }
  writeFile(
    _uri: vscode.Uri,
    _content: Uint8Array,
    _options: { readonly create: boolean; readonly overwrite: boolean },
  ): void | Thenable<void> {
    throw new Error("Method not implemented.");
  }
  delete(_uri: vscode.Uri, _options: { readonly recursive: boolean }): void | Thenable<void> {
    throw new Error("Method not implemented.");
  }
  rename(
    _oldUri: vscode.Uri,
    _newUri: vscode.Uri,
    _options: { readonly overwrite: boolean },
  ): void | Thenable<void> {
    throw new Error("Method not implemented.");
  }
}
