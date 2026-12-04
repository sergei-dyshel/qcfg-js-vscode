# VSCode extension API knowledge base

This knowledge base is a snapshot of the official documentation for writing VSCode extensions: the pages under <https://code.visualstudio.com/api>, taken from the `api/` folder of the [microsoft/vscode-docs](https://github.com/microsoft/vscode-docs) repository. It covers the extension API as VSCode ships it, from the extension manifest and its contribution points through the workbench, language, debugging and AI APIs to the reference pages, plus the UX guidelines.

The text runs to about 19,000 lines, so it is split into chapter files under [vscode-api-official/](vscode-api-official/), one per area of the site's table of contents, with the AI guides in a chapter of their own. This file holds the reading notes, the maintenance procedure, the table of contents and, as its one chapter, the site's landing page. Each chapter file starts with its own table of contents.

Left out on purpose: the "Testing and Publishing" area (`working-with-extensions/`: testing, publishing, bundling and continuous integration), the TSLint-to-ESLint migration and the Python extension template pages, the "Your First Extension" scaffolding tutorial, and the two stubs that declare chat participants deprecated. Tooling and publishing are not the API. Also left out is the generated listing of the "VS Code API" reference page: it is built from `vscode.d.ts`, so the installed `@types/vscode/index.d.ts` is the same material, and only the page's hand-written `API Patterns` section is included.

### How to read the text

The pages are copied as they are, down to the formatting of their code blocks, so the files are excluded from Prettier and markdownlint. Five things differ from the site:

- **A link into the API reference is the symbol's name in backticks.** `vscode.window.createTreeView` names a namespace member, `TreeDataProvider` a type. Every name resolves in `@types/vscode/index.d.ts` of this package, which is where to read the signature.
- **A link into the rest of the site is an absolute URL** (`https://code.visualstudio.com/docs/...`), the excluded pages included. A link between pages of the snapshot points into the chapter file.
- **A keybinding macro is reduced to its argument.** The site renders `kb(workbench.action.showCommands)` as the current keybinding of that command and `kbstyle(F5)` as a styled key, so where the text says "press `workbench.action.debug.start`", it means the keybinding of that command.
- **Images, videos and their captions are dropped.** A sentence such as "as shown below" refers to an image that is not there. The `Product Icon Reference` tables lost their preview column and keep the identifiers.
- **Headings are kept as they are**, so a chapter file has one H1 per page, and a heading repeated within a file gets a `-1` suffix in its anchor (`#theming-1` is the "Theming" page, `#theming` the section of the same name in the overview page before it).

### Maintaining this snapshot

The source is the `api/` folder of the [microsoft/vscode-docs](https://github.com/microsoft/vscode-docs) repository. This snapshot was built from its commit `9635b8f8536b8d2b0dd83dab88f4073c55eab653` (December 4, 2026) by a throwaway script that is not kept. The steps below are what it did. To update, repeat them over the whole folder rather than editing the text here, so the files stay consistent. `git log --oneline 9635b8f..HEAD -- api/` in a checkout of the repository lists what changed upstream since.

_Choose the pages._ `api/toc.json` is the site's table of contents: its top-level entries are the areas in order, and the topics of each area are its pages in order. Every area but "Testing and Publishing" (`working-with-extensions/`) becomes one chapter file under `vscode-api-official/`, named after the area's folder, and the `extension-guides/ai/` sub-area becomes a chapter file of its own, `extension-guides-ai.md`. Leave out the pages that are not about the API: `advanced-topics/tslint-eslint-migration.md`, `advanced-topics/python-extension-template.md`, `get-started/your-first-extension.md` (scaffolding with `yo code`) and the chat participant deprecation stubs `extension-guides/ai/chat.md` and `extension-guides/ai/chat-tutorial.md`. The landing page `api/index.md` becomes the `Extension API` chapter of this file: keep its introduction, `What can extensions do?` and `How to build extensions?`, drop the Marketplace pointer, `What's new?` and `Looking for help`, and link each bold area name in `How to build extensions?` to its chapter file. The API reference page `references/vscode-api.md` is generated and absent from the repository. Its template `references/vscode-api.template` holds a hand-written `API Patterns` section: take that section under the template's `# VS Code API` heading, without the empty `### Strict null` subsection, as the first page of the references chapter.

_Copy each page as it is._ Strip the YAML front matter and expand the `{% data variables.<file>.<name> %}` Liquid tags with the values in the repository's `data/variables/<file>.yml`. Keep the headings, so a chapter file has one H1 per page. Keep code blocks, their language tags and the Markdown formatting verbatim. The `*-official` patterns in `.prettierignore` and in the `ignores` of `.markdownlint-cli2.jsonc` of this package cover the files for that reason.

_Drop what cannot render._ Remove images (`![...](...)` lines, including an image wrapped in a link), an italic caption line that directly follows an image, `<video>` blocks, HTML comments, `<div>` and `<details>` wrapper lines, and a line holding only `<br>`. Replace `<summary>text</summary>` by `**text**` and `<kbd>key</kbd>` by `` `key` ``. HTML inside a code block stays, as does a `<br>` inside a table cell. In `references/icons-in-labels.md`, drop the `preview` column of the two icon tables, whose cells are `<i class="codicon ...">` tags.

_Unwrap the keybinding macros._ Replace `` `kb(command)` `` and `` `kbstyle(key)` `` by their argument in backticks.

_Rewrite the links._ A link to an included page becomes a link to a heading in its chapter file, relative to the current file: an explicit `#fragment` is matched to the target page's heading whose slug has the same letters and digits, and a link without a fragment points at the page's H1. Slugs are GitHub style: lowercase, spaces to hyphens, punctuation removed, and a `-1`, `-2` suffix on a heading repeated within the chapter file, so `## contributes.commands` is `#contributescommands`. A link to `/api` is a link to this file. A link into the API reference, `/api/references/vscode-api#<symbol>`, becomes the symbol's name in backticks: the link text when it already names the symbol, the symbol itself (with a `vscode.` prefix for a namespace member) when the text is a shorter form such as `registerHoverProvider` for `languages.registerHoverProvider`, and the text followed by the name in parentheses when the text is prose. Check every name against `@types/vscode/index.d.ts`. Every other link into the site (`/docs/...`, `/updates/...`, `/blogs/...`, the excluded `/api/...` pages, and a `https://code.visualstudio.com/...` URL spelled in full) becomes an absolute `https://code.visualstudio.com` URL without the `.md` suffix, and a fragment on a page outside `/api/` gets the underscore prefix the site uses there (`#_command-arguments`). External links stay as they are.

_Tidy and index._ Collapse runs of blank lines outside code blocks to one. Give each chapter file a header that names this file and a table of contents of its pages (H1) and their sections (H2), and rebuild the table of contents below from the chapters and their pages.

_Check the result before finishing._ Every link into a chapter file resolves to a heading, code fences are balanced, and no front matter, Liquid tag, `kb(` macro, image, `<video>`, `<details>` or site-absolute `](/` link survives. Then run the `lint-md` and `format-check` tasks of this package to confirm that the ignore patterns still cover every file.

### Table of contents

- [Get Started](vscode-api-official/get-started.md)
  - [Extension Anatomy](vscode-api-official/get-started.md#extension-anatomy)
  - [Wrapping Up](vscode-api-official/get-started.md#wrapping-up)
- [Extension Capabilities](vscode-api-official/extension-capabilities.md)
  - [Extension Capabilities Overview](vscode-api-official/extension-capabilities.md#extension-capabilities-overview)
  - [Common Capabilities](vscode-api-official/extension-capabilities.md#common-capabilities-1)
  - [Theming](vscode-api-official/extension-capabilities.md#theming-1)
  - [Extending Workbench](vscode-api-official/extension-capabilities.md#extending-workbench)
- [Extension Guides](vscode-api-official/extension-guides.md)
  - [Extension Guides](vscode-api-official/extension-guides.md#extension-guides)
  - [Commands](vscode-api-official/extension-guides.md#commands)
  - [Color Theme](vscode-api-official/extension-guides.md#color-theme)
  - [File Icon Theme](vscode-api-official/extension-guides.md#file-icon-theme)
  - [Product Icon Theme](vscode-api-official/extension-guides.md#product-icon-theme)
  - [Tree View API](vscode-api-official/extension-guides.md#tree-view-api)
  - [Timeline API](vscode-api-official/extension-guides.md#timeline-api)
  - [Webview API](vscode-api-official/extension-guides.md#webview-api)
  - [Notebook API](vscode-api-official/extension-guides.md#notebook-api)
  - [Custom Editor API](vscode-api-official/extension-guides.md#custom-editor-api)
  - [Virtual Documents](vscode-api-official/extension-guides.md#virtual-documents)
  - [Virtual Workspaces](vscode-api-official/extension-guides.md#virtual-workspaces)
  - [Web Extensions](vscode-api-official/extension-guides.md#web-extensions)
  - [Workspace Trust Extension Guide](vscode-api-official/extension-guides.md#workspace-trust-extension-guide)
  - [Task Provider](vscode-api-official/extension-guides.md#task-provider)
  - [Source Control API](vscode-api-official/extension-guides.md#source-control-api)
  - [Debugger Extension](vscode-api-official/extension-guides.md#debugger-extension)
  - [Markdown Extension](vscode-api-official/extension-guides.md#markdown-extension)
  - [Testing API](vscode-api-official/extension-guides.md#testing-api)
  - [Custom Data Extension](vscode-api-official/extension-guides.md#custom-data-extension)
  - [Telemetry extension authors guide](vscode-api-official/extension-guides.md#telemetry-extension-authors-guide)
- [Extension Guides: AI](vscode-api-official/extension-guides-ai.md)
  - [AI extensibility in VS Code](vscode-api-official/extension-guides-ai.md#ai-extensibility-in-vs-code)
  - [Language Model Tool API](vscode-api-official/extension-guides-ai.md#language-model-tool-api)
  - [Integrate MCP servers with Copilot](vscode-api-official/extension-guides-ai.md#integrate-mcp-servers-with-copilot)
  - [Language Model API](vscode-api-official/extension-guides-ai.md#language-model-api)
  - [Tutorial: Generate AI-powered code annotations by using the Language Model API](vscode-api-official/extension-guides-ai.md#tutorial-generate-ai-powered-code-annotations-by-using-the-language-model-api)
  - [Language Model Chat Provider API](vscode-api-official/extension-guides-ai.md#language-model-chat-provider-api)
  - [Craft language model prompts](vscode-api-official/extension-guides-ai.md#craft-language-model-prompts)
- [UX Guidelines](vscode-api-official/ux-guidelines.md)
  - [UX Guidelines](vscode-api-official/ux-guidelines.md#ux-guidelines)
  - [Activity Bar](vscode-api-official/ux-guidelines.md#activity-bar-1)
  - [Sidebars](vscode-api-official/ux-guidelines.md#sidebars)
  - [Panel](vscode-api-official/ux-guidelines.md#panel-1)
  - [Status Bar](vscode-api-official/ux-guidelines.md#status-bar-1)
  - [Views](vscode-api-official/ux-guidelines.md#views)
  - [Editor Actions](vscode-api-official/ux-guidelines.md#editor-actions)
  - [Quick Picks](vscode-api-official/ux-guidelines.md#quick-picks)
  - [Command Palette](vscode-api-official/ux-guidelines.md#command-palette-1)
  - [Notifications](vscode-api-official/ux-guidelines.md#notifications-1)
  - [Webviews](vscode-api-official/ux-guidelines.md#webviews-1)
  - [Context Menus](vscode-api-official/ux-guidelines.md#context-menus-1)
  - [Walkthroughs](vscode-api-official/ux-guidelines.md#walkthroughs-1)
  - [Settings](vscode-api-official/ux-guidelines.md#settings-1)
- [Language Extensions](vscode-api-official/language-extensions.md)
  - [Language Extensions Overview](vscode-api-official/language-extensions.md#language-extensions-overview)
  - [Syntax Highlight Guide](vscode-api-official/language-extensions.md#syntax-highlight-guide)
  - [Semantic Highlight Guide](vscode-api-official/language-extensions.md#semantic-highlight-guide)
  - [Snippet Guide](vscode-api-official/language-extensions.md#snippet-guide)
  - [Language Configuration Guide](vscode-api-official/language-extensions.md#language-configuration-guide)
  - [Programmatic Language Features](vscode-api-official/language-extensions.md#programmatic-language-features-1)
  - [Language Server Extension Guide](vscode-api-official/language-extensions.md#language-server-extension-guide)
  - [Embedded Programming Languages](vscode-api-official/language-extensions.md#embedded-programming-languages)
- [Advanced Topics](vscode-api-official/advanced-topics.md)
  - [Extension Host](vscode-api-official/advanced-topics.md#extension-host)
  - [Supporting Remote Development and GitHub Codespaces](vscode-api-official/advanced-topics.md#supporting-remote-development-and-github-codespaces)
  - [Using Proposed API](vscode-api-official/advanced-topics.md#using-proposed-api)
- [References](vscode-api-official/references.md)
  - [VS Code API](vscode-api-official/references.md#vs-code-api)
  - [Contribution Points](vscode-api-official/references.md#contribution-points)
  - [Activation Events](vscode-api-official/references.md#activation-events)
  - [Extension Manifest](vscode-api-official/references.md#extension-manifest)
  - [Built-in Commands](vscode-api-official/references.md#built-in-commands)
  - [when clause contexts](vscode-api-official/references.md#when-clause-contexts)
  - [Theme Color](vscode-api-official/references.md#theme-color)
  - [Product Icon Reference](vscode-api-official/references.md#product-icon-reference)
  - [Document Selectors](vscode-api-official/references.md#document-selectors)

# Extension API

Visual Studio Code is built with extensibility in mind. From the UI to the editing experience, almost every part of VS Code can be customized and enhanced through the Extension API. In fact, many core features of VS Code are built as [extensions](https://github.com/microsoft/vscode/tree/main/extensions) and use the same Extension API.

This documentation describes:

* How to build, run, debug, test, and publish an extension
* How to take advantage of VS Code's rich Extension API
* Where to find [guides](vscode-api-official/extension-guides.md#extension-guides) and [code samples](https://github.com/microsoft/vscode-extension-samples) to help get you started
* Following our [UX guidelines](vscode-api-official/ux-guidelines.md#ux-guidelines) for best practices

Code samples are available at [Microsoft/vscode-extension-samples](https://github.com/microsoft/vscode-extension-samples).

## What can extensions do?

Here are some examples of what you can achieve with the Extension API:

* Change the look of VS Code with a color or file icon theme - [Theming](vscode-api-official/extension-capabilities.md#theming-1)
* Add custom components & views in the UI - [Extending the Workbench](vscode-api-official/extension-capabilities.md#extending-workbench)
* Create a Webview to display a custom webpage built with HTML/CSS/JS - [Webview Guide](vscode-api-official/extension-guides.md#webview-api)
* Support a new programming language - [Language Extensions Overview](vscode-api-official/language-extensions.md#language-extensions-overview)
* Support debugging a specific runtime - [Debugger Extension Guide](vscode-api-official/extension-guides.md#debugger-extension)

If you'd like to have a more comprehensive overview of the Extension API, refer to the [Extension Capabilities Overview](vscode-api-official/extension-capabilities.md#extension-capabilities-overview) page. [Extension Guides Overview](vscode-api-official/extension-guides.md#extension-guides) also includes a list of code samples and guides that illustrate various Extension API usage.

## How to build extensions?

Building a good extension can take a lot of time and effort. Here is what each section of the API docs can help you with:

* **[Get Started](vscode-api-official/get-started.md)** teaches fundamental concepts for building extensions with the [Hello World](https://github.com/microsoft/vscode-extension-samples/tree/main/helloworld-sample) sample.
* **[Extension Capabilities](vscode-api-official/extension-capabilities.md)** dissects VS Code's vast API into smaller categories and points you to more detailed topics.
* **[Extension Guides](vscode-api-official/extension-guides.md)** includes guides and code samples that explain specific usages of VS Code Extension API.
* **[UX Guidelines](vscode-api-official/ux-guidelines.md)** showcases best practices for providing a great user experience in an extension.
* **[Language Extensions](vscode-api-official/language-extensions.md)** illustrates how to add support for a programming language with guides and code samples.
* **Testing and Publishing** includes in-depth guides on various extension development topics, such as [testing](https://code.visualstudio.com/api/working-with-extensions/testing-extension) and [publishing](https://code.visualstudio.com/api/working-with-extensions/publishing-extension) extensions.
* **[Advanced Topics](vscode-api-official/advanced-topics.md)** explains advanced concepts such as [Extension Host](vscode-api-official/advanced-topics.md#extension-host), [Supporting Remote Development and GitHub Codespaces](vscode-api-official/advanced-topics.md#supporting-remote-development-and-github-codespaces), and [Proposed API](vscode-api-official/advanced-topics.md#using-proposed-api).
* **[References](vscode-api-official/references.md)** contains exhaustive references for the [VS Code API](https://code.visualstudio.com/api/references/vscode-api), [Contribution Points](vscode-api-official/references.md#contribution-points), and many other topics.
