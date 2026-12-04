# Extension Capabilities (VSCode extension API snapshot)

This file is one chapter of the VSCode extension API knowledge base. [vscode-api-official.md](../vscode-api-official.md) explains how to read the text and how to rebuild it from the upstream docs. Each section below is one page of the `api/extension-capabilities/` folder of the docs repository, in the order of the site's table of contents.

### Table of contents

- [Extension Capabilities Overview](#extension-capabilities-overview)
  - [Common Capabilities](#common-capabilities)
  - [Theming](#theming)
  - [Declarative Language Features](#declarative-language-features)
  - [Programmatic Language Features](#programmatic-language-features)
  - [Workbench Extensions](#workbench-extensions)
  - [Debugging](#debugging)
  - [UX Guidelines](#ux-guidelines)
  - [Restrictions](#restrictions)
- [Common Capabilities](#common-capabilities-1)
  - [Command](#command)
  - [Configuration](#configuration)
  - [Keybinding](#keybinding)
  - [Context Menu](#context-menu)
  - [Data Storage](#data-storage)
  - [Display Notifications](#display-notifications)
  - [Quick Pick](#quick-pick)
  - [File Picker](#file-picker)
  - [Output Channel](#output-channel)
  - [Progress API](#progress-api)
- [Theming](#theming-1)
  - [Color Theme](#color-theme)
  - [File Icon Theme](#file-icon-theme)
  - [Product Icon Theme](#product-icon-theme)
- [Extending Workbench](#extending-workbench)
  - [Views Container](#views-container)
  - [Tree View](#tree-view)
  - [Timeline](#timeline)
  - [Webview](#webview)
  - [Status Bar Item](#status-bar-item)

# Extension Capabilities Overview

Visual Studio Code offers many ways for extensions to extend its capabilities. It can sometimes be hard to find the right [Contribution Points](references.md#contribution-points) and [VS Code API](https://code.visualstudio.com/api/references/vscode-api) to use. This topic splits extension capabilities into a few categories. Each category describes:

- Some functionalities your extension could use
- Links to more detailed topics for using these functionalities
- A few extension ideas

However, we also impose [restrictions](#restrictions) upon extensions to ensure the stability and performance of VS Code. For example, extensions cannot access the DOM of VS Code UI.

## Common Capabilities

[Common Capabilities](#common-capabilities-1) are core pieces of functionality that you can use in any extension.

Some of these capabilities include:

- Registering commands, configurations, keybindings, or context menu items.
- Storing workspace or global data.
- Displaying notification messages.
- Using Quick Pick to collect user input.
- Open the system file picker to let users select files or folders.
- Use the Progress API to indicate long-running operations.

## Theming

[Theming](#theming-1) controls the look of VS Code, both the colors of source code in the editor and the colors of the VS Code UI. If you've ever wanted to make it look like you're coding the Matrix by making VS Code different shades of green, or just wanted to create the ultimate, minimalist grayscale workspace, then themes are for you.

**Extension Ideas**

- Change colors of your source code.
- Change colors of the VS Code UI.
- Port an existing TextMate theme to VS Code.
- Add custom file icons.

## Declarative Language Features

[Declarative Language Features](language-extensions.md#declarative-language-features) adds basic text editing support for a programming language such as bracket matching, auto-indentation and syntax highlighting. This is done declaratively, without writing any code. For more advanced language features, like IntelliSense or debugging, see [Programmatic Language Features](#programmatic-language-features).

**Extension Ideas**

- Bundle common JavaScript snippets into an extension.
- Tell VS Code about a new programming language.
- Add or replace the grammar for a programming language.
- Extend an existing grammar with grammar injections.
- Port an existing TextMate grammar to VS Code.

## Programmatic Language Features

[Programmatic Language Features](language-extensions.md#programmatic-language-features) add rich programming language support such as Hovers, Go to Definition, diagnostic errors, IntelliSense and CodeLens. These language features are exposed through the `vscode.languages.*` API. An extension can either use these APIs directly, or write a Language Server and adapt it to VS Code using the VS Code [Language Server library](https://github.com/microsoft/vscode-languageserver-node).

Although we provide a listing of [language features](language-extensions.md#programmatic-language-features-1) and their intended usage, nothing prevents you from using these APIs creatively. For example, CodeLens and Hovers are a great way to present additional information inline, while diagnostic errors can be used to highlight spelling or code style errors.

**Extension Ideas**

- Add hovers that show sample usage of an API.
- Report spelling or linter errors in source code using diagnostics.
- Register a new code formatter for HTML.
- Provide rich, context-aware IntelliSense.
- Add folding, breadcrumbs and outline support for a language.

## Workbench Extensions

[Workbench Extensions](#extending-workbench) extend the VS Code Workbench UI. Add new right-click actions to the File Explorer, or even build a custom explorer using VS Code's [TreeView](extension-guides.md#tree-view-api) API. And if your extension needs a fully customized user interface, use the [Webview API](extension-guides.md#webview-api) to build your own document preview or UI using standard HTML, CSS, and JavaScript.

**Extension Ideas**

- Add custom context menu actions to the File Explorer.
- Create a new, interactive TreeView in the Side Bar.
- Define a new Activity Bar view.
- Show new information in the Status Bar.
- Render custom content using the `Webview` API.
- Contribute Source Control providers.

## Debugging

You can take advantage of VS Code's [Debugging](https://code.visualstudio.com/docs/debugtest/debugging) functionality by writing [Debugger Extensions](extension-guides.md#debugger-extension) that connect VS Code's debugging UI to a specific debugger or runtime.

**Extension Ideas**

- Connect VS Code's debugging UI to a debugger or runtime by contributing a [Debug Adapter implementation](https://microsoft.github.io/debug-adapter-protocol/implementors/adapters/).
- Specify the languages supported by a debugger extension.
- Provide rich IntelliSense and hover information for the debug configuration attributes used by the debugger.
- Provide debug configuration snippets.

On the other hand, VS Code also offers a set of Debug Extension API (`vscode.debug`), with which you can implement debug-related functionality on top of any VS Code debugger, in order to automate users' debugging experience.

**Extension Ideas**

- Start debug sessions based on dynamically created debug configurations.
- Track the lifecycle of debug sessions.
- Create and manage breakpoints programmatically.

## UX Guidelines

To help make your extension fit seamlessly into the VS Code user interface, refer to the [UX Guidelines](ux-guidelines.md#ux-guidelines), where you'll learn the best practices for creating extension UI and conventions for following the preferred VS Code workflows.

## Restrictions

There are certain restrictions we impose upon extensions. Here are the restrictions and their purposes.

### No DOM Access

Extensions have no access to the DOM of VS Code UI. You **cannot** write an extension that applies custom CSS to VS Code or adds an HTML element to VS Code UI.

At VS Code, we're continually trying to optimize use of the underlying web technologies to deliver an always available, highly responsive editor and we will continue to tune our use of the DOM as these technologies and our product evolve. To ensure that extensions cannot interfere with the stability and performance of VS Code, and that we can continue to improve the DOM of VS Code without breaking existing extensions, we run extensions in an [Extension Host](advanced-topics.md#extension-host) process and prevent direct access to the DOM.

### No custom style sheets

A custom style sheet provided by users or extensions would work against the DOM structure and class names. These are not documented as we consider them internal. To evolve, refactor, or improve VS Code, we need the freedom to make changes to the user interface. Any change to the DOM can break existing custom style sheets, resulting in frustration for style sheet providers and a bad user experience with UI glitches coming from the broken style sheet.

Instead, VS Code aims to provide a well-designed extension API supporting UI customizations. The API is documented, comes with tooling and samples, and is kept stable across all upcoming releases of VS Code.

# Common Capabilities

Common Capabilities are important building blocks for your extensions. Almost all extensions use some of these functionalities. Here is how you can take advantage of them.

## Command

Command is central to how VS Code works. You open the Command Palette to execute commands, bind custom keybindings to commands, and right-click to invoke commands in Context Menus.

An extension could:

- Register and execute commands with the `vscode.commands` API.
- Make commands available in the Command Palette with the [`contributes.commands`](references.md#contributescommands) Contribution Point.

Learn more about commands at the [Extension Guides / Command](extension-guides.md#commands) topic.

## Configuration

An extension can contribute extension-specific settings with the [`contributes.configuration`](references.md#contributesconfiguration) Contribution Point and read them using the `workspace.getConfiguration` API.

## Keybinding

An extension can add custom keybindings. Read more in the [`contributes.keybindings`](references.md#contributeskeybindings) and [Key Bindings](https://code.visualstudio.com/docs/configure/keybindings) topics.

## Context Menu

An extension can register custom Context Menu items that will be displayed in different parts of the VS Code UI on right-click. Read more at the [`contributes.menus`](references.md#contributesmenus) Contribution Point.

## Data Storage

There are five options for storing data:

- `ExtensionContext.workspaceState`: A workspace storage where you can write key/value pairs. VS Code manages the storage and will restore it when the same workspace is opened again.
- `ExtensionContext.globalState`: A global storage where you can write key/value pairs. VS Code manages the storage and will restore it for each extension activation. You can selectively synchronize key/value pairs in global storage by setting the keys for sync using `setKeysForSync` method on `globalState`.
- `ExtensionContext.storageUri`: A workspace specific storage URI pointing to a local directory where your extension has read/write access. This is a good option if you need to store large files that are accessible only from the current workspace.
- `ExtensionContext.globalStorageUri`: A global storage URI pointing to a local directory where your extension has read/write access. This is a good option if you need to store large files that are accessible from all workspaces.
- `ExtensionContext.secrets`: A global storage for secrets (or any information that is sensitive) that will be encrypted. These are not synced across machines. For VS Code desktop, this leverages Electron's [safeStorage API](https://www.electronjs.org/docs/latest/api/safe-storage). For VS Code for the Web, this uses a Double Key Encryption (DKE) implementation.

The extension context is available to the `activate` function in the [Extension Entry File](get-started.md#extension-entry-file).

### setKeysForSync example

If your extension needs to preserve some user state across different machines then provide the state to [Setting Sync](https://code.visualstudio.com/docs/configure/settings-sync) using `vscode.ExtensionContext.globalState.setKeysForSync`.

You can use the following pattern:

```TypeScript
// on activate
const versionKey = 'shown.version';
context.globalState.setKeysForSync([versionKey]);

// later on show page
const currentVersion = context.extension.packageJSON.version;
const lastVersionShown = context.globalState.get(versionKey);
if (isHigher(currentVersion, lastVersionShown)) {
    context.globalState.update(versionKey, currentVersion);
}
```

Sharing state across machines can help avoid the problem of users seeing multiple instances of a welcome or update page, by sharing dismissed or viewed flags.

## Display Notifications

Almost all extensions need to present information to the user at some point. VS Code offers three APIs for displaying notification messages of different severity:

- `window.showInformationMessage`
- `window.showWarningMessage`
- `window.showErrorMessage`

## Quick Pick

With the `vscode.QuickPick` API, you can easily collect user input or let the user make a selection from multiple options. The [QuickInput sample](https://github.com/microsoft/vscode-extension-samples/tree/main/quickinput-sample) illustrates the API.

## File Picker

Extensions can use the `window.showOpenDialog` API to open the system file picker and select files or folders.

## Output Channel

The Output Panel displays a collection of `OutputChannel`, which are great for logging purposes. You can easily take advantage of it with the `window.createOutputChannel` API.

## Progress API

You can use the `vscode.Progress` API for reporting progress updates to the user.

Progress can be shown in different locations using the `ProgressLocation` option:

- In the Notifications area
- In the Source Control view
- General progress in the VS Code window

The [Progress sample](https://github.com/microsoft/vscode-extension-samples/tree/main/progress-sample) illustrates this API.

# Theming

In Visual Studio Code, there are three types of themes:

- **Color Theme**: A mapping from both UI Component Identifier and Text Token Identifier to colors. Color theme allows you to apply your favorite colors to both VS Code UI Components and the text in the editor.
- **File Icon Theme**: A mapping from file type / file name to images. File icons are displayed across the VS Code UI in places such as File Explorer, Quick Open List, and Editor Tab.
- **Product Icon Theme**: A set of icons used throughout the UI, from the Side bar, the Activity bar, status bar to the editor glyph margin.

## Color Theme

As you can see in the illustration, Color Theme defines colors for UI components as well as for highlighting in the editor:

- The `colors` mapping that controls colors for UI Components.
- The `tokenColors` define the color and styles for highlighting in the editor. The [Syntax Highlight guide](language-extensions.md#syntax-highlight-guide) has more information on that topic.
- The `semanticTokenColors` mappings as well as the `semanticHighlighting` setting allow enhancing the highlighting in the editor. The [Semantic Highlight guide](language-extensions.md#semantic-highlight-guide) explains the APIs related to that.

We have a [Color Theme guide](extension-guides.md#color-theme) and a [Color Theme sample](https://github.com/microsoft/vscode-extension-samples/tree/main/theme-sample) that illustrates how to create a theme.

## File Icon Theme

File icon themes allow you to:

- Create a mapping from unique file icon identifiers to images or font icons.
- Associate files to these unique file icon identifiers by filenames or file language types.

The [File Icon Theme guide](extension-guides.md#file-icon-theme) discusses how to create a File Icon Theme.
## Product Icon Theme

Product icon themes allow you to:

Redefine all the built-in icons used in the workbench. Examples are the icons in filter action buttons and view icons, in the status bar, breakpoints and the folding icons in trees and the editor.

The [Product Icon Theme guide](extension-guides.md#product-icon-theme) discusses how to create a Product Icon Theme.

# Extending Workbench

"Workbench" refers to the overall Visual Studio Code UI that encompasses the following UI components:

- Title Bar
- Activity Bar
- Side Bar
- Panel
- Editor Group
- Status Bar

VS Code provides various APIs that allow you to add your own components to the Workbench. For example, in the image below:

- Activity Bar: The [Azure App Service extension](https://marketplace.visualstudio.com/items?itemName=ms-azuretools.vscode-azureappservice) adds a [View Container](#views-container)
- Side Bar: The built-in [NPM extension](https://github.com/microsoft/vscode/tree/main/extensions/npm) adds a [Tree View](#tree-view) to the Explorer View
- Editor Group: The built-in [Markdown extension](https://github.com/microsoft/vscode/tree/main/extensions/markdown-language-features) adds a [Webview](#webview) next to other editors in the Editor Group
- Status Bar: The [VSCodeVim extension](https://marketplace.visualstudio.com/items?itemName=vscodevim.vim) adds a [Status Bar Item](#status-bar-item) in the Status Bar

## Views Container

With the [`contributes.viewsContainers`](references.md#contributesviewscontainers) Contribution Point, you can add new Views Containers that display next to the five built-in Views Containers. Learn more at the [Tree View](extension-guides.md#tree-view-api) topic.

## Tree View

With the [`contributes.views`](references.md#contributesviews) Contribution Point, you can add new Views that display in any of the View Containers. Learn more at the [Tree View](extension-guides.md#tree-view-api) topic.

## Timeline

Add file, folder, and workspace history to the built-in **Timeline** view with a `TimelineProvider` or `WorkspaceTimelineProvider`. Your entries appear alongside other history sources, such as Git and Local History. Learn how to register providers and add item actions in the [Timeline API guide](extension-guides.md#timeline-api).

## Webview

Webviews are highly customizable views built with HTML/CSS/JavaScript. They display next to text editors in the Editor Group areas. Read more about Webview in the [Webview guide](extension-guides.md#webview-api).

## Status Bar Item

Extensions can create custom `StatusBarItem` that display in the Status Bar. Status Bar Items can show text and icons and run commands on click events.

- Show text and icons
- Run a command on click

You can learn more by reviewing the [Status Bar extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/statusbar-sample).
