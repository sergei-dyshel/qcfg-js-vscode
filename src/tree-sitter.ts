/**
 * @file Tree-sitter language pack for VSCode extensions, patched to load on a VSCode server.
 *
 *   The addon binary of the pack is patched before the pack loads it, for a server that runs on a
 *   custom glibc. Use this instead of `@sergei-dyshel/node/tree-sitter` inside an extension.
 */

/**
 * Imports are evaluated before the body of the module that imports them, so patching code in this
 * file would run after the pack loaded its binary. As a module imported first, the patch runs
 * before.
 */
import "./tree-sitter-patch-rpath";

export * from "@sergei-dyshel/node/tree-sitter";
