# Agent instructions for qcfg-js-vscode

This is the entry point (prompt) for AI agents when developing code in the `qcfg-js-vscode` package. Read this file before writing or modifying source in this package.

For monorepo-wide instructions, see the root [AGENTS.md](../../AGENTS.md). Also read dependency instructions:

- [packages/qcfg-js-node/AGENTS.md](../qcfg-js-node/AGENTS.md)
- [packages/qcfg-js-typescript/AGENTS.md](../qcfg-js-typescript/AGENTS.md)

## Package overview

`qcfg-js-vscode` (`@sergei-dyshel/vscode`) — shared infrastructure library for building VSCode extensions. It depends on `qcfg-js-node` and `qcfg-js-typescript` and is consumed by the monorepo's VSCode extensions (e.g. `vscode-qcfg`).

Modules are named after the VSCode area they wrap (for example `tree.ts` for tree views), so list `src/` to find the relevant one.

## Source layout

- `src/` — library code. Exported via subpath imports (e.g. `@sergei-dyshel/vscode/config`).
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
- **Non-critical errors: prefer `check()` over the `Message` API.** For errors coming from user actions (e.g. invalid input), use `check(condition, message)` / `checkNotNull(...)` from `@sergei-dyshel/typescript/error` instead of calling `Message.short`/`Message.show` directly and returning early. Command callbacks and event handlers are wrapped by the error-handling machinery (`reportErrorsNoRethrow`, `listen`), which surfaces the thrown `NonCriticalError` to the user as a short notification and logs it as a warning. See `Error handling: assert vs check` in [packages/qcfg-js-typescript/AGENTS.md](../qcfg-js-typescript/AGENTS.md). Use the `Message` API directly only when execution must continue after informing the user, or for non-error messages (progress, success, confirmation prompts).
- **Persistent state that must sync across VSCode windows**: `PersistentState` (Memento-based) is per-window — other open windows don't observe updates. When a feature needs cross-window propagation (e.g. lists managed from any window), store the state in a **hidden configuration property** instead: define it in the extension's config spec with `scope: "application"` (it's written from code, so workspace overrides must be disallowed), `tags: [Config.ADVANCED_TAG]`, and a description noting it's managed by the extension. Every write must pass `true /* global */` to `update()`. Other windows then react via `PropertyObject.onDidChange`, which wraps `workspace.onDidChangeConfiguration`.
- **Subscribe to every setting that decides what a tree view shows, and refresh the view in the handler.** Without a handler, the view keeps its old content after the user edits the setting, until something else reloads it. Use `property.onDidChange(...)` next to the view's registration: call `tree.dataChanged()` when the setting only changes how existing nodes render, and rebuild the view's data when it changes which nodes exist.
- **Config-backed view-title toggle** (two alternating toolbar buttons driven by a boolean setting): make the config property the single source of truth. Define two static `@Commands.ViewCommand`s whose `when` clauses use the property's derived boolean context — `when: configuration.x.y.when` on the "turn off" command and `configuration.x.y.when.not()` on the "turn on" command — so exactly one button shows at a time. Each command flips the value via `property.update(newValue, true /* global */)`. React to changes (from the button or a manual settings edit alike) with `property.onDidChange(...)` — e.g. call `tree.dataChanged()` to re-render from cached data without refetching. Caveat: menu `when` clauses don't gate the command palette, so with class-level `commandPalette: true` both commands appear there regardless of state — harmless when each command is idempotent.
- **Tree expansion state is keyed by node URI/id**: the `Tree` framework (and VSCode itself) persists collapsible state by `treeItem.id ?? treeItem.resourceUri`. A synthetic intermediate node (grouping folder, etc.) must provide a stable key — implement `getUriPathSegments()` returning a stable segment (the framework composes it with the parent node's URI) or set an explicit `treeItem.id` — otherwise its expansion state resets on every refresh. When such nodes are injected into an existing flat list by a toggleable mode, default them to `Expanded` so enabling the mode doesn't hide previously visible children. A node that appears both at the root and nested under a parent can set its own `treeItem.resourceUri` and additionally return `getUriPathSegments()`; the framework appends the segments to the node's own `resourceUri` when it is set, and only falls back to composing with the parent's URI when it is not.
- **`@Commands.ViewItem` / `@Commands.ViewItemCommand`**: Decorator-based command registration for tree view items with title, icon, and `when` clauses.
- **A tree-view node command that reuses a model object's existing command logic should delegate to that method, widening it from `protected` to `public`.** Model classes may expose their own actions as `protected` decorated command methods; a sibling tree-view node wrapping the same model reuses one by calling it (e.g. `await this.model.resolve()`) rather than duplicating the model's logic or invoking the generated command ID. Widening to `public` is required because `protected` is not reachable across the two classes.
- **`When.FlagsContext`**: Typed flag-based `contextValue` for tree items — `when` object defines flag names, `When.Flags(...)` generates context string, `context.has(...)` generates when-clauses.
- **QuickPick with free-text entry** (`QuickPickWrapper`/`StringQuickPick` from `@sergei-dyshel/vscode`): a QuickPick only accepts items from its list — to let the user enter a _new_ value, inject the typed filter text as an extra first item from an `onDidChangeValue` handler (skip injection when the text is empty or already among the items). To conditionally reject an accepted item and keep the picker open, pass a `validate` predicate to `select()`.
- **Do not await work in `activate()` that commands do not depend on; start it with `reportAsyncErrors` instead.** VSCode holds a command run while its extension is still activating until `activate()` resolves, so a slow await at the end of activation delays the first run of every command and keybinding of the extension.
- **Parse a string that is a URI with `vscode.Uri.parse` and match its parts** (`scheme`, `authority`, `path`, `fragment`) rather than one regex over the whole string. `Uri.parse` decodes each part, so the matching sees no percent escapes. A regex over the text stays the tool for finding a link inside free text, such as a review description.

### `Commands` decorator mechanics (gotchas)

- **Alt-toggle button pattern** — a single inline tree-item button whose action toggles with the Alt key: mark the alternative command with `alt: true` (it gets no menu entry of its own), and reference it from the primary command with `alt: MyClass.prototype.altMethod` (requires an `@typescript-eslint/unbound-method` eslint-disable on that line). The alt method must be **declared before** the primary method in the class body — command resolution runs in declaration order and asserts the alt command is already defined.
- **Default command names** derive as `<namePrefix>.<viewItemId ?? lowercasedClassName>.<methodName>`. Consequence: moving a decorated method between classes (e.g. into a base class) **changes the generated command ID** unless an explicit `name` is set.
- **`@Commands.ViewItem` requires at least one command in the class.** The decorator asserts `numMethods > 0` and fails with `No commands defined in <ClassName>` — during `update-package-json`, not `compile`, so neither type-checking nor linting catches it. Its only other effect is setting `treeItem.contextValue` from `viewItemId` for menu `when` clauses, so a tree item class with no context-menu commands of its own should **omit** the decorator rather than get one for symmetry with its siblings.
- **Shared commands in a base class**: a decorated base class can register `@Commands.ViewItemCommand`s once for a whole hierarchy of tree item classes, but two things must be handled manually:
  1. The command's `when` clause must enumerate the subclass view item IDs explicitly, e.g. `When.or(When.viewItem.equals(ID_A), When.viewItem.equals(ID_B))` — the base class itself has no `viewItemId`.
  2. The tree framework auto-sets `treeItem.contextValue` only from the node class's **own** `@Commands.ViewItem({ viewItemId })` metadata. Subclasses that don't declare their own decorator (because they have no commands of their own) must set `treeItem.contextValue` explicitly in `getTreeItem()` — otherwise the shared commands' `when` clauses never match.
- **`viewItemId` and a dynamic `contextValue` are mutually exclusive.** Setting `treeItem.contextValue` inside `getTreeItem()` while the class also carries `@Commands.ViewItem({ viewItemId })` trips a runtime assertion (`Can not override contextValue when viewItemId is defined by tree view item class`) that fires only when the item is rendered — not at `compile`/`lint`. When a node needs a computed `contextValue` (e.g. `When.Flags(this.getContextMap())` so `when` clauses can gate on per-instance state), omit `viewItemId` and instead gate the class's commands with a `when` clause on an always-true marker flag (`when: NodeClass.whenContext.has(NodeClass.when.IS_X_NODE)`). Use `viewItemId` only for the static case where the class name alone identifies the item.

### Generated extension manifest (`update-package-json`)

In extensions built on this framework (e.g. `vscode-qcfg`), large parts of `package.json` are **generated**: `contributes.configuration` from the extension's config spec, and `contributes.commands` / `contributes.menus` from the `Commands` decorators. Never hand-edit those sections — changes get overwritten. After changing the config spec or command decorators, run the package's `update-package-json` mise task (also runs as part of `release`) to regenerate the manifest, and commit the resulting `package.json` diff together with the source change. A command added between two existing ones of a decorated class also changes the `@<n>` order suffix in the menu `group` of every command declared after it, since the suffix counts the class's commands in declaration order. Those rewritten entries of untouched commands are expected in the diff.

The generator can rewrite only those keys, `commands`, `menus`, `keybindings`, `views`, `configuration` and `icons` (and top-level `activationEvents`), each with a targeted per-key edit that never rewrites the whole `contributes` block, and it rewrites a key only when the extension's `update-package-json` script passes it. A key the script does not pass is hand-written, such as `views` and `activationEvents` in `vscode-qcfg`. **Any other `contributes` key (e.g. `walkthroughs`) is hand-written and survives `update-package-json` untouched** — add it directly to `package.json` and regeneration will not clobber it.

## Important notes

- This is a **library**, not an extension — it has no `activate()` entrypoint.
- Changes here affect all downstream VSCode extensions. After modifications, run the `release-all` task from the monorepo root.
- Expose new modules using one of the three styles in `How to expose a module` in [packages/qcfg-js-typescript/AGENTS.md](../qcfg-js-typescript/AGENTS.md). Follow its distinction between package API exports and package-local namespace wrappers.
