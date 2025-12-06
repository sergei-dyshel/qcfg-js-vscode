import type { Flat } from "@sergei-dyshel/typescript";
import { assert } from "@sergei-dyshel/typescript/error";
import jsonStableStringify from "json-stable-stringify";
import * as vscode from "vscode";
import { reportErrorsNoRethrow } from "./error-handling";
import { When } from "./when";

export type FileDecorator<T> = (_: T) => vscode.ProviderResult<vscode.FileDecoration>;

export interface UriFactoryCallbacks<S extends Flat.Schema> {
  addToUri?: (data: Flat.Object<S>) => { path?: string; authority?: string };
}

export class UriFactory<S extends Flat.Schema> {
  constructor(
    public readonly scheme: string,
    private readonly querySchema: Flat.Class<S>,
    protected readonly callbacks?: UriFactoryCallbacks<S>,
  ) {}

  handles(uri: vscode.Uri) {
    return uri.scheme === this.scheme;
  }

  createUri(data: Flat.Object<S>): vscode.Uri {
    const query = jsonStableStringify(this.querySchema.parse(data));
    let uri = vscode.Uri.from({ scheme: this.scheme, query });
    if (this.callbacks?.addToUri) uri = uri.with(this.callbacks.addToUri(data));
    return uri;
  }

  parseUri(uri: vscode.Uri): Flat.Object<S> {
    assert(this.handles(uri), `Unexpected URI scheme: expected ${this.scheme}, got ${uri.scheme}`);
    return this.querySchema.parse(JSON.parse(uri.query) as Flat.Object<S>);
  }

  get whenResourceScheme() {
    return When.resourceScheme.equals(this.scheme);
  }

  equal(s1: Flat.Object<S>, s2: Flat.Object<S>) {
    return this.querySchema.equal(s1, s2);
  }
}

interface FileSystemProviderCallbacks<S extends Flat.Schema> extends UriFactoryCallbacks<S> {
  readFile: (data: Flat.Object<S>) => Uint8Array | Thenable<Uint8Array>;
}

export class FileSystemProvider<S extends Flat.Schema>
  extends UriFactory<S>
  implements vscode.FileSystemProvider
{
  protected onDidChangeFileEmitter = new vscode.EventEmitter<vscode.FileChangeEvent[]>();
  protected generation = 0;

  constructor(
    scheme: string,
    querySchema: Flat.Class<S>,
    protected override readonly callbacks: FileSystemProviderCallbacks<S>,
  ) {
    super(scheme, querySchema, callbacks);
  }

  read(data: Flat.Object<S>) {
    return this.callbacks.readFile(data);
  }

  register() {
    return vscode.Disposable.from(
      this.onDidChangeFileEmitter,
      vscode.workspace.registerFileSystemProvider(this.scheme, this, {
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
    const data = this.parseUri(uri);
    return this.read(data);
  }

  onDidChangeFile = this.onDidChangeFileEmitter.event;

  watch(
    _uri: vscode.Uri,
    _options: { readonly recursive: boolean; readonly excludes: readonly string[] },
  ): vscode.Disposable {
    // return empty watcher, as commit file contents can't change
    return {
      // eslint-disable-next-line @typescript-eslint/no-empty-function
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

interface FileDecorationProviderCallbacks<S extends Flat.Schema> extends UriFactoryCallbacks<S> {
  decorate: FileDecorator<Flat.Object<S>>[];
}

export class UriDecorationProvider<S extends Flat.Schema> extends UriFactory<S> {
  protected onDidChangeEmitter = new vscode.EventEmitter<vscode.Uri | vscode.Uri[] | undefined>();

  constructor(
    scheme: string,
    querySchema: Flat.Class<S>,
    protected override readonly callbacks: FileDecorationProviderCallbacks<S>,
  ) {
    super(scheme, querySchema, callbacks);
  }

  register() {
    return vscode.Disposable.from(
      this.onDidChangeEmitter,
      ...this.callbacks.decorate.map((decorate) =>
        vscode.window.registerFileDecorationProvider({
          onDidChangeFileDecorations: this.onDidChangeEmitter.event,
          provideFileDecoration: (uri: vscode.Uri, _token: vscode.CancellationToken) => {
            if (uri.scheme !== this.scheme) return;
            return decorate(this.parseUri(uri));
          },
        }),
      ),
    );
  }

  didChange(...datas: Flat.Object<S>[]) {
    this.onDidChangeEmitter.fire(datas.map((data) => this.createUri(data)));
  }
}

export class SimpleUriDecorationProvider {
  protected onDidChangeEmitter = new vscode.EventEmitter<vscode.Uri | vscode.Uri[] | undefined>();
  onDidChangeFileDecorations = this.onDidChangeEmitter.event;

  constructor(
    public readonly scheme: string,
    private readonly decorate: FileDecorator<string>[],
  ) {}

  createUri(path: string) {
    return vscode.Uri.from({ scheme: this.scheme, path });
  }

  register() {
    return vscode.Disposable.from(
      this.onDidChangeEmitter,
      ...this.decorate.map((decorate) =>
        vscode.window.registerFileDecorationProvider({
          onDidChangeFileDecorations: this.onDidChangeEmitter.event,
          provideFileDecoration: reportErrorsNoRethrow(
            (uri: vscode.Uri, _token: vscode.CancellationToken) => {
              if (uri.scheme !== this.scheme) return;
              return decorate(uri.path);
            },
          ),
        }),
      ),
    );
  }

  didChange(...paths: string[]) {
    this.onDidChangeEmitter.fire(paths.map((path) => this.createUri(path)));
  }

  didChangeUri(...uris: vscode.Uri[]) {
    this.onDidChangeEmitter.fire(uris);
  }
}
