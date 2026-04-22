import { Subprocess } from "@sergei-dyshel/node";
import { exists, touchFile } from "@sergei-dyshel/node/filesystem";
import { assert } from "node:console";
import { join } from "node:path";

async function esGitPatchRpath() {
  if (process.platform !== "linux") return;
  const patchelf = process.env["VSCODE_SERVER_PATCHELF_PATH"]!;
  if (!patchelf) return;
  const glibc = process.env["VSCODE_SERVER_CUSTOM_GLIBC_PATH"]!;
  assert(glibc);

  /**
   * We don't know if glibc or musl is going to be used, so this might not be needed in the end
   */
  for (const module of [`es-git.linux-${process.arch}-gnu.node`]) {
    // dirname resolves to `dist` directory where `extension.js` is
    const path = join(import.meta.dirname, module);
    const marker = path + ".rpath_patched";
    if (await exists(marker)) {
      console.info(`${path} rpath already patched`);
      continue;
    }

    try {
      await Subprocess.run([patchelf, "--set-rpath", glibc, path], { check: true });
      await touchFile(marker);
      console.info(`Patched rpath for ${path}`);
    } catch (err) {
      console.error(`Failed to patch rpath for ${path}`, err);
    }
  }
}

await esGitPatchRpath();
