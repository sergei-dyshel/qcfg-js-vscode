/**
 * @file Patching of the rpath of the tree-sitter language pack's addon binary, on import.
 */

import { patchRpath } from "./patch-rpath";

await patchRpath(`ts-pack-core-node.linux-${process.arch}-gnu.node`);
