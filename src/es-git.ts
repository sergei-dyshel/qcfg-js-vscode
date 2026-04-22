/**
 * @file
 *
 *   Automatic patching of rpath for es-git binary modules when running in VSCode extension. Use this
 *   instead of `@sergei-dyshel/node/es-git`.
 */

/**
 * It's important to import patching code as module, because otherwise esbuild might reorder
 * patching code with es-git import logic
 */
import "./es-git-patch-rpath";

export { EsGit } from "@sergei-dyshel/node/es-git";
