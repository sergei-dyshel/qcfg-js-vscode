# Agent instructions for qcfg-js-vscode

This is the entry point (prompt) for AI agents when developing code in the `qcfg-js-vscode` package. Read this file before writing or modifying source in this package.

For monorepo-wide instructions, see the root [AGENTS.md](../../AGENTS.md). Also read dependency instructions:

- [packages/qcfg-js-node/AGENTS.md](../qcfg-js-node/AGENTS.md)
- [packages/qcfg-js-typescript/AGENTS.md](../qcfg-js-typescript/AGENTS.md)

## Package overview

`qcfg-js-vscode` (`@sergei-dyshel/vscode`) — shared infrastructure library for building VSCode extensions. It depends on `qcfg-js-node` and `qcfg-js-typescript` and is consumed by `vscode-qcfg`, `vscode-qcfg-ui`, and `SergeiVscodeCrux`.

Key modules: quickpick, config, tabs, tree views, error handling, commands, when-clause utilities, URI factories, progress, document helpers, logging.

## Source layout

- `src/` — library code. Exported via subpath imports (`@sergei-dyshel/vscode/config`, `@sergei-dyshel/vscode/error-handling`, etc.).
- `src/index.ts` — top-level re-exports (the `.` entry point).
- `src/config/` and `src/when/` — subdirectories with their own `index.ts`.

## Proposed APIs

This package uses VSCode proposed APIs — see `enabledApiProposals` in `package.json`. When adding a new proposed API:

1. Add the proposal name to `enabledApiProposals` in `package.json`.
2. Run the `dts` task to download the `.d.ts` file.
3. Also add it to `package.json` of any dependent extensions and run `dts` there.

## Extension patterns

- **Event pattern**: Module-level `vscode.EventEmitter` with private emitter, exported `.event`, and exported fire function.
- **Subscribing to events with error handling**: Use `listen(event, handler)` from `@sergei-dyshel/vscode/error-handling` — it wraps the handler with `reportErrorsNoRethrow` and returns a `Disposable`.
- **Non-critical errors: prefer `check()` over the `Message` API.** For errors coming from user actions (invalid input, wrong context for a command, no-op operation), use `check(condition, message)` / `checkNotNull(...)` from `@sergei-dyshel/typescript/error` instead of calling `Message.short`/`Message.show` directly and returning early. Command callbacks and event handlers are wrapped by the error-handling machinery (`reportErrorsNoRethrow`, `listen`), which surfaces the thrown `NonCriticalError` to the user as a short notification and logs it as a warning. See `Error handling: assert vs check` in [packages/qcfg-js-typescript/AGENTS.md](../qcfg-js-typescript/AGENTS.md). Use the `Message` API directly only when execution must continue after informing the user, or for non-error messages (progress, success, confirmation prompts).
- **`@Commands.ViewItem` / `@Commands.ViewItemCommand`**: Decorator-based command registration for tree view items with title, icon, and `when` clauses.
- **`When.FlagsContext`**: Typed flag-based `contextValue` for tree items — `when` object defines flag names, `When.Flags(...)` generates context string, `context.has(...)` generates when-clauses.

## Important notes

- This is a **library**, not an extension — it has no `activate()` entrypoint.
- Changes here affect all downstream VSCode extensions. After modifications, run the `release-all` task from the monorepo root.
- Follow the subpath export pattern for new modules (add entry to `package.json` `exports`).
