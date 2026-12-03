/**
 * @file Patching of the rpath of binary modules for the glibc of a VSCode server.
 *
 *   A VSCode server on a Linux host whose glibc is too old runs on a custom glibc, which
 *   `VSCODE_SERVER_CUSTOM_GLIBC_PATH` names. Patching the rpath of a binary module makes it look up
 *   its shared libraries there.
 */

import { Subprocess } from "@sergei-dyshel/node";
import { exists, touchFile } from "@sergei-dyshel/node/filesystem";
import { assert } from "@sergei-dyshel/typescript/error";
import { join } from "node:path";

/**
 * Patch the rpath of the binary module next to the bundle, once, for the server's custom glibc.
 *
 * NOTE: pass the name of the module's glibc build, such as `<name>.linux-<arch>-gnu.node` of a
 * napi-rs addon. Patching it is unnecessary when the addon loads its musl build instead.
 */
export async function patchRpath(moduleFileName: string) {
  if (process.platform !== "linux") return;
  const patchelf = process.env["VSCODE_SERVER_PATCHELF_PATH"]!;
  if (!patchelf) return;
  const glibc = process.env["VSCODE_SERVER_CUSTOM_GLIBC_PATH"];
  // VSCode sets both variables for a server on a custom glibc
  assert(!!glibc, "VSCODE_SERVER_PATCHELF_PATH is set without VSCODE_SERVER_CUSTOM_GLIBC_PATH");

  // dirname resolves to `dist` directory where `extension.js` is
  const path = join(import.meta.dirname, moduleFileName);
  // qcfg-build deletes the marker when it copies a newer binary
  const marker = path + ".rpath_patched";
  if (await exists(marker)) {
    console.info(`${path} rpath already patched`);
    return;
  }

  try {
    await Subprocess.run([patchelf, "--set-rpath", glibc, path], { check: true });
    await touchFile(marker);
    console.info(`Patched rpath for ${path}`);
  } catch (err) {
    console.error(`Failed to patch rpath for ${path}`, err);
  }
}
