/**
 * @file Patching of the rpath of the es-git addon binary, on import.
 */

import { patchRpath } from "./patch-rpath";

await patchRpath(`es-git.linux-${process.arch}-gnu.node`);
