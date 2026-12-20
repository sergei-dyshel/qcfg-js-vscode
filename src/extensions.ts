import type { PackageJson } from "@sergei-dyshel/node";
import { exists, PathWatcher } from "@sergei-dyshel/node/filesystem";
import { ModuleLogger } from "@sergei-dyshel/node/logging";
import { pathJoin } from "@sergei-dyshel/node/path";
import type { DisposableLike } from "@sergei-dyshel/typescript";
import {
  filterNonNull,
  lessCompare,
  mapAsync,
  mapSomeAsync,
} from "@sergei-dyshel/typescript/array";
import type * as fs from "node:fs";
import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { clearTimeout, setTimeout } from "node:timers";
import { extensions, type Extension } from "vscode";
import { BuiltinCommand } from "./builtin-commands-ns";
import { registerCommand } from "./error-handling";
import { ExtensionContext } from "./extension-context";
import { Message } from "./namespaces/message";

const logger = new ModuleLogger();

/**
 * Schema for VScode extension manifest (package.json).
 *
 * Superset of {@link PackageJson.PackageJson}. Basec on
 * {@link https://code.visualstudio.com/api/references/extension-manifest}.
 */
export type ExtensionManifest = PackageJson.PackageJson & {
  name: string;
  version: string;
  publisher: string;
  engines: {
    vscode: string;
  };
  displayName?: string;
};

export namespace Extensions {
  /**
   * Similar to {@link extensions.all} but returns ALL installed extensions, including new versions
   * etc.
   *
   * This is done by iterating over directories with extensions installed and scanning
   * `package.json` files.
   */
  export async function listInstalled() {
    const roots = listRoots();
    const dirs = (
      await mapAsync(roots, async (root) => (await readdir(root)).map((dir) => join(root, dir)))
    ).flat();
    return mapSomeAsync(dirs, (dir) => parseExtensionDir(dir));
  }

  /**
   * Return all directories which have installed extensions in them
   */
  export function listRoots() {
    const knownExtensions = extensions.all.map((ext) => {
      // skip current extension path if running in debugger, because the path would be git repo and not installed path
      if (ExtensionContext.inDevelopmentMode() && ext.id === ExtensionContext.get().extension.id)
        return undefined;
      return ext.extensionPath;
    });
    return [...new Set(filterNonNull(knownExtensions).map((path) => dirname(path)))];
  }

  /**
   * Best effort to get readable name of extension
   */
  export function name(extension: Extension<any>) {
    const packageJson = extension.packageJSON as ExtensionManifest;
    return packageJson.displayName ?? extension.id;
  }

  /**
   * Build extension ID out from package.json fields
   */
  export function id(manifest: ExtensionManifest) {
    return `${manifest.publisher}.${manifest.name}`;
  }
}

/**
 * Detect new extension versions install and propse user to restart.
 */
export class ExtensionUpdateChecker implements DisposableLike {
  private readonly GRACE_TIME_MS = 1000;
  private timeout?: NodeJS.Timeout;
  private readonly watchers: PathWatcher[] = [];
  private lastUpdateTime!: Date;
  private currentVersion!: string;
  private checkRunning = false;
  private readonly extension: Extension<any>;

  private static checker: ExtensionUpdateChecker;

  private constructor() {
    this.extension = ExtensionContext.get().extension;
  }

  private async watch() {
    for (const root of Extensions.listRoots()) {
      this.watchers.push(
        new PathWatcher(
          root,
          (event, path) => this.callback(event, path ? pathJoin(root, path) : root),
          { persistent: true, recursive: false },
        ),
      );
      logger.debug(`Detected extensions root: ${root}`);
    }
    this.lastUpdateTime = (await parseExtensionDir(this.extension.extensionPath))!.time;
    this.currentVersion = ExtensionContext.packageJSON().version;
    ExtensionContext.get().subscriptions.push(this);
    logger.info(`Watching extension updates for ${this.extension.id}`);
  }

  private callback(event: fs.WatchEventType, path: string | null) {
    logger.debug(`Detected change (${event}) in root path: ${path}`);

    if (this.timeout) clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      void this.check();
    }, this.GRACE_TIME_MS);
  }

  static async register(options?: { allowInDevelopmentMode?: boolean }) {
    if (ExtensionContext.inDevelopmentMode() && !options?.allowInDevelopmentMode) return;
    this.checker = new ExtensionUpdateChecker();
    await this.checker.watch();
    ExtensionContext.get().subscriptions.push(
      registerCommand(
        `${Extensions.id(ExtensionContext.packageJSON())}.checkExtensionUpdates`,
        async () => this.checker.check(true /* notifyWhenUnchanged */),
      ),
    );
  }

  /**
   * Check whether a new version of the extension was installed and, if so, propose a restart.
   */
  private async check(notifyWhenUnchanged = false) {
    if (this.checkRunning) return;
    this.checkRunning = true;

    try {
      const allVersions = (await Extensions.listInstalled()).filter(
        (ext) => ext.id === this.extension.id,
      );
      allVersions.sort(lessCompare((v1, v2) => v1.time < v2.time));
      logger.debug(
        `All installed versions of ${this.extension.id}:`,
        allVersions.map(({ version, time }) => ({ version, time })),
      );
      if (allVersions.length === 0) {
        logger.debug(`No versions of ${this.extension.id} installed`);
        return;
      }
      const extensionName = Extensions.name(this.extension);
      const latestVersion = allVersions.at(-1)!;
      if (latestVersion.time > this.lastUpdateTime) {
        this.lastUpdateTime = latestVersion.time;
        await Message.select(
          "warn",
          `"${extensionName}" extension was updated to version ${latestVersion.version} (currently on ${this.currentVersion})`,
          ["Restart extensions", () => BuiltinCommand.restartExtensionHost()],
          ["Reload window", () => BuiltinCommand.reloadWindow()],

          ["Ignore", () => {}],
        );
      } else if (notifyWhenUnchanged) {
        Message.show(
          "info",
          `Extension ${extensionName} is on latest version ${this.currentVersion}`,
        );
      }
    } finally {
      this.checkRunning = false;
    }
  }

  dispose() {
    if (this.timeout) clearTimeout(this.timeout);
    for (const w of this.watchers) w.dispose();
  }
}

async function parseExtensionDir(path: string) {
  const packageJsonPath = join(path, "package.json");
  if (!(await exists(packageJsonPath))) return undefined;
  const packageJson = JSON.parse(
    await readFile(packageJsonPath, { encoding: "utf8" }),
  ) as ExtensionManifest;
  const publisher = packageJson.publisher;
  const time = (await stat(packageJsonPath)).mtime;
  return {
    publisher,
    /* Extension ID */
    id: Extensions.id(packageJson),
    name: packageJson.name,
    version: packageJson.version,
    /* Extension directory path */
    extensionPath: path,
    /** Contents of package.json */
    packageJson,
    /** Install time of extensions, based on mtime of package.json */
    time,
  } as const;
}
