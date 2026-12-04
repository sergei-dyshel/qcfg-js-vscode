# References (VSCode extension API snapshot)

This file is one chapter of the VSCode extension API knowledge base. [vscode-api-official.md](../vscode-api-official.md) explains how to read the text and how to rebuild it from the upstream docs. Each section below is one page of the `api/references/` folder of the docs repository, in the order of the site's table of contents.

### Table of contents

- [VS Code API](#vs-code-api)
  - [API Patterns](#api-patterns)
- [Contribution Points](#contribution-points)
  - [contributes.authentication](#contributesauthentication)
  - [contributes.breakpoints](#contributesbreakpoints)
  - [contributes.chatAgents](#contributeschatagents)
  - [contributes.chatInstructions](#contributeschatinstructions)
  - [contributes.chatPromptFiles](#contributeschatpromptfiles)
  - [contributes.chatSkills](#contributeschatskills)
  - [contributes.colors](#contributescolors)
  - [contributes.commands](#contributescommands)
  - [contributes.configuration](#contributesconfiguration)
  - [contributes.configurationDefaults](#contributesconfigurationdefaults)
  - [contributes.customEditors](#contributescustomeditors)
  - [contributes.debuggers](#contributesdebuggers)
  - [contributes.grammars](#contributesgrammars)
  - [contributes.icons](#contributesicons)
  - [contributes.iconThemes](#contributesiconthemes)
  - [contributes.jsonValidation](#contributesjsonvalidation)
  - [contributes.keybindings](#contributeskeybindings)
  - [contributes.languages](#contributeslanguages)
  - [contributes.languageModelChatProviders](#contributeslanguagemodelchatproviders)
  - [contributes.languageModelTools](#contributeslanguagemodeltools)
  - [contributes.localizations](#contributeslocalizations)
  - [contributes.mcpServerDefinitionProviders](#contributesmcpserverdefinitionproviders)
  - [contributes.menus](#contributesmenus)
  - [contributes.notebookRenderer](#contributesnotebookrenderer)
  - [contributes.notebooks](#contributesnotebooks)
  - [contributes.problemMatchers](#contributesproblemmatchers)
  - [contributes.problemPatterns](#contributesproblempatterns)
  - [contributes.productIconThemes](#contributesproducticonthemes)
  - [contributes.resourceLabelFormatters](#contributesresourcelabelformatters)
  - [contributes.semanticTokenModifiers](#contributessemantictokenmodifiers)
  - [contributes.semanticTokenScopes](#contributessemantictokenscopes)
  - [contributes.semanticTokenTypes](#contributessemantictokentypes)
  - [contributes.snippets](#contributessnippets)
  - [contributes.submenus](#contributessubmenus)
  - [contributes.taskDefinitions](#contributestaskdefinitions)
  - [contributes.terminal](#contributesterminal)
  - [contributes.themes](#contributesthemes)
  - [contributes.typescriptServerPlugins](#contributestypescriptserverplugins)
  - [contributes.views](#contributesviews)
  - [contributes.viewsContainers](#contributesviewscontainers)
  - [contributes.viewsWelcome](#contributesviewswelcome)
  - [contributes.walkthroughs](#contributeswalkthroughs)
- [Activation Events](#activation-events)
  - [onLanguage](#onlanguage)
  - [onCommand](#oncommand)
  - [onDebug](#ondebug)
  - [workspaceContains](#workspacecontains)
  - [onFileSystem](#onfilesystem)
  - [onView](#onview)
  - [onUri](#onuri)
  - [onWebviewPanel](#onwebviewpanel)
  - [onCustomEditor](#oncustomeditor)
  - [onAuthenticationRequest](#onauthenticationrequest)
  - [onStartupFinished](#onstartupfinished)
  - [onTaskType](#ontasktype)
  - [onEditSession](#oneditsession)
  - [onSearch](#onsearch)
  - [onOpenExternalUri](#onopenexternaluri)
  - [onNotebook](#onnotebook)
  - [onRenderer](#onrenderer)
  - [onTerminal](#onterminal)
  - [onTerminalProfile](#onterminalprofile)
  - [onTerminalShellIntegration](#onterminalshellintegration)
  - [onWalkthrough](#onwalkthrough)
  - [onIssueReporterOpened](#onissuereporteropened)
  - [onChatParticipant](#onchatparticipant)
  - [onLanguageModelTool](#onlanguagemodeltool)
  - [Start up](#start-up)
- [Extension Manifest](#extension-manifest)
  - [Fields](#fields)
  - [Example](#example)
  - [Marketplace Presentation Tips](#marketplace-presentation-tips)
  - [Combining Extension Contributions](#combining-extension-contributions)
  - [Extension Packs](#extension-packs)
  - [Extension uninstall hook](#extension-uninstall-hook)
  - [Useful Node modules](#useful-node-modules)
  - [Next steps](#next-steps)
- [Built-in Commands](#built-in-commands)
  - [Commands](#commands)
  - [Simple commands](#simple-commands)
- [when clause contexts](#when-clause-contexts)
  - [Conditional operators](#conditional-operators)
  - [Available context keys](#available-context-keys)
  - [Visible/focused view when clause context](#visiblefocused-view-when-clause-context)
  - [Visible view container when clause context](#visible-view-container-when-clause-context)
  - [Check a setting in a when clause](#check-a-setting-in-a-when-clause)
  - [Add a custom when clause context](#add-a-custom-when-clause-context)
  - [Inspect Context Keys utility](#inspect-context-keys-utility)
- [Theme Color](#theme-color)
  - [Color formats](#color-formats)
  - [Contrast colors](#contrast-colors)
  - [Base colors](#base-colors)
  - [Window border](#window-border)
  - [Modern UI colors](#modern-ui-colors)
  - [Text colors](#text-colors)
  - [Action colors](#action-colors)
  - [Button control](#button-control)
  - [Dropdown control](#dropdown-control)
  - [Input control](#input-control)
  - [Scrollbar control](#scrollbar-control)
  - [Badge](#badge)
  - [Progress bar](#progress-bar)
  - [Lists and trees](#lists-and-trees)
  - [Activity Bar](#activity-bar)
  - [Profiles](#profiles)
  - [Side Bar](#side-bar)
  - [Minimap](#minimap)
  - [Editor Groups & Tabs](#editor-groups--tabs)
  - [Editor colors](#editor-colors)
  - [Diff editor colors](#diff-editor-colors)
  - [Chat colors](#chat-colors)
  - [Agent sessions colors](#agent-sessions-colors)
  - [Inline Chat colors](#inline-chat-colors)
  - [Panel Chat colors](#panel-chat-colors)
  - [Editor widget colors](#editor-widget-colors)
  - [Peek view colors](#peek-view-colors)
  - [Merge conflicts colors](#merge-conflicts-colors)
  - [Panel colors](#panel-colors)
  - [Status Bar colors](#status-bar-colors)
  - [Title Bar colors](#title-bar-colors)
  - [Menu Bar colors](#menu-bar-colors)
  - [Command Center colors](#command-center-colors)
  - [Notification colors](#notification-colors)
  - [Banner colors](#banner-colors)
  - [Extensions colors](#extensions-colors)
  - [Quick picker colors](#quick-picker-colors)
  - [Keybinding label colors](#keybinding-label-colors)
  - [Keyboard shortcut table colors](#keyboard-shortcut-table-colors)
  - [Integrated Terminal colors](#integrated-terminal-colors)
  - [Debug colors](#debug-colors)
  - [Testing colors](#testing-colors)
  - [Welcome page colors](#welcome-page-colors)
  - [Git colors](#git-colors)
  - [Source Control Graph colors](#source-control-graph-colors)
  - [Settings Editor colors](#settings-editor-colors)
  - [Breadcrumbs colors](#breadcrumbs-colors)
  - [Snippets colors](#snippets-colors)
  - [Symbol Icons colors](#symbol-icons-colors)
  - [Debug Icons colors](#debug-icons-colors)
  - [Notebook colors](#notebook-colors)
  - [Chart colors](#chart-colors)
  - [Ports colors](#ports-colors)
  - [Comments View colors](#comments-view-colors)
  - [Action Bar colors](#action-bar-colors)
  - [Simple Find Widget colors](#simple-find-widget-colors)
  - [Gauge colors](#gauge-colors)
  - [Markdown](#markdown)
  - [Agent Session colors](#agent-session-colors)
  - [Extension colors](#extension-colors)
- [Product Icon Reference](#product-icon-reference)
  - [Icons in labels](#icons-in-labels)
  - [Animation](#animation)
  - [Icon contribution point](#icon-contribution-point)
  - [Icon Listing](#icon-listing)
- [Document Selectors](#document-selectors)
  - [Text documents not on disk](#text-documents-not-on-disk)
  - [Document selectors](#document-selectors-1)
  - [Document scheme](#document-scheme)
  - [Summary](#summary)
  - [Next steps](#next-steps-1)

# VS Code API

## API Patterns

These are some of the common patterns we use in the VS Code API.

### Promises

The VS Code API represents asynchronous operations with [promises](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Promise). From extensions, __any__ type of promise can be returned, like ES6, WinJS, A+, etc.

Being independent of a specific promise library is expressed in the API by the `Thenable`-type. `Thenable` represents the common denominator which is the [then](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Promise/then) method.

In most cases the use of promises is optional and when VS Code calls into an extension, it can handle the _result type_ as well as a `Thenable` of the _result type_. When the use of a promise is optional, the API indicates this by returning `or`-types.

```typescript
provideNumber(): number | Thenable<number>
```

### Cancellation Tokens

Often operations are started on volatile state which changes before operations can finish. For instance, computing IntelliSense starts and the user continues to type making the result of that operation obsolete.

APIs that are exposed to such behavior will get passed a `CancellationToken` on which you can check for cancellation (`isCancellationRequested`) or get notified when cancellation occurs (`onCancellationRequested`). The cancellation token is usually the last parameter of a function call and optional.

### Disposables

The VS Code API uses the [dispose pattern](https://en.wikipedia.org/wiki/Dispose_pattern) for resources that are obtained from VS Code. This applies to event listening, commands, interacting with the UI, and various language contributions.

For instance, the `setStatusBarMessage(value: string)` function returns a `Disposable` which upon calling `dispose` removes the message again.

### Events

Events in the VS Code API are exposed as functions which you call with a listener-function to subscribe. Calls to subscribe return a `Disposable` which removes the event listener upon dispose.

```javascript
var listener = function(event) {
    console.log("It happened", event);
};

// start listening
var subscription = fsWatcher.onDidDelete(listener);

// do more stuff

subscription.dispose(); // stop listening
```

Names of events follow the `on[Will|Did]VerbNoun?` pattern. The name signals if the event is going to happen *(onWill)* or already happened *(onDid)*, what happened *(verb)*, and the context *(noun)* unless obvious from the context.

An example from the VS Code API is `window.onDidChangeActiveTextEditor` which is an event fired when the active text editor *(noun)* has been (*onDid*) changed (*verb*).

# Contribution Points

**Contribution Points** are a set of JSON declarations that you make in the `contributes` field of the `package.json` [Extension Manifest](#extension-manifest). Your extension registers **Contribution Points** to extend various functionalities within Visual Studio Code. Here is a list of all available **Contribution Points**:

- [`authentication`](#contributesauthentication)
- [`breakpoints`](#contributesbreakpoints)
- [`chatAgents`](#contributeschatagents)
- [`chatInstructions`](#contributeschatinstructions)
- [`chatPromptFiles`](#contributeschatpromptfiles)
- [`chatSkills`](#contributeschatskills)
- [`colors`](#contributescolors)
- [`commands`](#contributescommands)
- [`configuration`](#contributesconfiguration)
- [`configurationDefaults`](#contributesconfigurationdefaults)
- [`customEditors`](#contributescustomeditors)
- [`debuggers`](#contributesdebuggers)
- [`grammars`](#contributesgrammars)
- [`icons`](#contributesicons)
- [`iconThemes`](#contributesiconthemes)
- [`jsonValidation`](#contributesjsonvalidation)
- [`keybindings`](#contributeskeybindings)
- [`languages`](#contributeslanguages)
- [`languageModelChatProviders`](#contributeslanguagemodelchatproviders)
- [`languageModelTools`](#contributeslanguagemodeltools)
- [`localizations`](#contributeslocalizations)
- [`mcpServerDefinitionProviders`](#contributesmcpserverdefinitionproviders)
- [`menus`](#contributesmenus)
- [`notebookRenderer`](#contributesnotebookrenderer)
- [`notebooks`](#contributesnotebooks)
- [`problemMatchers`](#contributesproblemmatchers)
- [`problemPatterns`](#contributesproblempatterns)
- [`productIconThemes`](#contributesproducticonthemes)
- [`resourceLabelFormatters`](#contributesresourcelabelformatters)
- [`semanticTokenModifiers`](#contributessemantictokenmodifiers)
- [`semanticTokenScopes`](#contributessemantictokenscopes)
- [`semanticTokenTypes`](#contributessemantictokentypes)
- [`snippets`](#contributessnippets)
- [`submenus`](#contributessubmenus)
- [`taskDefinitions`](#contributestaskdefinitions)
- [`terminal`](#contributesterminal)
- [`themes`](#contributesthemes)
- [`typescriptServerPlugins`](#contributestypescriptserverplugins)
- [`views`](#contributesviews)
- [`viewsContainers`](#contributesviewscontainers)
- [`viewsWelcome`](#contributesviewswelcome)
- [`walkthroughs`](#contributeswalkthroughs)

## contributes.authentication

Contributes an authentication provider. This will set up an activation event for your provider and display it in your extension's features.

```json
{
  "contributes": {
    "authentication": [
      {
        "label": "Azure DevOps",
        "id": "azuredevops"
      }
    ]
  }
}
```

## contributes.breakpoints

Usually a debugger extension will also have a `contributes.breakpoints` entry where the extension lists the language file types for which setting breakpoints will be enabled.

```json
{
  "contributes": {
    "breakpoints": [
      {
        "language": "javascript"
      },
      {
        "language": "javascriptreact"
      }
    ]
  }
}
```

## contributes.chatAgents

Contributes [custom agents](https://code.visualstudio.com/docs/agent-customization/custom-agents) for Copilot Chat. Custom agents are pre-configured AI personas with specific instructions and tool restrictions. Use this contribution point to bundle reusable custom agents with your extension so they appear alongside user-defined agents in the agents dropdown.

Each entry requires a `path` to a `.agent.md` file relative to the extension root. You can optionally specify a `when` clause to conditionally enable the agent. Specify the agent's `name`, `description`, and other metadata inside the `.agent.md` frontmatter rather than in the contribution point.

```json
{
  "contributes": {
    "chatAgents": [
      {
        "path": "./agents/planner.agent.md"
      }
    ]
  }
}
```

### chatAgents properties

| Property | Type | Required | Description |
| -------- | ---- | -------- | ----------- |
| `path` | `string` | Yes | Path to the `.agent.md` file relative to the extension root. The path must resolve to a location inside the extension. |
| `when` | `string` | No | A [when clause](#when-clause-contexts) condition that must be true for this entry to be enabled. |
| `sessionTypes` | `string[]` | No | The chat session types where this agent should be offered. |

See [Custom agents in VS Code](https://code.visualstudio.com/docs/agent-customization/custom-agents) for the required `.agent.md` file format, including the `name`, `description`, `tools`, and `model` frontmatter fields.

## contributes.chatInstructions

Contributes [instructions files](https://code.visualstudio.com/docs/agent-customization/custom-instructions) for Copilot Chat. Instructions files provide custom guidelines that are automatically included in chat requests to steer the behavior of Copilot. Use this contribution point to bundle reusable instructions with your extension, such as coding conventions, framework-specific guidelines, or domain-specific rules.

Copilot automatically applies contributed instructions when the user's chat request is relevant to the instructions' use case. You do not need to manually attach them.

Each entry requires a `path` to a Markdown file relative to the extension root. You can optionally specify a `when` clause to control when the instructions are enabled. Specify the `name` and `description` metadata inside the Markdown file itself rather than in the contribution point.

```json
{
  "contributes": {
    "chatInstructions": [
      {
        "path": "./prompts/textMateGuidelines.instructions.md"
      }
    ]
  }
}
```

You can use an optional `when` clause to conditionally enable the instructions based on context:

```json
{
  "contributes": {
    "chatInstructions": [
      {
        "path": "./prompts/textMateGuidelines.instructions.md",
        "when": "resourceExtname == .tmLanguage"
      }
    ]
  }
}
```

### chatInstructions properties

| Property | Type | Required | Description |
| -------- | ---- | -------- | ----------- |
| `path` | `string` | Yes | Path to the Markdown file relative to the extension root. The path must resolve to a location inside the extension. |
| `when` | `string` | No | A [when clause](#when-clause-contexts) condition that must be true for this entry to be enabled. |

See the [`chatPromptFiles`](#contributeschatpromptfiles) contribution point for contributing reusable prompt files.

## contributes.chatPromptFiles

Contributes [prompt files](https://code.visualstudio.com/docs/agent-customization/custom-instructions) for Copilot Chat. Prompt files are reusable chat prompts that users can invoke as slash commands in chat. Use this contribution point to bundle ready-made prompts with your extension.

Each entry requires a `path` to a Markdown file relative to the extension root. You can optionally specify a `when` clause to conditionally enable the prompt. Specify the `name` and `description` metadata inside the Markdown file itself rather than in the contribution point.

```json
{
  "contributes": {
    "chatPromptFiles": [
      {
        "path": "./prompts/reviewAndCreateIssue.prompt.md"
      }
    ]
  }
}
```

### chatPromptFiles properties

| Property | Type | Required | Description |
| -------- | ---- | -------- | ----------- |
| `path` | `string` | Yes | Path to the Markdown file relative to the extension root. The path must resolve to a location inside the extension. |
| `when` | `string` | No | A [when clause](#when-clause-contexts) condition that must be true for this entry to be enabled. |

See the [`chatInstructions`](#contributeschatinstructions) contribution point for contributing reusable instructions files.

## contributes.chatSkills

Contributes [Agent Skills](https://code.visualstudio.com/docs/agent-customization/agent-skills) for Copilot Chat. Agent Skills are folders of instructions, scripts, and resources that Copilot can load when relevant to perform specialized tasks. Use this contribution point to bundle reusable skills with your extension.

Each entry requires a `path` to a `SKILL.md` file relative to the extension root. The `SKILL.md` file must follow the [Agent Skills specification](https://agentskills.io/specification), and its `name` field must match the parent directory name. You can optionally specify a `when` clause to conditionally enable the skill.

```json
{
  "contributes": {
    "chatSkills": [
      {
        "path": "./skills/my-skill/SKILL.md"
      }
    ]
  }
}
```

### chatSkills properties

| Property | Type | Required | Description |
| -------- | ---- | -------- | ----------- |
| `path` | `string` | Yes | Path to the `SKILL.md` file relative to the extension root. The path must resolve to a location inside the extension, and the parent directory name must match the `name` field in `SKILL.md`. |
| `when` | `string` | No | A [when clause](#when-clause-contexts) condition that must be true for this entry to be enabled. |

See [Contribute skills from extensions](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference#_contribute-skills-from-extensions) for the required skill structure and `SKILL.md` format.

## contributes.colors

Contributes new themable colors. These colors can be used by the extension in editor decorators and in the status bar. Once defined, users can customize the color in the `workspace.colorCustomization` setting and user themes can set the color value.

```json
{
  "contributes": {
    "colors": [
      {
        "id": "superstatus.error",
        "description": "Color for error message in the status bar.",
        "defaults": {
          "dark": "errorForeground",
          "light": "errorForeground",
          "highContrast": "#010203",
          "highContrastLight": "#feedc3",
        }
      }
    ]
  }
}
```

Color default values can be defined for light, dark and high contrast theme and can either be a reference to an existing color or a [Color Hex Value](#color-formats).

Extensions can consume new and existing theme colors with the `ThemeColor` API:

```ts
const errorColor = new vscode.ThemeColor("superstatus.error");
```

## contributes.commands

Contribute the UI for a command consisting of a title and (optionally) an icon, category, and enabled state. Enablement is expressed with [when clauses](#when-clause-contexts). By default, commands show in the **Command Palette** (`workbench.action.showCommands`) but they can also show in other [menus](#contributesmenus).

Presentation of contributed commands depends on the containing menu. The **Command Palette**, for
instance, prefixes commands with their `category`, allowing for easy grouping. However, the
**Command Palette** doesn't show icons nor disabled commands. The editor context menu, on the other
hand, shows disabled items but doesn't show the category label.

> **Note:** When a command is invoked (from a key binding, from the **Command Palette**, any other menu, or programmatically), VS Code will emit an activationEvent `onCommand:${command}`.

> **Note:** When using icons from [product icons](#icon-listing), setting `light` and `dark` will disable the icon.
> The correct syntax is `"icon": "$(book)"`

### command example

```json
{
  "contributes": {
    "commands": [
      {
        "command": "extension.sayHello",
        "title": "Hello World",
        "category": "Hello",
        "icon": {
          "light": "path/to/light/icon.svg",
          "dark": "path/to/dark/icon.svg"
        }
      }
    ]
  }
}
```

See the [Commands Extension Guide](extension-guides.md#commands) to learn more about using commands in VS Code extensions.

### Command icon specifications

- `Size:` Icons should be 16x16 with a 1 pixel padding (image is 14x14) and centered.
- `Color:` Icons should use a single color.
- `Format:` It is recommended that icons be in SVG, though any image file type is accepted.

## contributes.configuration

Contribute settings that will be exposed to the user. The user will be able to set these configuration options in the Settings editor or by editing a settings.json file directly.

This section can either be a single object, representing a single category of settings, or an array of objects, representing multiple categories of settings. If there are multiple categories of settings, the Settings editor will show a submenu in the table of contents for that extension, and the title keys will be used for the submenu entry names.

### Configuration example

```json
{
  "contributes": {
    "configuration": {
      "title": "Settings Editor Test Extension",
      "type": "object",
      "properties": {
        "settingsEditorTestExtension.booleanExample": {
          "type": "boolean",
          "default": true,
          "description": "Boolean Example"
        },
        "settingsEditorTestExtension.stringExample": {
          "type": "string",
          "default": "Hello World",
          "description": "String Example"
        }
      }
    }
  }
}
```

You can read these values from your extension using `vscode.workspace.getConfiguration('myExtension')`.

### Configuration schema

Your configuration entry is used both to provide intellisense when editing your settings in the JSON editor, and to define the way they appear in the settings UI.

#### title

The `title` 1️⃣️ of a category is the heading used for that category.

```json
{
  "configuration": {
    "title": "GitMagic"
  }
}
```

For an extension with multiple categories of settings, if the title of one of the categories is the same as the extension's display name, then the settings UI will treat that category as a "default category", ignoring the `order` field for that category and placing its settings below the main extension heading.

For both the `title` and `displayName` fields, words like "Extension", "Configuration", and "Settings" are redundant.

- ✔ `"title": "GitMagic"`
- ❌ `"title": "GitMagic Extension"`
- ❌ `"title": "GitMagic Configuration"`
- ❌ `"title": "GitMagic Extension Configuration Settings"`

#### properties

The `properties` 2️⃣ in your `configuration` object will form a dictionary where the keys are setting IDs and the values give more information on the setting. Though an extension can contain multiple categories of settings, each setting of the extension must still have its own unique ID. A setting ID cannot be a complete prefix of another setting ID.

Properties without an explicit `order` field will appear in lexicographical order in the settings UI (**not** the order in which they're listed in the manifest).

### Setting titles

In the settings UI, multiple fields will be used to construct a display title for each setting. Capital letters in your key are used to indicate word breaks.

#### Display titles for single-category and default category configurations

If the configuration has a single category of settings, or if the category has the same title as the extension's display name, then for settings within that category, the settings UI will use the settings ID and the extension `name` field to determine the display title.

As an example, for settings ID `gitMagic.blame.dateFormat` and extension name `authorName.gitMagic`, because the prefix of the settings ID matches with the suffix of the extension name, the `gitMagic` part of the settings ID will be removed in the display title: "Blame: **Date Format**".

#### Display titles for multi-category configurations

If the configuration has multiple categories of settings, and the category does not have the same title as the extension's display name, then for settings within that category, the settings UI will use the settings ID and the category `id` field to determine the display title.

As an example, for settings ID `css.completion.completePropertyWithSemicolon` and category ID `css`, because the prefix of the settings ID matches with the suffix of the category ID, the `css` part of the settings ID will be removed in the settings UI, and the generated title for the setting will be "Completion: **Complete Property With Semicolon**".

### Configuration property schema

Configuration keys are defined using a superset of [JSON
Schema](https://json-schema.org/overview/what-is-jsonschema).

#### description / markdownDescription

Your `description` 3️⃣ appears after the title and before the input field, except for booleans, where the description is used as the label for the checkbox. 6️⃣

```json
{
  "gitMagic.blame.heatMap.enabled": {
    "description": "Specifies whether to provide a heatmap indicator in the gutter blame annotations"
  }
}
```

If you use `markdownDescription` instead of `description`, your setting description will be parsed as Markdown in the settings UI.

```json
{
  "gitMagic.blame.dateFormat": {
    "markdownDescription": "Specifies how to format absolute dates (e.g. using the `${date}` token) in gutter blame annotations. See the [Moment.js docs](https://momentjs.com/docs/#/displaying/format/) for valid formats"
  }
}
```

For `markdownDescription`, in order to add newlines or multiple paragraphs, use the string `\n\n` to separate the paragraphs instead of just `\n`.

#### type

Entries of type `number` 4️⃣ , `string` 5️⃣ , `boolean` 6️⃣ can be edited directly in the settings UI.

```json
{
  "gitMagic.views.pageItemLimit": {
    "type": "number",
    "default": 20,
    "markdownDescription": "Specifies the number of items to show in each page when paginating a view list. Use 0 to specify no limit"
  }
}
```

A string setting can be rendered with a multiline text input if it sets `"editPresentation": "multilineText"` on the configuration entry.

For `boolean` entries, the `markdownDescription` (or `description` if `markdownDescription` is not specified) will be used as the label next to the checkbox.

```json
{
  "gitMagic.blame.compact": {
    "type": "boolean",
    "description": "Specifies whether to compact (deduplicate) matching adjacent gutter blame annotations"
  }
}
```

Some `object` and `array` type settings will be rendered in the settings UI. Simple arrays of `number`, `string`, or `boolean` will be rendered as editable lists. Objects that have properties of type `string`, `number`, `integer`, and/or `boolean` will be rendered as editable grids of keys and values. Object settings should also have `additionalProperties` set to either `false`, or an object with an appropriate `type` property, to render in the UI.

If an `object` or `array` type setting can also contain other types like nested objects, arrays, or null, then the value won't be rendered in the settings UI and can only be modified by editing the JSON directly. Users will see a link to **Edit in settings.json** as shown in the screenshot above. 8️⃣

#### order

Both categories and the settings within those categories can take an integer `order` type property, which gives a reference to how they should be sorted relative to other categories and/or settings.

If two categories have `order` properties, the category with the lower order number comes first. If a category is not given an `order` property, it appears after categories that were given that property.

If two settings within the same category have `order` properties, the setting with the lower order number comes first. If another setting within that same category is not given an `order` property, it will appear after settings in that category that were given that property.

If two categories have the same `order` property value, or if two settings within the same category have the same `order` property value, then they will be sorted in increasing lexicographical order within the settings UI.

#### enum / enumDescriptions / markdownEnumDescriptions / enumItemLabels

If you provide an array of items under the `enum` 7️⃣ property, the settings UI will render a dropdown menu of those items.

You can also provide an `enumDescriptions` property, an array of strings of the same length as the `enum` property. The `enumDescriptions` property provides a description in the settings UI at the bottom of the dropdown menu corresponding to each `enum` item. \
You can also use `markdownEnumDescriptions` instead of `enumDescriptions`, and your descriptions will be parsed as Markdown. `markdownEnumDescriptions` takes precedence over `enumDescriptions`. \
To customize the dropdown option names in the settings UI, you can use `enumItemLabels`.

Example:

```json
{
  "settingsEditorTestExtension.enumSetting": {
    "type": "string",
    "enum": ["first", "second", "third"],
    "markdownEnumDescriptions": ["The *first* enum", "The *second* enum", "The *third* enum"],
    "enumItemLabels": ["1st", "2nd", "3rd"],
    "default": "first",
    "description": "Example setting with an enum"
  }
}
```

#### deprecationMessage / markdownDeprecationMessage

If you set `deprecationMessage`, or `markdownDeprecationMessage`, the setting will get a warning underline with your specified message. Also, the setting will be hidden from the settings UI unless it is configured by the user. If you set `markdownDeprecationMessage`, the markdown will not be rendered in the setting hover or the problems view. If you set both properties, `deprecationMessage` will be shown in the hover and the problems view, and `markdownDeprecationMessage` will be rendered as Markdown in the settings UI.

Example:

```json
{
  "json.colorDecorators.enable": {
    "type": "boolean",
    "description": "Enables or disables color decorators",
    "markdownDeprecationMessage": "**Deprecated**: Please use `#editor.colorDecorators#` instead.",
    "deprecationMessage": "Deprecated: Please use editor.colorDecorators instead."
  }
}
```

#### Other JSON Schema properties

You can use any of the validation JSON Schema properties to describe other constraints on configuration values:

- `default` for defining the default value of a property
- `minimum` and `maximum` for restricting numeric values
- `maxLength`, `minLength` for restricting string length
- `pattern` for restricting strings to a given regular expression
- `patternErrorMessage` for giving a tailored error message when a pattern does not match.
- `format` for restricting strings to well-known formats, such as `date`, `time`, `ipv4`, `email`,
  and `uri`
- `maxItems`, `minItems` for restricting array length
- `editPresentation` for controlling whether a single-line inputbox or multi-line textarea is rendered for the string setting in the Settings editor

#### Unsupported JSON Schema properties

Not supported in the configuration section are:

- `$ref` and `definition`: The configuration schemas need to be self-contained and cannot make assumptions about what the aggregated settings JSON schema document looks like.

For more details on these and other features, see the [JSON Schema Reference](https://json-schema.org/overview/what-is-jsonschema).

#### scope

Configuration scopes determine when a setting is available to the user through the Settings editor and whether the setting is applicable. If no `scope` is declared, the default is `window`.

A configuration setting can have one of the following possible scopes:

- `application` - Settings that apply to all instances of VS Code and can only be configured in user settings.
- `machine` - Machine specific settings that can be set only in user settings or only in remote settings. For example, an installation path which shouldn't be shared across machines. The value of these settings will not be synchronized.
- `machine-overridable` - Machine specific settings that can be overridden by workspace or folder settings. The value of these settings will not be synchronized.
- `window` - Windows (instance) specific settings which can be configured in user, workspace, or remote settings.
- `resource` - Resource settings, which apply to files and folders, and can be configured in all settings levels, even folder settings.
- `language-overridable` - Resource settings that can be overridable at a language level.

The following table summarizes how each scope behaves with respect to overrides, multi-root workspaces, remote environments, and language-specific configuration:

| Scope | Overridable in workspace | Overridable in workspace folder (multiroot) | Remote inherits local user settings | Overridable remotely | Overridable at language level |
| --- | --- | --- | --- | --- | --- |
| `application` | No | No | Yes | No | No |
| `machine` | No | No | No | Yes (implicitly, as not inherited) | No |
| `machine-overridable` | Yes | Yes | No | Yes (implicitly, as not inherited) | No |
| `window` | Yes | No | Yes | Yes | No |
| `resource` | Yes | Yes | Yes | Yes | No |
| `language-overridable` | Yes | Yes | Yes | Yes | Yes |

Column details:

- **Overridable in workspace:** Whether the setting can be configured or overridden in workspace settings (or in folder settings for single-root workspaces).
- **Overridable in workspace folder (multiroot):** Whether the setting can be customized per folder in a multi-root workspace scenario.
- **Remote inherits local user settings:** Whether a remote window inherits the local user settings value when no remote value is set.
- **Overridable remotely:** Whether the setting can be configured in remote settings.
- **Overridable at language level:** Whether the setting supports language-specific overrides (for example, `"[typescript]": { ... }`).
- **Settings Sync:** Settings marked with `machine` or `machine-overridable` scope are machine specific and excluded from Settings Sync by default.

Below are example configuration scopes from the built-in Git extension:

```json
{
  "contributes": {
    "configuration": {
      "title": "Git",
      "properties": {
        "git.alwaysSignOff": {
          "type": "boolean",
          "scope": "resource",
          "default": false,
          "description": "%config.alwaysSignOff%"
        },
        "git.ignoredRepositories": {
          "type": "array",
          "default": [],
          "scope": "window",
          "description": "%config.ignoredRepositories%"
        },
        "git.autofetch": {
          "type": [
            "boolean",
            "string"
          ],
          "enum": [
            true,
            false,
            "all"
          ],
          "scope": "resource",
          "markdownDescription": "%config.autofetch%",
          "default": false,
          "tags": [
            "usesOnlineServices"
          ]
        }
      }
    }
  }
}
```

You can see that `git.alwaysSignOff` has `resource` scope and can be set per user, workspace, or folder, while the ignored repositories list with `window` scope applies more globally for the VS Code window or workspace (which might be multi-root).

#### ignoreSync

You can set `ignoreSync` to `true` to prevent the setting from being synchronized with the user's settings. This is useful for settings that are not user-specific. For example, the `remoteTunnelAccess.machineName` setting is not user-specific and should not be synchronized. Please note that if you have set the `scope` to `machine` or `machine-overridable`, the setting will not be synchronized regardless of the value of `ignoreSync`.

```json
{
  "contributes": {
    "configuration": {
      "properties": {
        "remoteTunnelAccess.machineName": {
          "type": "string",
          "default": "",
          "ignoreSync": true
        }
      }
    }
  }
}
```

#### Linking to settings

You can insert a link to another setting, which will be rendered as a clickable link in the settings UI, by using this special syntax in the markdown-type properties: ``` `#target.setting.id#` ```. This will work in `markdownDescription`, `markdownEnumDescriptions`, and `markdownDeprecationMessage`. Example:

```json
  "files.autoSaveDelay": {
    "markdownDescription": "Controls the delay in ms after which a dirty editor is saved automatically. Only applies when `#files.autoSave#` is set to `afterDelay`.",
    // ...
  }
```

In the settings UI, this is rendered as:

## contributes.configurationDefaults

Contribute default values for other registered configurations and override their defaults.

The following example overrides the default behavior of `files.autoSave` setting to AutoSave files on focus change.

```json
"configurationDefaults": {
      "files.autoSave": "onFocusChange"
}
```

You can also contribute default editor configurations for the provided language. For example, the following snippet contributes default editor configurations for the `markdown` language:

```json
{
  "contributes": {
    "configurationDefaults": {
      "[markdown]": {
        "editor.wordWrap": "on",
        "editor.quickSuggestions": {
                "comments": "off",
                "strings": "off",
                "other": "off"
        }
      }
    }
  }
}
```

## contributes.customEditors

The `customEditors` contribution point is how your extension tells VS Code about the custom editors that it provides. For example, VS Code needs to know what types of files your custom editor works with as well as how to identify your custom editor in any UI.

Here's a basic `customEditor` contribution for the [custom editor extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/custom-editor-sample):

```json
"contributes": {
  "customEditors": [
    {
      "viewType": "catEdit.catScratch",
      "displayName": "Cat Scratch",
      "selector": [
        {
          "filenamePattern": "*.cscratch"
        }
      ],
      "priority": "default"
    }
  ]
}
```

`customEditors` is an array, so your extension can contribute multiple custom editors.

- `viewType` - Unique identifier for your custom editor.

    This is how VS Code ties a custom editor contribution in the `package.json` to your custom editor implementation in code. This must be unique across all extensions, so instead of a generic `viewType` such as `"preview"` make sure to use one that is unique to your extension, for example `"viewType": "myAmazingExtension.svgPreview"`.

- `displayName` - Name that identifies the custom editor in VS Code's UI.

    The display name is shown to the user in VS Code UI such as the **View: Reopen with** dropdown.

- `selector` - Specifies which files a custom editor is active for.

    The `selector` is an array of one or more [glob patterns](https://code.visualstudio.com/docs/editor/glob-patterns). These glob patterns are matched against file names to determine if the custom editor can be used for them. A `filenamePattern` such as `*.png` will enable the custom editor for all PNG files.

    You can also create more specific patterns that match on file or directory names, for example `**/translations/*.json`.

- `priority` - (optional) Specifies when the custom editor is used.

    `priority` controls when a custom editor is used when a resource is open. Possible values are:

  - `"default"` - Try to use the custom editor for every file that matches the custom editor's `selector`. If there are multiple custom editors for a given file, the user will have to select which custom editor they want to use.
  - `"option"` - Do not use the custom editor by default but allow users to switch to it or configure it as their default.

You can learn more in the [Custom Editors](extension-guides.md#custom-editor-api) extension guide.

## contributes.debuggers

Contribute a debugger to VS Code. A debugger contribution has the following properties:

- `type` is a unique ID that is used to identify this debugger in a launch configuration.
- `label` is the user visible name of this debugger in the UI.
- `program` the path to the debug adapter that implements the VS Code debug protocol against the real debugger or runtime.
- `runtime` if the path to the debug adapter is not an executable but needs a runtime.
- `configurationAttributes` is the schema for launch configuration arguments specific to this debugger. Please note that the JSON schema constructs `$ref` and `definition` are not supported.
- `initialConfigurations` lists launch configurations that are used to populate an initial launch.json.
- `configurationSnippets` lists launch configurations that are available through IntelliSense when editing a launch.json.
- `variables` introduces substitution variables and binds them to commands implemented by the debugger extension.
- `languages` those languages for which the debug extension could be considered the "default debugger".

### debugger example

```json
{
  "contributes": {
    "debuggers": [
      {
        "type": "node",
        "label": "Node Debug",

        "program": "./out/node/nodeDebug.js",
        "runtime": "node",

        "languages": ["javascript", "typescript", "javascriptreact", "typescriptreact"],

        "configurationAttributes": {
          "launch": {
            "required": ["program"],
            "properties": {
              "program": {
                "type": "string",
                "description": "The program to debug."
              }
            }
          }
        },

        "initialConfigurations": [
          {
            "type": "node",
            "request": "launch",
            "name": "Launch Program",
            "program": "${workspaceFolder}/app.js"
          }
        ],

        "configurationSnippets": [
          {
            "label": "Node.js: Attach Configuration",
            "description": "A new configuration for attaching to a running node program.",
            "body": {
              "type": "node",
              "request": "attach",
              "name": "${2:Attach to Port}",
              "port": 9229
            }
          }
        ],

        "variables": {
          "PickProcess": "extension.node-debug.pickNodeProcess"
        }
      }
    ]
  }
}
```

For a full walkthrough on how to integrate a `debugger`, go to [Debugger Extension](extension-guides.md#debugger-extension).

## contributes.grammars

Contribute a TextMate grammar to a language. You must provide the `language` this grammar applies to, the TextMate `scopeName` for the grammar and the file path.

> **Note:** The file containing the grammar can be in JSON (filenames ending in .json) or in XML plist format (all other files).

### grammar example

```json
{
  "contributes": {
    "grammars": [
      {
        "language": "markdown",
        "scopeName": "text.html.markdown",
        "path": "./syntaxes/markdown.tmLanguage.json",
        "embeddedLanguages": {
          "meta.embedded.block.frontmatter": "yaml"
        }
      }
    ]
  }
}
```

See the [Syntax Highlight Guide](language-extensions.md#syntax-highlight-guide) to learn more about how to register TextMate grammars associated with a language to receive syntax highlighting.

## contributes.icons

Contribute a new icon by ID, along with a default icon. The icon ID can then be used by the extension (or any other extensions that depend on the extension) anywhere a `ThemeIcon` can be used `new ThemeIcon("iconId")`, in [Markdown strings](#icons-in-labels) (`$(iconId)`), and as icons in certain contribution points.

```json
{
  "contributes": {
    "icons": {
      "distro-ubuntu": {
        "description": "Ubuntu icon",
        "default": {
          "fontPath": "./distroicons.woff",
          "fontCharacter": "\\E001"
        }
      },
      "distro-fedora": {
        "description": "Ubuntu icon",
        "default": {
          "fontPath": "./distroicons.woff",
          "fontCharacter": "\\E002"
        }
      }
    }
  }
}
```

## contributes.iconThemes

Contribute a file icon theme to VS Code. File icons are shown next to file names, indicating the file type.

You must specify an id (used in the settings), a label and the path to the file icon definition file.

### file icon theme example

```json
{
  "contributes": {
    "iconThemes": [
      {
        "id": "my-cool-file-icons",
        "label": "Cool File Icons",
        "path": "./fileicons/cool-file-icon-theme.json"
      }
    ]
  }
}
```

See the [File Icon Theme Guide](extension-guides.md#file-icon-theme) on how to create a File Icon Theme.

## contributes.jsonValidation

Contribute a validation schema for a specific type of `json` file. The `url` value can be either a local path to a schema file included in the extension or a remote server URL such as a [json schema store](https://www.schemastore.org/).

```json
{
  "contributes": {
    "jsonValidation": [
      {
        "fileMatch": ".jshintrc",
        "url": "https://json.schemastore.org/jshintrc"
      }
    ]
  }
}
```

## contributes.keybindings

Contribute a key binding rule defining what command should be invoked when the user presses a key combination. See the [Key Bindings](https://code.visualstudio.com/docs/configure/keybindings) topic where key bindings are explained in detail.

Contributing a key binding will cause the Default Keyboard Shortcuts to display your rule, and every UI representation of the command will now show the key binding you have added. And, of course, when the user presses the key combination the command will be invoked.

> **Note:** Because VS Code runs on Windows, macOS and Linux, where modifiers differ, you can use "key" to set the default key combination and overwrite it with a specific platform.

> **Note:** When a command is invoked (from a key binding or from the Command Palette), VS Code will emit an activationEvent `onCommand:${command}`.

### keybinding example

Defining that `Ctrl+F1` under Windows and Linux and `Cmd+F1` under macOS trigger the `"extension.sayHello"` command:

```json
{
  "contributes": {
    "keybindings": [
      {
        "command": "extension.sayHello",
        "key": "ctrl+f1",
        "mac": "cmd+f1",
        "when": "editorTextFocus"
      }
    ]
  }
}
```

## contributes.languages

Contribute definition of a programming language. This will introduce a new language or enrich the knowledge VS Code has about a language.

The main effects of `contributes.languages` are:

- Define a `languageId` that can be reused in other parts of VS Code API, such as `vscode.TextDocument.languageId` and the `onLanguage` Activation Events.
  - You can contribute a human-readable label using the `aliases` field. The first item in the list will be used as the human-readable label.
- Associate file name extensions (`extensions`), file names (`filenames`), file name [glob patterns](https://code.visualstudio.com/docs/editor/glob-patterns) (`filenamePatterns`), files that begin with a specific line (such as hashbang) (`firstLine`), and `mimetypes` to that `languageId`.
- Contribute a set of [Declarative Language Features](language-extensions.md#declarative-language-features) for the contributed language. Learn more about the configurable editing features in the [Language Configuration Guide](language-extensions.md#language-configuration-guide).
- Contribute an icon which can be used in file icon themes if the active theme does not contain an icon for the language. Learn more in [Language default icons](extension-guides.md#language-default-icons).

### language example

```json
{
  "contributes": {
    "languages": [
      {
        "id": "python",
        "extensions": [".py"],
        "aliases": ["Python", "py"],
        "filenames": [],
        "firstLine": "^#!/.*\\bpython[0-9.-]*\\b",
        "configuration": "./language-configuration.json",
        "icon": {
          "light": "./icons/python-light.png",
          "dark": "./icons/python-dark.png"
        }
      }
    ]
  }
}
```

## contributes.languageModelChatProviders

Contributes a language model chat provider to VS Code, enabling extensions to supply custom language models that users can select in the model picker. Each provider manages its own set of models and handles chat requests on their behalf.

Register one entry per provider, giving it a unique `vendor` ID. Then use `vscode.lm.registerLanguageModelChatProvider` in your extension activation to wire up the implementation.

```json
{
  "contributes": {
    "languageModelChatProviders": [
      {
        "vendor": "my-provider",
        "displayName": "My Provider"
      }
    ]
  }
}
```

To let users configure the provider (for example, to enter API keys), add a `configuration` schema. Mark sensitive fields with `"secret": true` so they are stored securely:

### languageModelChatProviders properties

| Property | Type | Required | Description |
| -------- | ---- | -------- | ----------- |
| `vendor` | `string` | Yes | Unique identifier for the provider, used as the first argument to `vscode.lm.registerLanguageModelChatProvider`. |
| `displayName` | `string` | Yes | Human-readable name shown in the model picker UI. |
| `configuration` | `object` | No | A JSON schema describing configuration options for the provider (for example, API keys). Properties can be marked `"secret": true` to store them securely. This is the recommended way to let users configure a provider. |
| `managementCommand` | `string` | No | _Deprecated. Use `configuration` instead._ Command ID that opens a UI for managing this provider. Must be declared in `contributes.commands`. |
| `when` | `string` | No | A [when clause](#when-clause-contexts) that controls whether this provider appears in the Manage Models list. |

See the [Language Model Chat Provider API guide](extension-guides-ai.md#language-model-chat-provider-api) for full implementation details.

## contributes.languageModelTools

Contributes [language model tools](extension-guides-ai.md#language-model-tool-api) that the language model can invoke automatically as part of an agentic coding workflow. Tools extend agent mode with domain-specific capabilities such as querying databases, calling external APIs, or interacting with the editor.

Define each tool in the `contributes.languageModelTools` section, then register the implementation with `vscode.lm.registerTool` in your extension activation.

```json
{
  "contributes": {
    "languageModelTools": [
      {
        "name": "my-extension_queryDatabase",
        "displayName": "Query Database",
        "modelDescription": "Executes a read-only SQL query against the project database and returns the results as JSON. Use this tool when the user asks about data stored in the database.",
        "canBeReferencedInPrompt": true,
        "toolReferenceName": "queryDatabase",
        "icon": "$(database)",
        "inputSchema": {
          "type": "object",
          "properties": {
            "query": {
              "type": "string",
              "description": "The SQL SELECT statement to execute."
            }
          },
          "required": ["query"]
        }
      }
    ]
  }
}
```

### languageModelTools properties

| Property | Type | Required | Description |
| -------- | ---- | -------- | ----------- |
| `name` | `string` | Yes | Unique name of the tool used in the extension implementation. Use the `{verb}_{noun}` format and prefix with your extension name to avoid collisions. |
| `displayName` | `string` | Yes | User-friendly name displayed in the UI. |
| `modelDescription` | `string` | Yes | Description used by the language model to decide when and how to invoke the tool. Be precise: explain what the tool does, what it returns, and when it should or should not be used. |
| `userDescription` | `string` | No | User-facing description displayed in the UI alongside the tool name. |
| `canBeReferencedInPrompt` | `boolean` | No | Set to `true` to allow the tool to be used by agents or referenced via `#` in a chat prompt. When `true`, users can enable or disable the tool in the Chat view. |
| `toolReferenceName` | `string` | No | The name users type after `#` to reference this tool in a chat prompt (for example, `#queryDatabase`). Required when `canBeReferencedInPrompt` is `true`. |
| `icon` | `string` | No | Icon shown in the UI, using the [icon ID](#product-icon-reference) format (for example, `$(database)`). |
| `inputSchema` | `object` | No | JSON Schema that describes the tool's input parameters. The schema must describe an `object` with typed properties. |
| `when` | `string` | No | A [when clause](#when-clause-contexts) that controls when the tool is available. For example, restrict a debugging tool with `"debugState == 'running'"`. |
| `tags` | `string[]` | No | Tags used to categorize or group the tool. |

See the [Language Model Tool API guide](extension-guides-ai.md#language-model-tool-api) for implementation details, including how to handle confirmations, stream results, and define typed input parameters.

## contributes.localizations

Contribute display language translations for VS Code or other extensions (commonly used in Language Pack extensions).

Here is an example `localizations` contribution:

```json
{
  "contributes": {
    "localizations": [
      {
        "languageId": "es",
        "languageName": "Spanish",
        "localizedLanguageName": "Español",
        "translations": [
          {
            "id": "vscode",
            "path": "./translations/main.i18n.json"
          }
        ]
      }
    ]
  }
}
```

Each entry in the `localizations` array supports the following properties:

- `languageId` - (required) Identifier of the language into which the display strings are translated (for example, `"es"` or `"zh-cn"`).
- `languageName` - Name of the language in English.
- `localizedLanguageName` - Name of the language in the contributed language.
- `translations` - (required) Array of translation entries associated with the language. Each item requires:
  - `id` - Identifier of VS Code or the extension that the translation targets. Use `"vscode"` for VS Code itself, or `publisherId.extensionName` for an extension.
  - `path` - Relative path to the JSON file containing the translations for the language.

## contributes.mcpServerDefinitionProviders

Contribute Model Context Protocol (MCP) server definition providers. Define each provider collection in `contributes.mcpServerDefinitionProviders`, then register its implementation with `vscode.lm.registerMcpServerDefinitionProvider` in your extension activation.

Here is an example `mcpServerDefinitionProviders` contribution:

```json
{
  "contributes": {
    "mcpServerDefinitionProviders": [
      {
        "id": "exampleProvider",
        "label": "Example MCP Server Provider"
      }
    ]
  }
}
```

Each entry in the `mcpServerDefinitionProviders` array supports the following properties:

- `id` - (required) Unique identifier for the MCP server collection, matching the ID passed to `vscode.lm.registerMcpServerDefinitionProvider`.
- `label` - (required) Human-readable display name for the collection.
- `when` - (optional) A [when clause](#when-clause-contexts) controlling when the collection is enabled.

See the [MCP extension guide](extension-guides-ai.md#register-an-mcp-server-in-your-extension) for implementation details.

## contributes.menus

Contribute a menu item for a command to the editor or Explorer. The menu item definition contains the command that should be invoked when selected and the condition under which the item should show. The latter is defined with the `when` clause, which uses the key bindings [when clause contexts](#when-clause-contexts).

A `command` property indicates which command to run when selecting a menu item. A `submenu` property indicates which submenu to render in this location.

When declaring a `command` menu item, an alternative command can also be defined using the `alt`-property. It will be shown and invoked when pressing `Alt` while opening a menu. On Windows and Linux `Shift` also does this, which is useful in situations where `Alt` would trigger the window menu bar.

Last, a `group` property defines sorting and grouping of menu items. The `navigation` group is special as it will always be sorted to the top/beginning of a menu.

> **Note** that `when` clauses apply to menus and `enablement` clauses to commands. The `enablement` applies to all menus and even keybindings while the `when` only applies to a single menu.

Currently extension writers can contribute to:

- `commandPalette` - global Command Palette
- `comments/comment/title` - Comments title menu bar
- `comments/comment/context` - Comments context menu
- `comments/commentThread/title` - Comments thread title menu bar
- `comments/commentThread/context`- Comments thread context menu
- `debug/callstack/context` - Debug Call Stack view context menu
- `debug/callstack/context` group `inline` - Debug Call Stack view inline actions
- `debug/toolBar` - Debug view toolbar
- `debug/variables/context` - Debug Variables view context menu
- `editor/context` - editor context menu
- `editor/context/copy` - **Copy as** submenu in the editor context menu
- `editor/lineNumber/context` - editor line number context menu
- `editor/title` - editor title menu bar
- `editor/title/context` - editor title context menu
- `editor/title/run` - Run submenu on the editor title menu bar
- `explorer/context` - Explorer view context menu
- `extension/context` - Extensions view context menu
- `file/newFile`  - New File item in the File menu and Welcome page
- `interactive/toolbar` - Interactive Window toolbar
- `interactive/cell/title` - Interactive Window cell title menu bar
- `notebook/toolbar` - notebook toolbar
- `notebook/cell/title` - notebook cell title menu bar
- `notebook/cell/execute` - notebook cell execution menu
- `scm/title` - [SCM title menu](extension-guides.md#menus)
- `scm/resourceGroup/context` - [SCM resource groups](extension-guides.md#menus) menus
- `scm/resourceFolder/context` - [SCM resource folders](extension-guides.md#menus) menus
- `scm/resourceState/context` - [SCM resources](extension-guides.md#menus) menus
- `scm/change/title` - [SCM change title](extension-guides.md#menus) menus
- `scm/repository` - [SCM repository menu](extension-guides.md#menus)
- `scm/sourceControl`- [SCM source control menu](extension-guides.md#menus)
- `terminal/context` - terminal context menu
- `terminal/title/context` - terminal title context menu
- `testing/item/context` - Test Explorer item context menu
- `testing/item/gutter` - menu for a gutter decoration for a test item
- `timeline/title` - [Timeline view title menu](extension-guides.md#add-timeline-actions)
- `timeline/item/context` - [Timeline view item context menu](extension-guides.md#add-timeline-actions)
- `touchBar` - macOS Touch Bar
- `view/title` - [View title menu](#contributesviews)
- `view/item/context` - [View item context menu](#contributesviews)
- `webview/context` - any [webview](extension-guides.md#webview-api) context menu
- Any [contributed submenu](#contributessubmenus)

In addition to a title, a contributed command can specify the icon which VS Code will show when the invoking menu item is represented as a button, for example on a title menu bar.

### Menu command arguments

When you invoke an extension command from a menu, VS Code passes context from that menu to the handler registered with `vscode.commands.registerCommand`. The arguments depend on the menu location:

| Menu location | Arguments passed to the handler, in order |
| --- | --- |
| `editor/context` | The `Uri` of the document in which you opened the context menu. |
| `editor/context/copy` | The `Uri` of the document in which you opened the context menu. |
| `explorer/context` | The `Uri` of the file or folder on which you opened the context menu, followed by an array of selected resource URIs. If the target is part of a multiple selection, the array contains that selection. Otherwise, it contains only the target resource. |
| `editor/title` | The editor's resource `Uri`, followed by an editor context object containing `groupId`. |
| `editor/title/context` | The target editor's resource `Uri`, followed by an editor context object containing `groupId` and `editorIndex`. |
| `timeline/title` | The `Uri` of the file or folder whose timeline is shown, or `undefined` for the workspace timeline. |
| `timeline/item/context` | The `TimelineItem`, the timeline's resource `Uri` (or `undefined` for the workspace timeline), the provider ID, and the selected items from that provider when the target belongs to a multi-selection. Otherwise, the fourth argument is `undefined`. |

The editor context identifies an editor group and, for a tab context menu, the editor's index in that group. A `groupId` is an internal group identifier, not a `ViewColumn`. Prefer the resource URI when your command operates on a document. For editors without a resource URI, the context object is the first argument.

If you open the Explorer context menu on empty space, the first argument is the workspace folder URI when there is only one workspace folder, or an empty object otherwise. The selected resources array is empty. Check that the argument is a URI before using it as a resource.

Commands contributed to `editor/lineNumber/context` receive an object with `uri` and `lineNumber` properties. The `uri` is the document URI and `lineNumber` is the one-based line number. These menu items can also reference the `editorLineNumber` context key in their `when` clauses, for example by using the `in` or `not in` operators with an array-valued context key managed by the extension.

Other menus supply context specific to their feature. For example, `view/item/context` in an extension's [Tree View](extension-guides.md#view-actions) passes the tree element supplied by its `TreeDataProvider`. If the target belongs to a multiple selection, a second argument contains the selected elements. Otherwise, the second argument is `undefined`. For Source Control menu arguments, see [Source Control menus](extension-guides.md#menus).

Timeline item commands receive the provider extension's original items when handled by that extension. Other extensions receive read-only copies without the `command` property. See [Timeline actions](extension-guides.md#add-timeline-actions) for examples and selection context keys.

These menu arguments are not automatically supplied when you invoke the same command from the Command Palette or a keyboard shortcut. See [Command handler arguments](extension-guides.md#command-handler-arguments) for the other invocation methods and an example that handles a missing resource.

### menu example

Here's a command menu item:

```json
{
  "contributes": {
    "menus": {
      "editor/title": [
        {
          "when": "resourceLangId == markdown",
          "command": "markdown.showPreview",
          "alt": "markdown.showPreviewToSide",
          "group": "navigation"
        }
      ]
    }
  }
}
```

The `resourceLangId == markdown` condition matches the language of the editor's resource, so this menu item applies to Markdown source files. It does not identify a Markdown preview webview. To add an action to a webview panel's title, use `activeWebviewPanelId`; see [Editor title actions in the Webview guide](extension-guides.md#editor-title-actions).

Similarly, here's a command menu item added to a particular view. The example below contributes to an arbitrary view like the terminal:

```json
{
  "contributes": {
    "menus": {
      "view/title": [
        {
          "command": "terminalApi.sendText",
          "when": "view == terminal",
          "group": "navigation"
        }
      ]
    }
  }
}
```

Here's a submenu menu item:

```json
{
  "contributes": {
    "menus": {
      "scm/title": [
        {
          "submenu": "git.commit",
          "group": "2_main@1",
          "when": "scmProvider == git"
        }
      ]
    }
  }
}
```

### Context specific visibility of Command Palette menu items

When registering commands in `package.json`, they will automatically be shown in the **Command Palette** (`workbench.action.showCommands`). To allow more control over command visibility, there is the `commandPalette` menu item. It allows you to define a `when` condition to control if a command should be visible in the **Command Palette** or not.

The snippet below makes the 'Hello World' command only visible in the **Command Palette** when something is selected in the editor:

```json
{
  "commands": [
    {
      "command": "extension.sayHello",
      "title": "Hello World"
    }
  ],
  "menus": {
    "commandPalette": [
      {
        "command": "extension.sayHello",
        "when": "editorHasSelection"
      }
    ]
  }
}
```

### Sorting of groups

Menu items can be sorted into groups. They are sorted in lexicographical order with the following defaults/rules.
You can add menu items to these groups or add new groups of menu items in between, below, or above.

The **editor context menu** has these default groups:

- `navigation` - The `navigation` group comes first in all cases.
- `1_modification` - This group comes next and contains commands that modify your code.
- `9_cutcopypaste` - The second last default group with the basic editing commands.
- `z_commands` - The last default group with an entry to open the Command Palette.

The **explorer context menu** has these default groups:

- `navigation` - Commands related to navigation across VS Code. This group comes first in all cases.
- `2_workspace` - Commands related to workspace manipulation.
- `3_compare` - Commands related to comparing files in the diff editor.
- `4_search` - Commands related to searching in the search view.
- `5_cutcopypaste` - Commands related to cutting, copying, and pasting of files.
- `6_copypath` - Commands related to copying file paths.
- `7_modification` - Commands related to the modification of file.

The **editor tab context menu** has these default groups:

- `1_close` - Commands related to closing editors.
- `3_preview` - Commands related to pinning editors.

The **editor title menu** has these default groups:

- `navigation` - Commands related to navigating.
- `1_run` - Commands related to running and debugging the editor.
- `1_diff` - Commands related to working with diff editors.
- `3_open` - Commands related to opening editors.
- `5_close` - Commands related to closing editors.

`navigation` and `1_run` are shown in the primary editor title area. The other groups are shown in the secondary area - under the `...` menu.

The **terminal tab context menu** has these default groups:

- `1_create` - Commands related to creating terminals.
- `3_run` - Commands related to running/executing something in the terminal.
- `5_manage` - Commands related to managing a terminal.
- `7_configure` - Commands related to terminal configuration.

The **terminal context menu** has these default groups:

- `1_create` - Commands related to creating terminals.
- `3_edit` - Commands related to manipulating text, the selection or the clipboard.
- `5_clear` - Commands related to clearing the terminal.
- `7_kill` - Commands related to closing/killing the terminal.
- `9_config` - Commands related to terminal configuration.

The **Timeline view item context menu** has these default groups:

- `inline` - Important or frequently used timeline item commands. Rendered as a toolbar.
- `1_actions` - Commands related to working with timeline items.
- `5_copy` - Commands related to copying timeline item information.

The **Extensions view context menu** has these default groups:

- `1_copy` - Commands related to copying extension information.
- `2_configure` - Commands related to configuring an extension.

### Sorting inside groups

The order inside a group depends on the title or an order-attribute. The group-local order of a menu item is specified by appending `@<number>` to the group identifier as shown below:

```json
{
  "editor/title": [
    {
      "when": "editorHasSelection",
      "command": "extension.Command",
      "group": "myGroup@1"
    }
  ]
}
```

## contributes.notebookRenderer

Contribute an output renderer for notebooks. Notebook renderers are responsible for taking cell output data with specific MIME types and displaying rich visual representations in notebook cells (ranging from plain text and images to interactive web components).

Here is a basic `notebookRenderer` contribution:

```json
{
  "contributes": {
    "notebookRenderer": [
      {
        "id": "my-notebook-renderer",
        "displayName": "My Custom Output Renderer",
        "entrypoint": "./out/renderer.js",
        "mimeTypes": [
          "application/vnd.my-custom-format+json",
          "text/x-custom-data"
        ]
      }
    ]
  }
}
```

`notebookRenderer` is an array, so your extension can contribute multiple output renderers.

- `id` - Unique identifier for the notebook renderer.
- `displayName` - Human-readable name of the renderer, displayed in VS Code's UI (such as output format pickers).
- `entrypoint` - Path to the script loaded in the webview to render output. Can be:
  - A string path relative to the extension root (for example, `"./out/renderer.js"`).
  - An object specifying `path` and `extends` to augment an existing renderer (for example, `{"extends": "vscode.markdown-it-renderer", "path": "./out/customMarkdown.js"}`).
- `mimeTypes` - Array of MIME types that the renderer handles. Output with matching MIME types will be routed to this renderer.
- `requiresMessaging` - (optional) Defines if communication with the extension host via `createRendererMessaging` is required. Possible values are `"always"`, `"optional"`, and `"never"` (default).

You can learn more in the [Notebooks](extension-guides.md#notebook-renderer) extension guide.

## contributes.notebooks

The `notebooks` contribution point is how your extension tells VS Code about the notebook document providers it supports. VS Code uses this to determine which notebook type to associate with matching files and how to identify your notebook in the UI.

Here is a basic `notebooks` contribution:

```json
{
  "contributes": {
    "notebooks": [
      {
        "type": "my-custom-notebook",
        "displayName": "My Custom Notebook",
        "selector": [
          {
            "filenamePattern": "*.customnb"
          }
        ]
      }
    ]
  }
}
```

`notebooks` is an array, so your extension can contribute multiple notebook types.

- `type` - Unique identifier for the notebook type. This is used in code when registering your notebook serializer with `vscode.workspace.registerNotebookSerializer` and controllers with `vscode.notebooks.createNotebookController`.
- `displayName` - Human-readable name of the notebook type displayed in VS Code's UI.
- `selector` - Specifies which files the notebook is enabled for. An array of objects containing:
  - `filenamePattern` - A glob pattern matching file names or extensions (for example, `"*.customnb"` or `"**/notebooks/*.json"`).
  - `excludeFileNamePattern` - (optional) A glob pattern specifying files to exclude from matching this notebook type.
- `priority` - (optional, deprecated) Controls if the notebook editor is enabled automatically when opening a matching file. Possible values are `"default"` (attempt to use by default) and `"option"` (not default, but selectable by the user). Can be overridden by the user with the `workbench.editorAssociations` setting.

You can learn more in the [Notebooks](extension-guides.md#notebook-api) extension guide.

## contributes.problemMatchers

Contribute problem matcher patterns. These contributions work in both the output panel runner and in the terminal runner. Below is an example to contribute a problem matcher for the gcc compiler in an extension:

```json
{
  "contributes": {
    "problemMatchers": [
      {
        "name": "gcc",
        "owner": "cpp",
        "fileLocation": ["relative", "${workspaceFolder}"],
        "pattern": {
          "regexp": "^(.*):(\\d+):(\\d+):\\s+(warning|error):\\s+(.*)$",
          "file": 1,
          "line": 2,
          "column": 3,
          "severity": 4,
          "message": 5
        }
      }
    ]
  }
}
```

This problem matcher can now be used in a `tasks.json` file via a name reference `$gcc`. An example looks like this:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "build",
      "command": "gcc",
      "args": ["-Wall", "helloWorld.c", "-o", "helloWorld"],
      "problemMatcher": "$gcc"
    }
  ]
}
```

Also see: [Defining a Problem Matcher](https://code.visualstudio.com/docs/debugtest/tasks#_defining-a-problem-matcher)

## contributes.problemPatterns

Contributes named problem patterns that can be used in problem matchers (see above).

## contributes.productIconThemes

Contribute a product icon theme to VS Code. Product icons are all icons used in VS Code except file icons and icons contributed from extensions.

You must specify an id (used in the settings), a label and the path to the icon definition file.

### product icon theme example

```json
{
  "contributes": {
    "productIconThemes": [
      {
        "id": "elegant",
        "label": "Elegant Icon Theme",
        "path": "./producticons/elegant-product-icon-theme.json"
      }
    ]
  }
}
```

See the [Product Icon Theme Guide](extension-guides.md#product-icon-theme) on how to create a Product Icon Theme.

## contributes.resourceLabelFormatters

Contributes resource label formatters that specify how to display URIs everywhere in the workbench. For example here's how an extension could contribute a formatter for URIs with scheme `remotehub`:

```json
{
  "contributes": {
    "resourceLabelFormatters": [
      {
        "scheme": "remotehub",
        "formatting": {
          "label": "${path}",
          "separator": "/",
          "workspaceSuffix": "GitHub"
        }
      }
    ]
  }
}
```

This means that all URIs that have a scheme `remotehub` will get rendered by showing only the `path` segment of the URI and the separator will be `/`. Workspaces which have the `remotehub` URI will have the GitHub suffix in their label.

## contributes.semanticTokenModifiers

Contributes new semantic token modifiers that can be highlighted via theme rules.

```json
{
  "contributes": {
    "semanticTokenModifiers": [
      {
        "id": "native",
        "description": "Annotates a symbol that is implemented natively"
      }
    ]
  }
}
```

See the [Semantic Highlighting Guide](language-extensions.md#semantic-highlight-guide) to read more about semantic highlighting.

## contributes.semanticTokenScopes

Contributes mapping between semantic token types & modifiers and scopes either as a fallback or to support language-specific themes.

```json
{
  "contributes": {
    "semanticTokenScopes": [
      {
        "language": "typescript",
        "scopes": {
          "property.readonly": ["variable.other.constant.property.ts"]
        }
      }
    ]
  }
}
```

See the [Semantic Highlighting Guide](language-extensions.md#semantic-highlight-guide) to read more about semantic highlighting.

## contributes.semanticTokenTypes

Contributes new semantic token types that can be highlighted via theme rules.

```json
{
  "contributes": {
    "semanticTokenTypes": [
      {
        "id": "templateType",
        "superType": "type",
        "description": "A template type."
      }
    ]
  }
}
```

See the [Semantic Highlighting Guide](language-extensions.md#semantic-highlight-guide) to read more about semantic highlighting.

## contributes.snippets

Contribute snippets for a specific language. The `language` attribute is the [language identifier](https://code.visualstudio.com/docs/languages/identifiers) and the `path` is the relative path to the snippet file, which defines snippets in the [VS Code snippet format](https://code.visualstudio.com/docs/editing/userdefinedsnippets#_snippet-syntax).

The example below shows adding snippets for the Go language.

```json
{
  "contributes": {
    "snippets": [
      {
        "language": "go",
        "path": "./snippets/go.json"
      }
    ]
  }
}
```

## contributes.submenus

Contribute a submenu as a placeholder onto which menu items can be contributed. A submenu requires a `label` to be shown in the parent menu.

In addition to a title, commands can also define icons that VS Code will show in the editor title menu bar.

### submenu example

```json
{
  "contributes": {
    "submenus": [
      {
        "id": "git.commit",
        "label": "Commit"
      }
    ]
  }
}
```

## contributes.taskDefinitions

Contributes and defines an object literal structure for uniquely identifying a contributed task in the system. A task definition has at minimum a `type` property but it usually defines additional properties. For example a task definition for a task representing a script in a package.json file looks like this:

```json
{
  "taskDefinitions": [
    {
      "type": "npm",
      "required": ["script"],
      "properties": {
        "script": {
          "type": "string",
          "description": "The script to execute"
        },
        "path": {
          "type": "string",
          "description": "The path to the package.json file. If omitted the package.json in the root of the workspace folder is used."
        }
      }
    }
  ]
}
```

The task definition is defined using JSON schema syntax for the `required` and `properties` property. The `type` property defines the task type. If the above example:

- `"type": "npm"` associates the task definition with the npm tasks
- `"required": [ "script" ]` defines that `script` attributes as mandatory. The `path` property is optional.
- `"properties" : { ... }` defines the additional properties and their types.

When the extension actually creates a Task, it needs to pass a `TaskDefinition` that conforms to the task definition contributed in the package.json file. For the `npm` example a task creation for the test script inside a package.json file looks like this:

```ts
let task = new vscode.Task({ type: 'npm', script: 'test' }, ....);
```

## contributes.terminal

Contribute a terminal profile to VS Code, allowing extensions to handle the creation of the profiles. When defined, the profile should appear when creating the terminal profile

```json
{
  "activationEvents": [
    "onTerminalProfile:my-ext.terminal-profile"
  ],
  "contributes": {
    "terminal": {
      "profiles": [
        {
          "title": "Profile from extension",
          "id": "my-ext.terminal-profile"
        }
      ]
    },
  }
}
```

When defined, the profile will show up in the terminal profile selector. When activated, handle the creation of the profile by returning terminal options:

```ts
vscode.window.registerTerminalProfileProvider('my-ext.terminal-profile', {
  provideTerminalProfile(token: vscode.CancellationToken): vscode.ProviderResult<vscode.TerminalOptions | vscode.ExtensionTerminalOptions> {
    return { name: 'Profile from extension', shellPath: 'bash' };
  }
});
```

## contributes.themes

Contribute a color theme to VS Code, defining workbench colors and styles for syntax tokens in the editor.

You must specify a label, whether the theme is a dark theme or a light theme (such that the rest of VS Code changes to match your theme) and the path to the file (JSON format).

### theme example

```json
{
  "contributes": {
    "themes": [
      {
        "label": "Monokai",
        "uiTheme": "vs-dark",
        "path": "./themes/monokai-color-theme.json"
      }
    ]
  }
}
```

See the [Color Theme Guide](extension-guides.md#color-theme) on how to create a Color Theme.

## contributes.typescriptServerPlugins

Contributes [TypeScript server plugins](https://github.com/microsoft/TypeScript/wiki/Writing-a-Language-Service-Plugin) that augment VS Code's JavaScript and TypeScript support:

```json
{
  "contributes": {
    "typescriptServerPlugins": [
      {
        "name": "typescript-styled-plugin"
      }
    ]
  }
}
```

The above example extension contributes the [`typescript-styled-plugin`](https://github.com/microsoft/typescript-styled-plugin) which adds styled-component IntelliSense for JavaScript and TypeScript. This plugin will be loaded from the extension and must be installed as a normal NPM `dependency` in the extension:

```json
{
  "dependencies": {
    "typescript-styled-plugin": "*"
  }
}
```

TypeScript server plugins are loaded for all JavaScript and TypeScript files when the user is using VS Code's version of TypeScript. They are not activated if the user is using a workspace version of TypeScript, unless the plugin explicitly sets `"enableForWorkspaceTypeScriptVersions": true`.

```json
{
  "contributes": {
    "typescriptServerPlugins": [
      {
        "name": "typescript-styled-plugin",
        "enableForWorkspaceTypeScriptVersions": true
      }
    ]
  }
}
```

### Plugin configuration

Extensions can send configuration data to contributed TypeScript plugins through an API provided by VS Code's built-in TypeScript extension:

```ts
// In your VS Code extension

export async function activate(context: vscode.ExtensionContext) {
  // Get the TS extension
  const tsExtension = vscode.extensions.getExtension('vscode.typescript-language-features');
  if (!tsExtension) {
    return;
  }

  await tsExtension.activate();

  // Get the API from the TS extension
  if (!tsExtension.exports || !tsExtension.exports.getAPI) {
    return;
  }

  const api = tsExtension.exports.getAPI(0);
  if (!api) {
    return;
  }

  // Configure the 'my-typescript-plugin-id' plugin
  api.configurePlugin('my-typescript-plugin-id', {
    someValue: process.env['SOME_VALUE']
  });
}
```

The TypeScript server plugin receives the configuration data through an `onConfigurationChanged` method:

```ts
// In your TypeScript plugin

import * as ts_module from 'typescript/lib/tsserverlibrary';

export = function init({ typescript }: { typescript: typeof ts_module }) {
  return {
    create(info: ts.server.PluginCreateInfo) {
      // Create new language service
    },
    onConfigurationChanged(config: any) {
      // Receive configuration changes sent from VS Code
    }
  };
};
```

This API allows VS Code extensions to synchronize VS Code settings with a TypeScript server plugin, or dynamically change the behavior of a plugin. Take a look at the [TypeScript TSLint plugin](https://github.com/microsoft/vscode-typescript-tslint-plugin/blob/main/src/index.ts) and [lit-html](https://github.com/mjbvz/vscode-lit-html/blob/master/src/index.ts) extensions to see how this API is used in practice.

## contributes.views

Contribute a view to VS Code. You must specify an identifier and name for the view. You can contribute to following view containers:

- `explorer`: Explorer view container in the Activity Bar
- `scm`: Source Control Management (SCM) view container in the Activity Bar
- `debug`: Run and Debug view container in the Activity Bar
- `test`: Test view container in the Activity Bar
- [Custom view containers](#contributesviewscontainers) contributed by Extensions.

When the user opens the view, VS Code will then emit an activationEvent `onView:${viewId}` (`onView:nodeDependencies` for the example below). You can also control the visibility of the view by providing the `when` context value. The `icon` specified will be used when the title cannot be shown (e.g. when the view is dragged to the Activity Bar). The `contextualTitle` is used when the view is moved out of its default view container and needs additional context.

```json
{
  "contributes": {
    "views": {
      "explorer": [
        {
          "id": "nodeDependencies",
          "name": "Node Dependencies",
          "when": "workspaceHasPackageJSON",
          "icon": "media/dep.svg",
          "contextualTitle": "Package Explorer"
        }
      ]
    }
  }
}
```

The content of a view can be populated in two ways:

- With a `TreeView` by providing a data provider (`TreeDataProvider`) through `createTreeView` API or register the data provider (`TreeDataProvider`) directly through `registerTreeDataProvider` API to populate data. TreeViews are ideal for showing hierarchical data and lists. Refer to the [tree-view-sample](https://github.com/microsoft/vscode-extension-samples/tree/main/tree-view-sample).
- With a `WebviewView` by registering a provider (`WebviewViewProvider`) with `registerWebviewViewProvider`. Webview views allow rendering arbitrary HTML in the view. See the [webview view sample extension](https://github.com/microsoft/vscode-extension-samples/tree/main/webview-view-sample) for more details.

## contributes.viewsContainers

Contribute a view container into which [Custom views](#contributesviews) can be contributed. You must specify an identifier, title, and an icon for the view container. At present, you can contribute them to the Activity Bar (`activitybar`) and Panel (`panel`). Below example shows how the `Package Explorer` view container is contributed to the Activity Bar and how views are contributed to it.

```json
{
  "contributes": {
    "viewsContainers": {
      "activitybar": [
        {
          "id": "package-explorer",
          "title": "Package Explorer",
          "icon": "resources/package-explorer.svg"
        }
      ]
    },
    "views": {
      "package-explorer": [
        {
          "id": "package-dependencies",
          "name": "Dependencies"
        },
        {
          "id": "package-outline",
          "name": "Outline"
        }
      ]
    }
  }
}
```

### Icon specifications

- `Size:` Icons should be 24x24 and centered.
- `Color:` Icons should use a single color.
- `Format:` It is recommended that icons be in SVG, though any image file type is accepted.
- `States:` All icons inherit the following state styles:

  | State   | Opacity |
  | ------- | ------- |
  | Default | 60%     |
  | Hover   | 100%    |
  | Active  | 100%    |

## contributes.viewsWelcome

Contribute welcome content to [Custom views](#contributesviews). Welcome content only applies to empty tree views. A view is considered empty if the tree has no children and no `TreeView.message`. By convention, any command links that are on a line by themselves are displayed as a button. You can specify the view that the welcome content should apply to with the `view` property. Visibility of the welcome content can be controlled with the `when` context value. The text to be displayed as the welcome content is set with the `contents` property.

```json
{
  "contributes": {
    "viewsWelcome": [
      {
        "view": "scm",
        "contents": "In order to use git features, you can open a folder containing a git repository or clone from a URL.\n[Open Folder](command:vscode.openFolder)\n[Clone Repository](command:git.clone)\nTo learn more about how to use git and source control in VS Code [read our docs](https://aka.ms/vscode-scm).",
        "when": "config.git.enabled && git.state == initialized && workbenchState == empty"
      }
    ]
  }
}
```

Multiple welcome content items can be contributed to one view. When this happens, the content that come from VS Code core comes first, followed by content from built-in extensions, followed by content from all other extensions.

## contributes.walkthroughs

[Sample extension](https://github.com/microsoft/vscode-extension-samples/tree/main/getting-started-sample)

Contribute walkthroughs to appear on the Getting Started page. Walkthroughs are automatically opened on install of your extension and provide a convenient way to introduce users to features of your extension.

Walkthroughs consist of a title, description, id, and a series of steps. Additionally, a `when` condition can be set to hide or show the walkthrough based on context keys. For example, a walkthrough to explain setup on a Linux platform could be given `when: "isLinux"` to only appear on Linux machines.

Each step in a walkthrough has a title, description, id, and media element (either an image or Markdown content), along with an optional set of events that will cause the step to be checked (shown in the example below). Step descriptions are Markdown content, and support `**bold**`, `__underlined__`, and ``` ``code`` ``` rendering, as well as links. Similar to walkthroughs, steps can be given when conditions to hide or show them based on context keys.

SVGs are recommended for images given their ability to scale and their support for VS Code's theme colors. Use the [Visual Studio Code Color Mapper](https://www.figma.com/community/plugin/1218260433851630449) Figma plugin to easily reference theme colors in the SVGs.

```json
{
  "contributes": {
    "walkthroughs": [
      {
        "id": "sample",
        "title": "Sample",
        "description": "A sample walkthrough",
        "steps": [
          {
            "id": "runcommand",
            "title": "Run Command",
            "description": "This step will run a command and check off once it has been run.\n[Run Command](command:getting-started-sample.runCommand)",
            "media": { "image": "media/image.png", "altText": "Empty image" },
            "completionEvents": ["onCommand:getting-started-sample.runCommand"]
          },
          {
            "id": "changesetting",
            "title": "Change Setting",
            "description": "This step will change a setting and check off when the setting has changed\n[Change Setting](command:getting-started-sample.changeSetting)",
            "media": { "markdown": "media/markdown.md" },
            "completionEvents": ["onSettingChanged:getting-started-sample.sampleSetting"]
          }
        ]
      }
    ]
  }
}
```

### Completion events

By default, if no `completionEvents` events are provided, the step will be checked off when any of its buttons are clicked, or if the step has no buttons, when it is opened. If finer control is required, a list of `completionEvents` can be provided.

Available completion events include:

- `onCommand:myCommand.id`: Check off step when a command has been run.
- `onSettingChanged:mySetting.id`: Check off step once the given setting has been modified.
- `onContext:contextKeyExpression`: Check off step when a context key expression evaluates true.
- `extensionInstalled:myExt.id`: Check off step if the given extension is installed.
- `onView:myView.id`: Check off step once a given view becomes visible.
- `onLink:https://...`: Check off step once a given link has been opened via a Walkthrough.

Once a step has been checked off, it will remain checked off until the user explicitly unchecks the step or resets their progress (via the **Getting Started: Reset Progress** command).

# Activation Events

**Activation Events** is a set of JSON declarations that you make in the `activationEvents` field of `package.json` [Extension Manifest](#extension-manifest). Your extension becomes activated when the **Activation Event** happens. Here is a list of all available **Activation Events**:

- [`onAuthenticationRequest`](#onauthenticationrequest)
- [`onChatParticipant`](#onchatparticipant)
- [`onCommand`](#oncommand)
- [`onCustomEditor`](#oncustomeditor)
- [`onDebug`](#ondebug)
  - [`onDebugAdapterProtocolTracker`](#ondebugadapterprotocoltracker)
  - [`onDebugDynamicConfigurations`](#ondebugdynamicconfigurations)
  - [`onDebugInitialConfigurations`](#ondebuginitialconfigurations)
  - [`onDebugResolve`](#ondebugresolve)
- [`onEditSession`](#oneditsession)
- [`onFileSystem`](#onfilesystem)
- [`onIssueReporterOpened`](#onissuereporteropened)
- [`onLanguage`](#onlanguage)
- [`onLanguageModelTool`](#onlanguagemodeltool)
- [`onNotebook`](#onnotebook)
- [`onOpenExternalUri`](#onopenexternaluri)
- [`onRenderer`](#onrenderer)
- [`onSearch`](#onsearch)
- [`onStartupFinished`](#onstartupfinished)
- [`onTaskType`](#ontasktype)
- [`onTerminal`](#onterminal)
    - [`onTerminalProfile`](#onterminalprofile)
    - [`onTerminalShellIntegration`](#onterminalshellintegration)
- [`onUri`](#onuri)
- [`onView`](#onview)
- [`onWalkthrough`](#onwalkthrough)
- [`onWebviewPanel`](#onwebviewpanel)
- [`workspaceContains`](#workspacecontains)
- [`*`](#start-up)

We also provide a reference of all fields in the [`package.json` extension manifest](#extension-manifest).

## onLanguage

This activation event is emitted and interested extensions will be activated whenever a file that resolves to a certain language gets opened.

```json
"activationEvents": [
    "onLanguage:python"
]
```

The `onLanguage` event takes a [language identifier](https://code.visualstudio.com/docs/languages/identifiers) value.

Multiple languages can be declared with separate `onLanguage` entries in the `activationEvents` array.

```json
"activationEvents": [
    "onLanguage:json",
    "onLanguage:markdown",
    "onLanguage:typescript"
]
```

> **Note**: Beginning with VS Code 1.74.0, languages contributed by your extension do not require a corresponding `onLanguage` activation event declaration for your extension to be activated.

Additionally, if your extension needs to be activated before any language is used, you can use the generic `onLanguage` activation event to ensure this:

```json
"activationEvents": [
    "onLanguage"
]
```

> **Note**: It is best practice to activate only when a user needs your extension. If your extension works on a subset of languages, it is better for the user to list that subset than to activate on all languages.

## onCommand

This activation event is emitted and interested extensions will be activated whenever a command is being invoked:

```json
"activationEvents": [
    "onCommand:extension.sayHello"
]
```

> **Note**: Beginning with VS Code 1.74.0, commands contributed by your extension do not require a corresponding `onCommand` activation event declaration for your extension to be activated.

## onDebug

This activation event is emitted and interested extensions will be activated before a debug session is started:

```json
"activationEvents": [
    "onDebug"
]
```

These are four more fine-grained `onDebug` activation events:

### onDebugAdapterProtocolTracker

`onDebugAdapterProtocolTracker` is emitted whenever a debug session with the specific type is about to be launched and a debug protocol tracker might be needed.

### onDebugDynamicConfigurations

This activation event is emitted just before the `provideDebugConfigurations` method of the `DebugConfigurationProvider` is called to provide dynamic debug configurations when the user asks for them, such as through the UI via the "Select and Start Debugging" command.

The presence of this activation event is used as a signal that the extension contributes dynamic debug configurations.

### onDebugInitialConfigurations

This activation event is emitted just before the `provideDebugConfigurations` method of the `DebugConfigurationProvider` is called to provide initial debug configurations, such as whenever a `launch.json` needs to be created.

### onDebugResolve

`onDebugResolve:type` is fired just before the `resolveDebugConfiguration` method of the `DebugConfigurationProvider` for the specified type is called.

**Rule of thumb:** If activation of a debug extension is lightweight, use `onDebug`. If it is heavyweight, use `onDebugInitialConfigurations` and/or `onDebugResolve` depending on whether the `DebugConfigurationProvider` implements the corresponding methods `provideDebugConfigurations` and/or `resolveDebugConfiguration`. See [Using a DebugConfigurationProvider](extension-guides.md#using-a-debugconfigurationprovider) for more details on these methods.

## workspaceContains

`workspaceContains:path` is emitted and interested extensions will be activated whenever a folder is opened and the folder contains at least one file that matches a [glob pattern](https://code.visualstudio.com/docs/editor/glob-patterns).

```json
"activationEvents": [
    "workspaceContains:**/.editorconfig"
]
```

## onFileSystem

`onFileSystem:scheme` is emitted and interested extensions will be activated whenever a file or folder from a specific _scheme_ is read. This is usually the `file`-scheme, but with custom file system providers more schemes come into place, e.g `ftp` or `ssh`.

```json
"activationEvents": [
    "onFileSystem:sftp"
]
```

## onView

This activation event is emitted and interested extensions will be activated whenever a view of the specified id is expanded in the VS Code sidebar. Built-in views generally do not emit this event. The Timeline view supports `onView:timeline` to activate [Timeline providers](extension-guides.md#timeline-api).

The activation event below will fire whenever a view with the `nodeDependencies` id is visible:

```json
"activationEvents": [
    "onView:nodeDependencies"
]
```

> **Note**: Beginning with VS Code 1.74.0, views contributed by your extension do not require a corresponding `onView` activation event declaration for your extension to be activated.

For the built-in Timeline view, explicitly declare `"activationEvents": ["onView:timeline"]` in your extension manifest.

## onUri

This activation event is emitted and interested extensions will be activated whenever a system-wide Uri for that extension is opened. The Uri scheme is fixed to either `vscode` or `vscode-insiders`. The Uri authority must be the extension's identifier. The rest of the Uri is arbitrary.

```json
"activationEvents": [
    "onUri"
]
```

If the `vscode.git` extension defines `onUri` as an activation event, it will be activated in any of the following Uris are open:

- `vscode://vscode.git/init`
- `vscode://vscode.git/clone?url=https%3A%2F%2Fgithub.com%2FMicrosoft%2Fvscode-vsce.git`
- `vscode-insiders://vscode.git/init` (for VS Code Insiders)

## onWebviewPanel

This activation event is emitted and interested extensions will be activated whenever VS Code needs to restore a [webview](extension-guides.md#webview-api) with the matching `viewType`.

For example, the declaration of `onWebviewPanel` below:

```json
"activationEvents": [
    "onWebviewPanel:catCoding"
]
```

will cause the extension to be activated when VS Code needs to restore a webview with the viewType: `catCoding`. The viewType is set in the call to `window.createWebviewPanel` and you will need to have another activation event (for example, onCommand) to initially activate your extension and create the webview.

## onCustomEditor

This activation event is emitted and interested extensions will be activated whenever VS Code needs to create a [custom editor](extension-guides.md#custom-editor-api) with the matching `viewType`.

For example, the declaration of `onCustomEditor` below:

```json
"activationEvents": [
    "onCustomEditor:catCustoms.pawDraw"
]
```

will cause the extension to be activated when VS Code needs to restore a custom editor with the viewType: `catCustoms.pawDraw`. The viewType is set in the [`customEditors` contribution point](extension-guides.md#contribution-point) and bound to a provider with `registerCustomEditorProvider`.

> **Note**: Beginning with VS Code 1.74.0, custom editors contributed by your extension do not require a corresponding `onCustomEditor` activation event declaration for your extension to be activated.

## onAuthenticationRequest

This activation event is emitted and interested extensions will be activated whenever an extension requests an authentication session (via the `authentication.getSession()` API) with the matching `providerId`.

For example, the declaration of `onAuthenticationRequest` below:

```json
"activationEvents": [
    "onAuthenticationRequest:github"
]
```

will cause the extension to be activated when VS Code needs to retrieve an `AuthenticationSession` of type `github`.

> **Note**: Beginning with VS Code 1.74.0, authentication providers contributed by your extension do not require a corresponding `onAuthenticationRequest` activation event declaration for your extension to be activated.

## onStartupFinished

This activation event is emitted and interested extensions will be activated **some time after** VS Code starts up. This is similar to the `*` activation event, but it will not slow down VS Code startup. Currently, this event is emitted after all the `*` activated extensions have finished activating.

```json
"activationEvents": [
    "onStartupFinished"
]
```

## onTaskType

`onTaskType:type` is emitted whenever tasks of a certain type need to be listed or resolved.

```json
"activationEvents": [
    "onTaskType:npm"
]
```

> **Note**: Beginning with VS Code 1.76.0, tasks contributed by your extension do not require a corresponding `onTaskType` activation event declaration for your extension to be activated.

## onEditSession

`onEditSession:scheme` is emitted when an edit session is accessed with the given scheme.

```json
"activationEvents": [
    "onEditSession:file"
]
```

## onSearch

`onSearch:scheme` is emitted when a search is started in the folder with the given scheme.

```json
"activationEvents": [
    "onSearch:file"
]
```

## onOpenExternalUri

An activation event emitted whenever an external URI, such as an http or https link, is being opened.

```json
"activationEvents": [
    "onOpenExternalUri"
]
```

## onNotebook

`onNotebook:type` is emitted when the specified notebook document type is opened.

```json
"activationEvents": [
    "onNotebook:jupyter-notebook",
    "onNotebook:interactive"
]
```

## onRenderer

`onRenderer:id` is emitted when a notebook output renderer is used.

```json
"activationEvents": [
    "onRenderer:ms-toolsai.jupyter-renderers"
]
```

## onTerminal

`onTerminal:shellType` is emitted when a specific terminal with the given shell type is opened.

```json
"activationEvents": [
  "onTerminal:bash"
]
```

## onTerminalProfile

`onTerminalProfile:id` is emitted when a specific terminal profile is launched.

```json
"activationEvents": [
    "onTerminalProfile:terminalTest.terminal-profile"
]
```

## onTerminalShellIntegration

`onTerminalShellIntegration:shellType` is emitted when a terminal with the given shell type has shell integration activated.

```json
"activationEvents": [
    "onTerminalShellIntegration:bash"
]
```

## onWalkthrough

`onWalkthrough:id` is emitted when a specified walkthrough is opened.

```json
"activationEvents": [
    "onWalkthrough:nodejsWelcome"
]
```

## onIssueReporterOpened

This activation event is emitted when the issue reporter is opened (for example, by using **Help: Report Issue**).

```json
"activationEvents": [
    "onIssueReporterOpened"
]
```

## onChatParticipant

An activation event emitted when the specified chat participant is invoked.

Chat participants are deprecated and are not supported in the Copilot harness. This event remains relevant for Local harness compatibility. See [Replace chat participants](https://code.visualstudio.com/docs/agent-customization/migrate-customizations#_replace-chat-participants).

```json
"activationEvents": [
    "onChatParticipant:my-chat-participant"
]
```

## onLanguageModelTool

An activation event emitted when the specified language model tool is invoked.

```json
"activationEvents": [
    "onLanguageModelTool:my-language-model-tool"
]
```

## Start up

The `*` activation event is emitted and interested extensions will be activated whenever VS Code starts up.

> **Note:** To ensure a great user experience, please use this activation event in your extension only when no other activation events combination works in your use-case.

```json
"activationEvents": [
    "*"
]
```

> **Note:** An extension can listen to multiple activation events, and that is preferable to listening to `"*"`.

> **Note:** An extension **must** export an `activate()` function from its main module and it will be invoked **only once** by VS Code when any of the specified activation events is emitted. Also, an extension **should** export a `deactivate()` function from its main module to perform cleanup tasks on VS Code shutdown. Extension **must** return a Promise from `deactivate()` if the cleanup process is asynchronous. An extension may return `undefined` from `deactivate()` if the cleanup runs synchronously.

# Extension Manifest

Every Visual Studio Code extension needs a manifest file `package.json` at the root of the extension directory structure.

## Fields

| Name                                                    | Required | Type                                       | Details                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------- | :------: | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                                                  |    Y     | `string`                                   | The name of the extension - should be all lowercase with no spaces.<br>The name must be unique to the Marketplace.                                                                                                                                                                                                                                                    |
| `version`                                               |    Y     | `string`                                   | [SemVer](https://semver.org/) compatible version.                                                                                                                                                                                                                                                                      |
| `publisher`                                             |    Y     | `string`                                   | The [publisher identifier](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#publishing-extensions)                                                                                                                                                                                                          |
| `engines`                                               |    Y     | `object`                                   | An object containing at least the `vscode` key matching the versions of VS Code that the extension is [compatible](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#visual-studio-code-compatibility) with. Cannot be `*`. For example: `^0.10.5` indicates compatibility with a minimum VS Code version of `0.10.5`. |
| `license`                                               |          | `string`                                   | Refer to [npm's documentation](https://docs.npmjs.com/cli/v7/configuring-npm/package-json#license). If you do have a `LICENSE` file in the root of your extension, the value for `license` should be `"SEE LICENSE IN <filename>"`.                                                                                                     |
| `displayName`                                           |          | `string`                                   | The display name for the extension used in the Marketplace.<br>The display name must be unique to the Marketplace.                                                                                                                                                                                                                                                            |
| `description`                                           |          | `string`                                   | A short description of what your extension is and does.                                                                                                                                                                                                                                                                |
| `categories`                                            |          | `string[]`                                 | The categories you want to use for the extensions. Allowed values: `[Programming Languages, Snippets, Linters, Themes, Debuggers, Formatters, Keymaps, SCM Providers, Other, Extension Packs, Language Packs, Data Science, Machine Learning, Visualization, Notebooks, Education, Testing]`                                                                                                          |
| `keywords`                                              |          | `array`                                    | An array of **keywords** to make it easier to find the extension. These are included with other extension **Tags** on the Marketplace. This list is currently limited to 30 keywords.                                                                                                                                   |
| `galleryBanner`                                         |          | `object`                                   | Helps format the Marketplace header to match your icon. See details below.                                                                                                                                                                                                                                             |
| `preview`                                               |          | `boolean`                                  | Sets the extension to be flagged as a Preview in the Marketplace.                                                                                                                                                                                                                                                      |
| `main`                                                  |          | `string`                                   | The entry point to your extension.                                                                                                                                                                                                                                                                                     |
| `browser`                                               |          | `string`                                   | The entry point to your [Web extension](extension-guides.md#web-extensions).                                                                                                                                                                                                                                                                                     |
| [`contributes`](#contribution-points)    |          | `object`                                   | An object describing the extension's [contributions](#contribution-points).                                                                                                                                                                                                                             |
| [`activationEvents`](#activation-events) |          | `array`                                    | An array of the [activation events](#activation-events) for this extension.                                                                                                                                                                                                                             |
| `badges`                                                |          | `array`                                    | Array of [approved](#approved-badges) badges to display in the sidebar of the Marketplace's extension page. Each badge is an object containing 3 properties: `url` for the badge's image URL, `href` for the link users will follow when clicking the badge and `description`.       |
| `markdown`                                              |          | `string`                                   | Controls the Markdown rendering engine used in the Marketplace. Either `github` (default) or `standard`.                                                                                                                                                                                                               |
| `qna`                                                   |          | `marketplace` (default), `string`, `false` | Controls the **Q & A** link in the Marketplace. Set to `marketplace` to enable the default Marketplace Q & A site. Set to a string to provide the URL of a custom Q & A site. Set to `false` to disable Q & A altogether.                                                                                              |
| `sponsor` |                                             | `object` | Specify the location from where users can sponsor your extension. This is an object with a single property `url`, which links to a page where users can sponsor your extension.                                                                                                                                                                                     |
| `dependencies`                                          |          | `object`                                   | Any runtime Node.js dependencies your extensions needs. Exactly the same as [npm's `dependencies`](https://docs.npmjs.com/cli/v7/configuring-npm/package-json#dependencies).                                                                                                                                                            |
| `devDependencies`                                       |          | `object`                                   | Any development Node.js dependencies your extension needs. Exactly the same as [npm's `devDependencies`](https://docs.npmjs.com/cli/v7/configuring-npm/package-json#devdependencies).                                                                                                                                                   |
| `extensionPack`                                         |          | `array`                                    | An array with the ids of extensions that can be installed together. The id of an extension is always `${publisher}.${name}`. For example: `vscode.csharp`.                                                                              |
| `extensionDependencies`                                 |          | `array`                                    | An array with the ids of extensions that this extension depends on. The id of an extension is always `${publisher}.${name}`. For example: `vscode.csharp`.                                                                           |
| `extensionKind` | | `array` | An array that indicates where the extension should run in remote configurations. Values are `ui` (run locally), `workspace` (run on remote machine) or both, with the order setting the preference. For example: `[ui, workspace]` indicates the extension can run in either location but prefers to run on the local machine. See [here](advanced-topics.md#preferred-extension-location) for more details.                                                                   |
| `scripts`                                               |          | `object`                                   | Exactly the same as [npm's `scripts`](https://docs.npmjs.com/misc/scripts) but with extra VS Code specific fields such as [vscode:prepublish](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#pre-publish-step) or [vscode:uninstall](#extension-uninstall-hook).                   |
| `icon`                                                  |          | `string`                                   | The path to the icon of at least 128x128 pixels (256x256 for Retina screens).                                                                                                                                                                                                                                          |
| `pricing`                                               |         | `string`                                   | The pricing information for the extension. Allowed values: `Free`, `Trial`. Default: `Free`. See [here](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#extension-pricing-label) for more details. |
| `capabilities`                                               |         | `object`                                   | An object describing the extension's capabilities in limited workspaces: [`untrustedWorkspaces`](extension-guides.md#static-declarations), [`virtualWorkspaces`](extension-guides.md#signal-whether-your-extension-can-handle-virtual-workspaces). |

Also check [npm's `package.json` reference](https://docs.npmjs.com/cli/v7/configuring-npm/package-json).

## Example

Here is a complete `package.json`

```json
{
  "name": "wordcount",
  "displayName": "Word Count",
  "version": "0.1.0",
  "publisher": "ms-vscode",
  "description": "Markdown Word Count Example - reports out the number of words in a Markdown file.",
  "author": {
    "name": "sean"
  },
  "categories": ["Other"],
  "icon": "images/icon.png",
  "galleryBanner": {
    "color": "#C80000",
    "theme": "dark"
  },
  "pricing": "Free",
  "activationEvents": ["onLanguage:markdown"],
  "engines": {
    "vscode": "^1.0.0"
  },
  "main": "./out/extension",
  "scripts": {
    "vscode:prepublish": "node ./node_modules/vscode/bin/compile",
    "compile": "node ./node_modules/vscode/bin/compile -watch -p ./"
  },
  "devDependencies": {
    "@types/vscode": "^0.10.x",
    "typescript": "^1.6.2"
  },
  "license": "SEE LICENSE IN LICENSE.txt",
  "bugs": {
    "url": "https://github.com/microsoft/vscode-wordcount/issues",
    "email": "sean@contoso.com"
  },
  "repository": {
    "type": "git",
    "url": "https://github.com/microsoft/vscode-wordcount.git"
  },
  "homepage": "https://github.com/microsoft/vscode-wordcount/blob/main/README.md"
}
```

## Marketplace Presentation Tips

Here are some tips and recommendations to make your extension look great when displayed on the [VS Code Marketplace](https://marketplace.visualstudio.com/VSCode).

Always use the latest `vsce` so `npm install -g @vscode/vsce` to make sure you have it.

Have a `README.md` Markdown file in your extension's root folder and we will include the contents in the body of the extension details (on the Marketplace). You can provide relative path image links in the `README.md`.

Here are a few examples:

1. [Word Count](https://marketplace.visualstudio.com/items?itemName=ms-vscode.wordcount)
2. [MD Tools](https://marketplace.visualstudio.com/items/seanmcbreen.MDTools)

Provide a good display name and description. This is important for the Marketplace and in product displays. These strings are also used for text search in VS Code and having relevant keywords will help a lot.

```json
    "displayName": "Word Count",
    "description": "Markdown Word Count Example - reports out the number of words in a Markdown file.",
```

An icon and a contrasting banner color look great on the Marketplace page header. The `theme` attribute refers to the font to be used in the banner - `dark` or `light`.

```json
{
  "icon": "images/icon.png",
  "galleryBanner": {
    "color": "#C80000",
    "theme": "dark"
  }
}
```

There are several optional links (`bugs`, `homepage`, `repository`) you can set and these are displayed under the **Resources** section of the Marketplace.

```json
{
  "license": "SEE LICENSE IN LICENSE.txt",
  "homepage": "https://github.com/microsoft/vscode-wordcount/blob/main/README.md",
  "bugs": {
    "url": "https://github.com/microsoft/vscode-wordcount/issues",
    "email": "sean@contoso.com"
  },
  "repository": {
    "type": "git",
    "url": "https://github.com/microsoft/vscode-wordcount.git"
  }
}
```

| Marketplace Resources link | package.json attribute |
| -------------------------- | ---------------------- |
| Issues                     | `bugs:url`             |
| Repository                 | `repository:url`       |
| Homepage                   | `homepage`             |
| License                    | `license`              |

Set a `category` for your extension. Extensions in the same `category` are grouped together on the Marketplace which improves filtering and discovery.

> **Note:** Only use the values that make sense for your extension. Allowed values are `[Programming Languages, Snippets, Linters, Themes, Debuggers, Formatters, Keymaps, SCM Providers, Other, Extension Packs, Language Packs, Data Science, Machine Learning, Visualization, Notebooks, Education, Testing]`. Use `Programming Languages` for general language features like syntax highlighting and code completions. The category `Language Packs` is reserved for display language extensions (for example, localized Bulgarian).

```json
{
  "categories": ["Linters", "Programming Languages", "Other"]
}
```

### Approved Badges

Due to security concerns, we only allow badges from trusted services.

We allow badges from the following URL prefixes:

- api.travis-ci.com
- app.fossa.io
- badge.buildkite.com
- badge.fury.io
- badgen.net
- badges.frapsoft.com
- badges.gitter.im
- cdn.travis-ci.com
- ci.appveyor.com
- circleci.com
- cla.opensource.microsoft.com
- codacy.com
- codeclimate.com
- codecov.io
- coveralls.io
- david-dm.org
- deepscan.io
- dev.azure.com
- docs.rs
- flat.badgen.net
- github.com (from Workflows only)
- gitlab.com
- godoc.org
- goreportcard.com
- img.shields.io
- isitmaintained.com
- marketplace.visualstudio.com
- nodesecurity.io
- opencollective.com
- snyk.io
- travis-ci.com
- visualstudio.com
- vsmarketplacebadges.dev

Note : Replace vsmarketplacebadge.apphb.com badge with vsmarketplacebadges.dev badge.

If you have other badges you would like to use, please open a GitHub [issue](https://github.com/microsoft/vscode/issues) and we're happy to take a look.

## Combining Extension Contributions

The `yo code` generator lets you easily package TextMate themes, colorizers and snippets and create new extensions. When the generator is run, it creates a complete standalone extension package for each option. However, it is often more convenient to have a single extension which combines multiple contributions. For example, if you are adding support for a new language, you'd like to provide users with both the language definition with colorization and also snippets and perhaps even debugging support.

To combine extension contributions, edit an existing extension manifest `package.json` and add the new contributions and associated files.

Below is an extension manifest which includes a LaTex language definition (language identifier and file extensions), colorization (`grammars`), and snippets.

```json
{
  "name": "language-latex",
  "description": "LaTex Language Support",
  "version": "0.0.1",
  "publisher": "someone",
  "engines": {
    "vscode": "0.10.x"
  },
  "categories": ["Programming Languages", "Snippets"],
  "contributes": {
    "languages": [
      {
        "id": "latex",
        "aliases": ["LaTeX", "latex"],
        "extensions": [".tex"]
      }
    ],
    "grammars": [
      {
        "language": "latex",
        "scopeName": "text.tex.latex",
        "path": "./syntaxes/latex.tmLanguage.json"
      }
    ],
    "snippets": [
      {
        "language": "latex",
        "path": "./snippets/snippets.json"
      }
    ]
  }
}
```

Notice that the extension manifest `categories` attribute now includes both `Programming Languages` and `Snippets` for easy discovery and filtering on the Marketplace.

> **Tip:** Make sure your merged contributions are using the same identifiers. In the example above, all three contributions are using "latex" as the language identifier. This lets VS Code know that the colorizer (`grammars`) and snippets are for the LaTeX language and will be active when editing LaTeX files.

## Extension Packs

You can bundle separate extensions together in **Extension Packs**. An Extension Pack is a set of extensions that will be installed together. This enables easily sharing your favorite extensions with other users or creating a set of extensions for a particular scenario like PHP development to help a PHP developer get started with VS Code quickly.

An Extension Pack bundles other extensions using the `extensionPack` attribute inside the `package.json` file.

For example, here is an Extension Pack for PHP that includes a debugger and a language service:

```json
{
  "extensionPack": [
    "xdebug.php-debug",
    "zobo.php-intellisense"
  ]
}
```

When installing an Extension Pack, VS Code will now also install its extension dependencies.

Extension packs should be categorized in the `Extension Packs` Marketplace category:

```json
{
  "categories": ["Extension Packs"]
}
```

To create an extension pack, you can use the `yo code` Yeoman generator and choose the **New Extension Pack** option. There is an option to seed the pack with the set of extensions you have currently installed in your VS Code instance. In this way, you can easily create an Extension Pack with your favorite extensions, publish it to the Marketplace, and share it with others.

An Extension Pack should not have any functional dependencies with its bundled extensions and the bundled extensions should be manageable independent of the pack. If an extension has a dependency on another extension, that dependency should be declared with the `extensionDependencies` attribute.

## Extension uninstall hook

If your extension has some clean up to be done when it is uninstalled from VS Code, you can register a `node` script to the uninstall hook `vscode:uninstall` under `scripts` section in extension's package.json.

```json
{
  "scripts": {
    "vscode:uninstall": "node ./out/src/lifecycle"
  }
}
```

This script gets executed when the extension is completely uninstalled from VS Code which is when VS Code is restarted (shutdown and start) after the extension is uninstalled.

**Note**: Only Node.js scripts are supported.

## Useful Node modules

There are several Node.js modules available on npmjs to help with writing VS Code extensions. You can include these in your extension's `dependencies` section.

- [vscode-nls](https://www.npmjs.com/package/vscode-nls) - Support for externalization and localization.
- [vscode-uri](https://www.npmjs.com/package/vscode-uri) - The URI implementation used by VS Code and its extensions.
- [jsonc-parser](https://www.npmjs.com/package/jsonc-parser) - A scanner and fault-tolerant parser to process JSON with or without comments.
- [request-light](https://www.npmjs.com/package/request-light) - A lightweight Node.js request library with proxy support
- [vscode-extension-telemetry](https://www.npmjs.com/package/@vscode/extension-telemetry) - Consistent telemetry reporting for VS Code extensions.
- [vscode-languageclient](https://www.npmjs.com/package/vscode-languageclient) - Easily integrate language servers adhering to the [language server protocol](https://microsoft.github.io/language-server-protocol).

## Next steps

To learn more about VS Code extensibility model, try these topics:

- [Contribution Points](#contribution-points) - VS Code contribution points reference
- [Activation Events](#activation-events) - VS Code activation events reference
- [Extension Marketplace](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace) - Read more about the VS Code Extension Marketplace

# Built-in Commands

This document lists a subset of Visual Studio Code commands that you might use with `vscode.commands.executeCommand` API.

Read the [Commands guide](extension-guides.md#commands) for how to use the commands API.

The following is a sample of how to open a new folder in VS Code:

```javascript
let uri = Uri.file('/some/path/to/folder');
let success = await commands.executeCommand('vscode.openFolder', uri);
```

>**Note**: You can review the full set of VS Code commands via the Keyboard Shortcuts editor **File** > **Preferences** > **Keyboard Shortcuts**. The Keyboard Shortcuts editor lists all commands built into VS Code or contributed by extensions, along with their keybindings and visibility when clauses.

## Commands

`vscode.executeDataToNotebook` - Invoke notebook serializer

* _notebookType_ - A notebook type
* _data_ - Bytes to convert to data
* _(returns)_ - Notebook Data

`vscode.executeNotebookToData` - Invoke notebook serializer

* _notebookType_ - A notebook type
* _NotebookData_ - Notebook data to convert to bytes
* _(returns)_ - Bytes

`notebook.selectKernel` - Trigger kernel picker for specified notebook editor widget

* _options_ - Select kernel options
* _(returns)_ - no result

`interactive.open` - Open interactive window and return notebook editor and input URI

* _showOptions_ - Show Options
* _resource_ - Interactive resource Uri
* _controllerId_ - Notebook controller ID
* _title_ - Interactive editor title
* _(returns)_ - Notebook and input URI

`vscode.editorChat.start` - Invoke a new editor chat session

* _Run arguments_ -
* _(returns)_ - no result

`vscode.executeDocumentHighlights` - Execute document highlight provider.

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _(returns)_ - A promise that resolves to an array of DocumentHighlight-instances.

`vscode.executeDocumentSymbolProvider` - Execute document symbol provider.

* _uri_ - Uri of a text document
* _(returns)_ - A promise that resolves to an array of SymbolInformation and DocumentSymbol instances.

`vscode.executeFormatDocumentProvider` - Execute document format provider.

* _uri_ - Uri of a text document
* _options_ - Formatting options
* _(returns)_ - A promise that resolves to an array of TextEdits.

`vscode.executeFormatRangeProvider` - Execute range format provider.

* _uri_ - Uri of a text document
* _range_ - A range in a text document
* _options_ - Formatting options
* _(returns)_ - A promise that resolves to an array of TextEdits.

`vscode.executeFormatOnTypeProvider` - Execute format on type provider.

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _ch_ - Trigger character
* _options_ - Formatting options
* _(returns)_ - A promise that resolves to an array of TextEdits.

`vscode.executeDefinitionProvider` - Execute all definition providers.

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _(returns)_ - A promise that resolves to an array of Location or LocationLink instances.

`vscode.executeTypeDefinitionProvider` - Execute all type definition providers.

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _(returns)_ - A promise that resolves to an array of Location or LocationLink instances.

`vscode.executeDeclarationProvider` - Execute all declaration providers.

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _(returns)_ - A promise that resolves to an array of Location or LocationLink instances.

`vscode.executeImplementationProvider` - Execute all implementation providers.

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _(returns)_ - A promise that resolves to an array of Location or LocationLink instances.

`vscode.executeReferenceProvider` - Execute all reference providers.

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _(returns)_ - A promise that resolves to an array of Location-instances.

`vscode.executeHoverProvider` - Execute all hover providers.

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _(returns)_ - A promise that resolves to an array of Hover-instances.

`vscode.executeSelectionRangeProvider` - Execute selection range provider.

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _(returns)_ - A promise that resolves to an array of ranges.

`vscode.executeWorkspaceSymbolProvider` - Execute all workspace symbol providers.

* _query_ - Search string
* _(returns)_ - A promise that resolves to an array of SymbolInformation-instances.

`vscode.prepareCallHierarchy` - Prepare call hierarchy at a position inside a document

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _(returns)_ - A promise that resolves to an array of CallHierarchyItem-instances

`vscode.provideIncomingCalls` - Compute incoming calls for an item

* _item_ - A call hierarchy item
* _(returns)_ - A promise that resolves to an array of CallHierarchyIncomingCall-instances

`vscode.provideOutgoingCalls` - Compute outgoing calls for an item

* _item_ - A call hierarchy item
* _(returns)_ - A promise that resolves to an array of CallHierarchyOutgoingCall-instances

`vscode.prepareRename` - Execute the prepareRename of rename provider.

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _(returns)_ - A promise that resolves to a range and placeholder text.

`vscode.executeDocumentRenameProvider` - Execute rename provider.

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _newName_ - The new symbol name
* _(returns)_ - A promise that resolves to a WorkspaceEdit.

`vscode.executeLinkProvider` - Execute document link provider.

* _uri_ - Uri of a text document
* _linkResolveCount_ - (optional) Number of links that should be resolved, only when links are unresolved.
* _(returns)_ - A promise that resolves to an array of DocumentLink-instances.

`vscode.provideDocumentSemanticTokensLegend` - Provide semantic tokens legend for a document

* _uri_ - Uri of a text document
* _(returns)_ - A promise that resolves to SemanticTokensLegend.

`vscode.provideDocumentSemanticTokens` - Provide semantic tokens for a document

* _uri_ - Uri of a text document
* _(returns)_ - A promise that resolves to SemanticTokens.

`vscode.provideDocumentRangeSemanticTokensLegend` - Provide semantic tokens legend for a document range

* _uri_ - Uri of a text document
* _range_ - (optional) A range in a text document
* _(returns)_ - A promise that resolves to SemanticTokensLegend.

`vscode.provideDocumentRangeSemanticTokens` - Provide semantic tokens for a document range

* _uri_ - Uri of a text document
* _range_ - A range in a text document
* _(returns)_ - A promise that resolves to SemanticTokens.

`vscode.executeCompletionItemProvider` - Execute completion item provider.

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _triggerCharacter_ - (optional) Trigger completion when the user types the character, like `,` or `(`
* _itemResolveCount_ - (optional) Number of completions to resolve (too large numbers slow down completions)
* _(returns)_ - A promise that resolves to a CompletionList-instance.

`vscode.executeSignatureHelpProvider` - Execute signature help provider.

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _triggerCharacter_ - (optional) Trigger signature help when the user types the character, like `,` or `(`
* _(returns)_ - A promise that resolves to SignatureHelp.

`vscode.executeCodeLensProvider` - Execute code lens provider.

* _uri_ - Uri of a text document
* _itemResolveCount_ - (optional) Number of lenses that should be resolved and returned. Will only return resolved lenses, will impact performance
* _(returns)_ - A promise that resolves to an array of CodeLens-instances.

`vscode.executeCodeActionProvider` - Execute code action provider.

* _uri_ - Uri of a text document
* _rangeOrSelection_ - Range in a text document. Some refactoring provider requires Selection object.
* _kind_ - (optional) Code action kind to return code actions for
* _itemResolveCount_ - (optional) Number of code actions to resolve (too large numbers slow down code actions)
* _(returns)_ - A promise that resolves to an array of Command-instances.

`vscode.executeDocumentColorProvider` - Execute document color provider.

* _uri_ - Uri of a text document
* _(returns)_ - A promise that resolves to an array of ColorInformation objects.

`vscode.executeColorPresentationProvider` - Execute color presentation provider.

* _color_ - The color to show and insert
* _context_ - Context object with uri and range
* _(returns)_ - A promise that resolves to an array of ColorPresentation objects.

`vscode.executeInlayHintProvider` - Execute inlay hints provider

* _uri_ - Uri of a text document
* _range_ - A range in a text document
* _(returns)_ - A promise that resolves to an array of Inlay objects

`vscode.executeFoldingRangeProvider` - Execute folding range provider

* _uri_ - Uri of a text document
* _(returns)_ - A promise that resolves to an array of FoldingRange objects

`vscode.resolveNotebookContentProviders` - Resolve Notebook Content Providers

* _(returns)_ - A promise that resolves to an array of NotebookContentProvider static info objects.

`vscode.executeInlineValueProvider` - Execute inline value provider

* _uri_ - Uri of a text document
* _range_ - A range in a text document
* _context_ - An InlineValueContext
* _(returns)_ - A promise that resolves to an array of InlineValue objects

`vscode.open` - Opens the provided resource in the editor. Can be a text or binary file, or an http(s) URL. If you need more control over the options for opening a text file, use `vscode.window.showTextDocument` instead.

* _uri_ - Uri of a text or binary file, or an http(s) URL
* _columnOrOptions_ - (optional) Either the column in which to open, or editor options, see `vscode.TextDocumentShowOptions`
* _label_ - Editor label (optional)
* _(returns)_ - no result

`vscode.openWith` - Opens the provided resource with a specific editor.

* _resource_ - Resource to open
* _viewId_ - Custom editor view id or 'default' to use VS Code's default editor
* _columnOrOptions_ - (optional) Either the column in which to open or editor options, see vscode.TextDocumentShowOptions
* _(returns)_ - no result

`vscode.diff` - Opens the provided resources in the diff editor to compare their contents.

* _left_ - Left-hand side resource of the diff editor
* _right_ - Right-hand side resource of the diff editor
* _title_ - Human readable title for the diff editor
* _options_ - (optional) Either the column in which to open, or editor options (see vscode.TextDocumentShowOptions)

`vscode.changes` - Opens a list of resources in the changes editor to compare their contents.

* _title_ - Human readable title for the changes editor
* _resourceList_ - List of resources to compare

`vscode.prepareTypeHierarchy` - Prepare type hierarchy at a position inside a document

* _uri_ - Uri of a text document
* _position_ - A position in a text document
* _(returns)_ - A promise that resolves to an array of TypeHierarchyItem-instances

`vscode.provideSupertypes` - Compute supertypes for an item

* _item_ - A type hierarchy item
* _(returns)_ - A promise that resolves to an array of TypeHierarchyItem-instances

`vscode.provideSubtypes` - Compute subtypes for an item

* _item_ - A type hierarchy item
* _(returns)_ - A promise that resolves to an array of TypeHierarchyItem-instances

`vscode.revealTestInExplorer` - Reveals a test instance in the explorer

* _testItem_ - A VS Code TestItem.
* _(returns)_ - no result

`setContext` - Set a custom context key value that can be used in when clauses.

* _name_ - The context key name
* _value_ - The context key value
* _(returns)_ - no result

`cursorMove` - Move cursor to a logical position in the view

* _Cursor move argument object_ - Property-value pairs that can be passed through this argument:
  * 'to': A mandatory logical position value providing where to move the cursor.
    ```
    'left', 'right', 'up', 'down', 'prevBlankLine', 'nextBlankLine',
    'wrappedLineStart', 'wrappedLineEnd', 'wrappedLineColumnCenter'
    'wrappedLineFirstNonWhitespaceCharacter', 'wrappedLineLastNonWhitespaceCharacter'
    'viewPortTop', 'viewPortCenter', 'viewPortBottom', 'viewPortIfOutside'
    ```
  * 'by': Unit to move. Default is computed based on 'to' value.
    ```
    'line', 'wrappedLine', 'character', 'halfLine'
    ```
  * 'value': Number of units to move. Default is '1'.
  * 'select': If 'true' makes the selection. Default is 'false'.

`editorScroll` - Scroll editor in the given direction

* _Editor scroll argument object_ - Property-value pairs that can be passed through this argument:
  * 'to': A mandatory direction value.
    ```
    'up', 'down'
    ```
  * 'by': Unit to move. Default is computed based on 'to' value.
    ```
    'line', 'wrappedLine', 'page', 'halfPage', 'editor'
    ```
  * 'value': Number of units to move. Default is '1'.
  * 'revealCursor': If 'true' reveals the cursor if it is outside view port.

`revealLine` - Reveal the given line at the given logical position

* _Reveal line argument object_ - Property-value pairs that can be passed through this argument:
  * 'lineNumber': A mandatory line number value.
  * 'at': Logical position at which line has to be revealed.
    ```
    'top', 'center', 'bottom'
    ```

`editor.unfold` - Unfold the content in the editor

* _Unfold editor argument_ - Property-value pairs that can be passed through this argument:
  * 'levels': Number of levels to unfold. If not set, defaults to 1.
  * 'direction': If 'up', unfold given number of levels up otherwise unfolds down.
  * 'selectionLines': Array of the start lines (0-based) of the editor selections to apply the unfold action to. If not
  set, the active selection(s) will be used.

`editor.fold` - Fold the content in the editor

* _Fold editor argument_ - Property-value pairs that can be passed through this argument:
  * 'levels': Number of levels to fold.
  * 'direction': If 'up', folds the given number of levels up. Otherwise, folds down.
  * 'selectionLines': Array of the start lines (0-based) of the editor selections to apply the fold action to. If not set, the active selection(s) will be used.
  If no levels or direction is set, folds the region at the locations or if already collapsed, the first uncollapsed parent instead.

`editor.toggleFold` - Folds or unfolds the content in the editor depending on its current state

`editor.actions.findWithArgs` - Open a new In-Editor Find Widget with specific options.

* searchString - String to prefill the find input
* replaceString - String to prefill the replace input
* isRegex - enable regex
* preserveCase - try to keep the same case when replacing
* findInSelection - restrict the find location to the current selection
* matchWholeWord
* isCaseSensitive

`editor.action.goToLocations` - Go to locations from a position in a file

* _uri_ - The text document in which to start
* _position_ - The position at which to start
* _locations_ - An array of locations.
* _multiple_ - Define what to do when having multiple results, either `peek`, `gotoAndPeek`, or `goto
* _noResultsMessage_ - Human readable message that shows when locations is empty.

`editor.action.peekLocations` - Peek locations from a position in a file

* _uri_ - The text document in which to start
* _position_ - The position at which to start
* _locations_ - An array of locations.
* _multiple_ - Define what to do when having multiple results, either `peek`, `gotoAndPeek`, or `goto

`workbench.action.quickOpen` - Quick access

* _prefix_ -

`notebook.cell.toggleOutputs` - Toggle Outputs

* _options_ - The cell range options

`notebook.fold` - Fold Cell

* _index_ - The cell index

`notebook.unfold` - Unfold Cell

* _index_ - The cell index

`notebook.selectKernel` - Notebook Kernel Args

* _kernelInfo_ - The kernel info

`notebook.cell.changeLanguage` - Change Cell Language

* _range_ - The cell range
* _language_ - The target cell language

`notebook.execute` - Run All

* _uri_ - The document uri

`notebook.cell.execute` - Execute Cell

* _options_ - The cell range options

`notebook.cell.executeAndFocusContainer` - Execute Cell and Focus Container

* _options_ - The cell range options

`notebook.cell.cancelExecution` - Stop Cell Execution

* _options_ - The cell range options

`workbench.action.findInFiles` - Open a workspace search

* _A set of options for the search_ -

`_interactive.open` - Open Interactive Window

* _showOptions_ - Show Options
* _resource_ - Interactive resource Uri
* _controllerId_ - Notebook controller ID
* _title_ - Notebook editor title

`interactive.execute` - Execute the Contents of the Input Box

* _resource_ - Interactive resource Uri

`search.action.openNewEditor` - Open a new search editor. Arguments passed can include variables like ${relativeFileDirname}.

* _Open new Search Editor args_ -

`search.action.openEditor` - Open a new search editor. Arguments passed can include variables like ${relativeFileDirname}.

* _Open new Search Editor args_ -

`search.action.openNewEditorToSide` - Open a new search editor. Arguments passed can include variables like ${relativeFileDirname}.

* _Open new Search Editor args_ -

`vscode.openFolder` - Open a folder or workspace in the current window or new window depending on the newWindow argument. Note that opening in the same window will shut down the current extension host process and start a new one on the given folder/workspace unless the newWindow parameter is set to true.

* _uri_ - (optional) Uri of the folder or workspace file to open. If not provided, a native dialog will ask the user for the folder
* _options_ - (optional) Options. Object with the following properties: `forceNewWindow`: Whether to open the folder/workspace in a new window or the same. Defaults to opening in the same window. `forceReuseWindow`: Whether to force opening the folder/workspace in the same window.  Defaults to false. `noRecentEntry`: Whether the opened URI will appear in the 'Open Recent' list. Defaults to false. Note, for backward compatibility, options can also be of type boolean, representing the `forceNewWindow` setting.

`vscode.newWindow` - Opens a new window depending on the newWindow argument.

* _options_ - (optional) Options. Object with the following properties: `reuseWindow`: Whether to open a new window or the same. Defaults to opening in a new window.

`vscode.removeFromRecentlyOpened` - Removes an entry with the given path from the recently opened list.

* _path_ - URI or URI string to remove from recently opened.

`moveActiveEditor` - Move the active editor by tabs or groups

* _Active editor move argument_ - Argument Properties:
  * 'to': String value providing where to move.
  * 'by': String value providing the unit for move (by tab or by group).
  * 'value': Number value providing how many positions or an absolute position to move.

`copyActiveEditor` - Copy the active editor by groups

* _Active editor copy argument_ - Argument Properties:
  * 'to': String value providing where to copy.
  * 'value': Number value providing how many positions or an absolute position to copy.

`vscode.getEditorLayout` - Get Editor Layout

* _(returns)_ - An editor layout object, in the same format as vscode.setEditorLayout

`workbench.action.files.newUntitledFile` - New Untitled Text File

* _New Untitled Text File arguments_ - The editor view type or language ID if known

`workbench.extensions.installExtension` - Install the given extension

* _extensionIdOrVSIXUri_ - Extension id or VSIX resource uri
* _options_ - (optional) Options for installing the extension. Object with the following properties: `installOnlyNewlyAddedFromExtensionPackVSIX`: When enabled, VS Code installs only newly added extensions from the extension pack VSIX. This option is considered only when installing VSIX.

`workbench.extensions.uninstallExtension` - Uninstall the given extension

* _ID of the extension to uninstall_ -

`workbench.extensions.search` - Search for a specific extension

* _Query to use in search_ -

`workbench.action.tasks.runTask` - Run Task

* _args_ - Filters the tasks shown in the Quick Pick

`workbench.action.openIssueReporter` - Open the issue reporter and optionally prefill part of the form.

* _options_ - Data to use to prefill the issue reporter with.

`vscode.openIssueReporter` - Open the issue reporter and optionally prefill part of the form.

* _options_ - Data to use to prefill the issue reporter with.

`workbench.action.openLogFile` - workbench.action.openLogFile

* _logFile_ -

`workbench.action.openWalkthrough` - Open the walkthrough.

* _walkthroughID_ - ID of the walkthrough to open.
* _toSide_ - Opens the walkthrough in a new editor group to the side.

## Simple commands

Simple commands that do not require parameters can be found in the Keyboard Shortcuts list in the default `keybindings.json` file. The unbound commands are listed in a comment block at the bottom of the file.

To review the default `keybindings.json`, run **Preferences: Open Default Keyboard Shortcuts (JSON)** from the Command Palette (`workbench.action.showCommands`).

# when clause contexts

Visual Studio Code sets various context keys and specific values depending on what elements are visible and active in the VS Code UI. These contexts can be used to selectively enable or disable extension commands and UI elements, such as menus and views.

For example, VS Code uses when clauses to enable or disable command keybindings, which you can see in the Default Keybindings JSON (**Preferences: Open Default Keyboard Shortcuts (JSON)**):

```json
{ "key": "f5",  "command": "workbench.action.debug.start",
                   "when": "debuggersAvailable && !inDebugMode" },
```

Above, the built-in **Start Debugging** command has the keyboard shortcut `workbench.action.debug.start`, which is only enabled when there is an appropriate debugger available (context key `debuggersAvailable` is true) and the editor isn't in debug mode (context key `inDebugMode` is false).

## Conditional operators

A when clause can consist of a context key (for example, `inDebugMode`) or can use various operators to express more nuanced editor state.

### Logical operators

Logical operators allow combining simple context keys or when-clause expressions that include other logical, equality, comparison, match, `in`/`not in` operators or parenthesized expressions.

Operator | Symbol | Example
-------- | ------ | -----
Not | `!` | `"!editorReadonly"` or <code>"!(editorReadonly \|\| inDebugMode)"</code>
And | `&&` | `"textInputFocus && !editorReadonly"`
Or | <code>\|\|</code> | `"isLinux`<code> \|\| </code>`isWindows"`

Note on logical operator precedence: the above table lists operators in order of highest to lowest precedence. Examples:

Written as                             | Interpreted as
---------------------------------------|-----------------------------------------
`!foo && bar`                          | `(!foo) && bar`
<code>!foo \|\| bar </code>            | `(!foo) \|\| bar`
<code>foo \|\| bar && baz </code>      | <code>foo \|\| (bar && baz)</code>
<code>!foo && bar \|\| baz </code>     | <code>(!foo && bar) \|\| baz</code>
<code>!(foo \|\| bar) && baz </code>   | <code>(remains same) !(foo \|\| bar) && baz</code>

### Equality operators

You can check for equality of a context key's value against a specified value. Note that the right-hand side is a value and not interpreted as a context key, meaning it is not looked up in the context.

Operator   | Symbol | Example
--------   | ------ | -----
Equality   | `==`   | `"editorLangId == typescript"` or `"editorLangId == 'typescript'"`
Inequality | `!=`   | `"resourceExtname != .js"` or `"resourceExtname != '.js'"`

Notes:

* If the value on the right-hand side is a string containing whitespace, it must be wrapped in single-quotes - `"resourceFilename == 'My New File.md'"`.
* `===` has the same behavior as `==`, and `!==` has the same behavior as `!=`

### Comparison operators

You can compare a context key's value against a number. Note that left- and right-hand side of the operator must be separated by whitespace - `foo < 1`, but not `foo<1`.

Operator | Symbols | Example
-------- | ------ | -----
Greater than | `>`, `>=` | `"gitOpenRepositoryCount >= 1"` but not `"gitOpenRepositoryCount>=1"`
Less than | `<`, `<=` | `"workspaceFolderCount < 2"` but not `"workspaceFolderCount<2"`

### Match operator

(previous name: key-value pair match operator)

Operator | Symbol | Example
-------- | ------ | -----
Matches | `=~` | `"resourceScheme =~ /^untitled$\|^file$/"`

There is a match operator (`=~`) for when clauses. The expression `key =~ regularExpressionLiteral` treats the right-hand side as a regular expression literal to match against the left-hand side. For example, to contribute context menu items for all Docker files, one could use:

```json
   "when": "resourceFilename =~ /docker/"
```

Notes:

* The right-hand side of the `=~` operator follows the same rules as regular expression literals ([reference](https://developer.mozilla.org/docs/Web/JavaScript/Guide/Regular_Expressions#creating_a_regular_expression)) in JavaScript, except characters need to follow escaping rules both of JSON strings and regular expressions. For example, a regular expression literal to match a substring `file://` would be `/file:\/\//` in JavaScript but `/file:\\/\\//` in a when clause because a backslash needs to be escaped in a JSON string and a slash needs to be escaped in the regular expression pattern.
* There does not exist an operator `!=~`, but you can negate the match expression - `!(foo =~ /baz/)`.

#### Regular expression flags

It is possible to use flags with the regular expression literals. For example, `resourceFilename =~ /json/i` or `myContextKey =~ /baz/si`.

Supported flags: `i`, `s`, `m`, `u`.

Ignored flags: `g`, `y`. 

### 'in' and 'not in' conditional operators

The `in` operator for when clauses allows for a dynamic lookup of a context key's value within another context key's value. For example, if you wanted to add a context menu command to folders that contain a certain type of file (or something that can't be statically known), you can now use the `in` operator to achieve it. You can use the `not in` operator to check the opposite condition.

Operator | Symbol | Example
-------- | ------ | -----
In | `in` | `"resourceFilename in supportedFolders"`
Not in | `not in` | `"resourceFilename not in supportedFolders"`

First, determine which folders should support the command, and add the folder names to an array. Then, use the [`setContext` command](#add-a-custom-when-clause-context) to turn the array into a context key:

```ts
vscode.commands.executeCommand('setContext', 'ext.supportedFolders', [ 'test', 'foo', 'bar' ]);

// or

// Note in this case (using an object), the value doesn't matter, it is based on the existence of the key in the object
// The value must be of a simple type
vscode.commands.executeCommand('setContext', 'ext.supportedFolders', { 'test': true, 'foo': 'anything', 'bar': false });
```

Then, in the `package.json` you could add a menu contribution for the `explorer/context` menu:

```json
// Note, this assumes you have already defined a command called ext.doSpecial
"menus": {
  "explorer/context": [
    {
      "command": "ext.doSpecial",
      "when": "explorerResourceIsFolder && resourceFilename in ext.supportedFolders"
    }
  ]
}
```

In that example, we are taking the value of `resourceFilename` (which is the name of the folder in this case) and checking for its existence in the value of `ext.supportedFolders`. If it exists, the menu will be shown. This powerful operator should allow for richer conditional and dynamic contributions that support `when` clauses, for example menus, views, etc.

## Available context keys

Below are some of the available context keys, which evaluate to Boolean true/false.

The list here isn't exhaustive and you can find other when clause contexts by searching and filtering in the Keyboard Shortcuts editor (**Preferences: Open Keyboard Shortcuts**) or reviewing the Default Keybindings JSON file (**Preferences: Open Default Keyboard Shortcuts (JSON)**). You can also identify context keys you are interested in using the [Inspect Context Keys utility](#inspect-context-keys-utility).

Context name | True when
------------ | ------------
**Editor contexts** |
`editorFocus` | An editor has focus, either the text or a widget.
`editorTextFocus` | The text in an editor has focus (cursor is blinking).
`textInputFocus` | Any editor has focus (regular editor, debug REPL, etc.).
`inputFocus` | Any text input area has focus (editors or text boxes).
`editorTabMovesFocus` | Whether `Tab` will move focus out of the editor.
`editorHasSelection` | Text is selected in the editor.
`editorHasMultipleSelections` | Multiple regions of text are selected (multiple cursors).
`editorReadonly` | The editor is read only.
`editorLangId` | True when the editor's associated [language ID](https://code.visualstudio.com/docs/languages/identifiers) matches.<br>Example: `"editorLangId == typescript"`.
`isInDiffEditor` | The active editor is a difference editor.
`isInEmbeddedEditor` | True when the focus is inside an embedded editor.
**Operating system contexts** |
`isLinux` | True when the OS is Linux.
`isMac` | True when the OS is macOS.
`isWindows` | True when the OS is Windows.
`isChromeOS` | True when accessing the editor from a web browser on ChromeOS.
`isWeb` | True when accessing the editor from the Web.
**List contexts** |
`listFocus` | A list has focus.
`listSupportsMultiselect` | A list supports multi select.
`listHasSelectionOrFocus` | A list has selection or focus.
`listDoubleSelection` | A list has a selection of 2 elements.
`listMultiSelection` | A list has a selection of multiple elements.
**Mode contexts** |
`inSnippetMode` | The editor is in snippet mode.
`inQuickOpen` | The Quick Open dropdown has focus.
**Resource contexts** |
`resourceScheme` | True when the resource Uri scheme matches.<br>Example: `"resourceScheme == file"`
`resourceFilename` | True when the Explorer or editor filename matches.<br>Example: `"resourceFilename == gulpfile.js"`
`resourceExtname` | True when the Explorer or editor filename extension matches.<br>Example: `"resourceExtname == .js"`
`resourceDirname` | True when the Explorer or editor's resource absolute folder path matches.<br>Example: `"resourceDirname == /users/alice/project/src"`
`resourcePath` | True when the Explorer or editor's resource absolute path matches.<br>Example: `"resourcePath == /users/alice/project/gulpfile.js"`
`resourceLangId` | True when the Explorer or editor title [language ID](https://code.visualstudio.com/docs/languages/identifiers) matches.<br>Example: `"resourceLangId == markdown"`
`isFileSystemResource` | True when the Explorer or editor file is a file system resource that can be handled from a file system provider.
`resourceSet` | True when an Explorer or editor file is set.
`resource` | The full Uri of the Explorer or editor file.
**Explorer contexts** |
`explorerViewletVisible` | True if Explorer view is visible.
`explorerViewletFocus` | True if Explorer view has keyboard focus.
`filesExplorerFocus` | True if File Explorer section has keyboard focus.
`openEditorsFocus` | True if OPEN EDITORS section has keyboard focus.
`explorerResourceIsFolder` | True if a folder is selected in the Explorer.
**Source control contexts** |
`scmProvider` | True when the Source Control provider ID matches.<br>Example: `"scmProvider == git"`.
`scmResourceGroup` | True when the Source Control resource group ID matches.<br>Example: `"scmResourceGroup == merge"`.
`originalResourceScheme` | True when the original resource scheme in a Quick Diff editor matches.<br>Example: `"originalResourceScheme == git"`.
**Editor widget contexts** |
`findWidgetVisible` | Editor Find widget is visible.
`suggestWidgetVisible` | Suggestion widget (IntelliSense) is visible.
`suggestWidgetMultipleSuggestions` | Multiple suggestions are displayed.
`hasOtherSuggestions` | An accepted tab completion has alternative suggestions that you can cycle through.
`hasSnippetCompletions` | A matching snippet completion is available when `editor.tabCompletion` is set to `onlySnippets`.
`inlineSuggestionVisible` | True when an inline suggestion (ghost text) is visible.
`inlineSuggestionHasIndentation` | True when the inline suggestion starts with whitespace indentation.
`renameInputVisible` | Rename input text box is visible.
`referenceSearchVisible` | Peek References peek window is open.
`inReferenceSearchEditor` | The Peek References peek window editor has focus.
`config.editor.stablePeek` | Keep peek editors open (controlled by `editor.stablePeek` setting).
`codeActionMenuVisible` | Code Action menu is visible.
`parameterHintsVisible` | Parameter hints are visible (controlled by `editor.parameterHints.enabled` setting).
`parameterHintsMultipleSignatures` | Multiple parameter hints are displayed.
**Debugger contexts** |
`debuggersAvailable` | An appropriate debugger extension is available.
`inDebugMode` | A debug session is running.
`debugState` | Active debugger state.<br>Possible values are `inactive`, `initializing`, `stopped`, `running`.
`debugType` | True when debug type matches.<br>Example: `"debugType == 'node'"`.
`inDebugRepl` | Focus is in the Debug Console REPL.
**Integrated terminal contexts** |
`terminalFocus` | An integrated terminal has focus.
`terminalIsOpen` | An integrated terminal is opened.
**Task execution contexts** |
`shellExecutionSupported` | True when VS Code can run `ShellExecution` tasks.
`processExecutionSupported` | True when VS Code can run `ProcessExecution` tasks.
`customExecutionSupported` | True when VS Code can run `CustomExecution` tasks.
**Timeline view contexts** |
`timelineFollowActiveEditor` | True if the Timeline view is following the active editor.
`timelineForWorkspace` | True when the Timeline view shows the whole workspace's history rather than a file or folder timeline. See [Workspace timeline providers](extension-guides.md#provide-workspace-history).
**Timeline view item contexts** |
`timelineItem` | The item's `TimelineItem.contextValue`, used to target [Timeline item actions](extension-guides.md#add-timeline-actions).<br>Example: `"timelineItem == saveHistoryEntry"`.
**Extension contexts** |
`extension` | True when the extension's ID matches.<br>Example: `"extension == eamodio.gitlens"`.
`extensionStatus` | True when the extension is installed.<br>Example: `"extensionStatus == installed"`.
`extensionHasConfiguration` | True if the extension has configuration.
**Testing contexts** |
`testId` | True when the current Testing item ID matches.
`controllerId` | True when the current Testing controller ID matches.
`testing.testItemHasUri` | True when the current Testing item is associated with a URI.
**Workspace contexts** |
`virtualWorkspace` | True when the current workspace uses a virtual file system.
`isWorkspaceTrusted` | True when the current workspace is trusted.
**Global UI contexts** |
`notificationFocus` | Notification has keyboard focus.
`notificationCenterVisible` | Notification Center is visible at the bottom right of VS Code.
`notificationToastsVisible` | Notification toast is visible at the bottom right of VS Code.
`searchViewletVisible` | Search view is open.
`sideBarVisible` | Side Bar is displayed.
`sideBarFocus` | Side Bar has focus.
`panelFocus` | Panel has focus.
`inZenMode` | Window is in Zen Mode.
`isCenteredLayout` | Editor is in centered layout mode.
`workbenchState` | Can be `empty`, `folder` (1 folder), or `workspace`.
`workspaceFolderCount` | Count of workspace folders.
`replaceActive` | Search view Replace text box is open.
`view` | For `view/title` and `view/item/context`, the view to display the command in.<br>Example: `"view == myViewsExplorerID"`.
`viewItem` | For `view/item/context`, the `contextValue` from the tree item.<br>Example:  `"viewItem == someContextValue"`.
`webviewId` | For `webview/context`, the webview ID to display the command in.<br>Example: `"webviewId == catCoding"`.
`webviewSection` | For `webview/context`, the section of the webview to display the command in.<br>Example: `"webviewSection == 'editor'"`.
`isFullscreen` | True when window is in fullscreen.
`focusedView` | The identifier of the currently focused view.
`canNavigateBack` | True if it is possible to navigate back.
`canNavigateForward` | True if it is possible to navigate forward.
`canNavigateToLastEditLocation` | True if it is possible to navigate to the last edit location.
**Global Editor UI contexts** |
`textCompareEditorVisible` | At least one diff (compare) editor is visible.
`textCompareEditorActive` | A diff (compare) editor is active.
`editorIsOpen` | True if one editor is open.
`groupEditorsCount` | Number of editors in a group.
`activeEditorGroupEmpty` | True if the active editor group has no editors.
`activeEditorGroupIndex` | A number starting from `1` reflecting the position of an editor group in the editor grid.<br>The group with index `1` will be the first in the top-left corner.
`activeEditorGroupLast` | Will be `true` for the last editor group in the editor grid.
`multipleEditorGroups` | True when multiple editor groups are present.
`activeEditor` | The identifier of the active editor in a group.
`activeEditorIsDirty` | True when the active editor in a group is dirty.
`activeEditorIsNotPreview` | True when the active editor in a group is not in preview mode.
`activeEditorIsPinned` | True when the active editor in a group is pinned.
`inSearchEditor` | True when focus is inside a search editor.
`activeWebviewPanelId` | The view type of the currently active [webview panel](extension-guides.md#webview-api); this matches the first argument to `window.createWebviewPanel`. See [editor title actions](extension-guides.md#editor-title-actions).
`activeCustomEditorId` | The id of the currently active [custom editor](extension-guides.md#custom-editor-api).
**Configuration settings contexts** |
`config.editor.minimap.enabled` | True when the setting `editor.minimap.enabled` is `true`.

>**Note**: You can use any user or workspace setting that evaluates to a boolean here with the prefix `"config."`.

## Visible/focused view when clause context

You can have a when clause that checks if a specific [View](ux-guidelines.md#views) is visible or focused.

Context name  | True when
------------- | ----------
`view.${viewId}.visible` | True when specific view is visible.<br>Example: `"view.workbench.explorer.fileView.visible"`
`focusedView` | True when specific view is focused.<br>Example: `"focusedView == 'workbench.explorer.fileView'"`

View identifiers:

* `workbench.explorer.fileView` - File Explorer
* `workbench.explorer.openEditorsView` - Open Editors
* `outline` - Outline view
* `timeline` - Timeline view
* `workbench.scm` - Source Control
* `workbench.scm.repositories` - Source Control Repositories
* `workbench.debug.variablesView` - Variables
* `workbench.debug.watchExpressionsView` - Watch
* `workbench.debug.callStackView` - Call Stack
* `workbench.debug.loadedScriptsView` - Loaded Scripts
* `workbench.debug.breakPointsView` - Breakpoints
* `workbench.debug.disassemblyView` - Disassembly
* `workbench.views.extensions.installed` - Installed extensions
* `extensions.recommendedList` - Recommended extensions
* `workbench.panel.markers.view` - Problems
* `workbench.panel.output` - Output
* `workbench.panel.repl.view` - Debug Console
* `terminal` - Integrated Terminal
* `workbench.panel.comments` - Comments

## Visible view container when clause context

You can have a when clause that checks if a specific [View Container](ux-guidelines.md#view-containers) is visible

Context name      | True when
----------------- | ----------
`activeViewlet`   | True when view container is visible in the sidebar.<br>Example: `"activeViewlet == 'workbench.view.explorer'"`
`activePanel`     | True when view container is visible in the panel.<br>Example: `"activePanel == 'workbench.panel.output'"`
`activeAuxiliary` | True when view container is visible in the secondary sidebar.<br>Example: `"activeAuxiliary == 'workbench.view.debug'"`

View container identifiers:

* `workbench.view.explorer` - File Explorer
* `workbench.view.search` - Search
* `workbench.view.scm` - Source Control
* `workbench.view.debug` - Run
* `workbench.view.extensions` - Extensions
* `workbench.panel.markers` - Problems
* `workbench.panel.output` - Output
* `workbench.panel.repl` - Debug Console
* `terminal` - Integrated Terminal
* `workbench.panel.comments` - Comments

If you want a when clause that is enabled only when a specific view container has focus, use `sideBarFocus` or `panelFocus` or `auxiliaryBarFocus` in combination with `activeViewlet` or `activePanel` or `activeAuxiliary` context keys.

For example, the when clause below is true only when the File Explorer has focus:

```json
"sideBarFocus && activeViewlet == 'workbench.view.explorer'"
```

## Check a setting in a when clause

In a when clause, you can reference a configuration (setting) value by prefixing it with `config.`, for example `config.editor.tabCompletion` or `config.breadcrumbs.enabled`.

## Add a custom when clause context

If you are authoring your own VS Code extension and need to enable/disable commands, menus, or views using a when clause context and none of the existing keys suit your needs, you can add your own context key with the `setContext` command.

The first example below sets the key `myExtension.showMyCommand` to true, which you can use in enablement of commands or with the `when` property. The second example stores a value that you could use with a when clause to check if the number of cool open things is greater than 2.

```js
vscode.commands.executeCommand('setContext', 'myExtension.showMyCommand', true);

vscode.commands.executeCommand('setContext', 'myExtension.numberOfCoolOpenThings', 4);
```

## Inspect Context Keys utility

If you would like to see all currently active context keys at runtime, you can use the **Developer: Inspect Context Keys** command from the Command Palette (`workbench.action.showCommands`). **Inspect Context Keys** will display context keys and their values in the VS Code Developer Tools **Console** tab (**Help** > **Toggle Developer Tools**).

When you run **Developer: Inspect Context Keys**, your cursor will highlight elements in the VS Code UI and when you click on an element, the current context keys and their states will be output as an object to the Console.

The list of active context keys is extensive and may contain [custom context keys](#add-a-custom-when-clause-context) from extensions you have installed.

>**Note**: Some context keys are for VS Code internal use and may change in the future.

# Theme Color

You can customize your active Visual Studio Code [color theme](https://code.visualstudio.com/docs/configure/themes) with the `workbench.colorCustomizations` user [setting](https://code.visualstudio.com/docs/configure/settings).

```json
{
  "workbench.colorCustomizations": {
    "activityBar.background": "#00AA00"
  }
}
```

**Note**: If you want to use an existing color theme, see [Color Themes](https://code.visualstudio.com/docs/configure/themes) where you'll learn how to set the active color theme through the **Preferences: Color Theme** dropdown (`workbench.action.selectTheme`).

Theme colors are available as CSS variables in [webviews](extension-guides.md#webview-api), and [an extension](https://marketplace.visualstudio.com/items?itemName=connor4312.css-theme-completions) is available which provides IntelliSense for them.

## Color formats

Color values can be defined in the RGB color model with an alpha channel for transparency. As format, the following hexadecimal notations are supported: `#RGB`, `#RGBA`, `#RRGGBB` and `#RRGGBBAA`. R (red), G (green), B (blue), and A (alpha) are hexadecimal characters (0-9, a-f or A-F). The three-digit notation (`#RGB`) is a shorter version of the six-digit form (`#RRGGBB`) and the four-digit RGB notation (`#RGBA`) is a shorter version of the eight-digit form (`#RRGGBBAA`). For example `#e35f` is the same color as `#ee3355ff`.

If no alpha value is defined, it defaults to `ff` (opaque, no transparency). If alpha is set to `00`, the color is fully transparent.

Some colors should not be opaque in order to not cover other annotations. Check the color descriptions to see to which colors this applies.

## Contrast colors

The contrast colors are typically only set for high contrast themes. If set, they add an additional border around items across the UI to increase the contrast.

- `contrastActiveBorder`: An extra border around active elements to separate them from others for greater contrast.
- `contrastBorder`: An extra border around elements to separate them from others for greater contrast.

## Base colors

- `focusBorder`: Overall border color for focused elements. This color is only used if not overridden by a component.
- `foreground`: Overall foreground color. This color is only used if not overridden by a component.
- `disabledForeground`: Overall foreground for disabled elements. This color is only used if not overridden by a component.
- `widget.border`: Border color of widgets such as Find/Replace inside the editor.
- `widget.shadow`: Shadow color of widgets such as Find/Replace inside the editor.
- `selection.background`: Background color of text selections in the workbench (for input fields or text areas, does not apply to selections within the editor and the terminal).
- `descriptionForeground`: Foreground color for description text providing additional information, for example for a label.
- `errorForeground`: Overall foreground color for error messages (this color is only used if not overridden by a component).
- `icon.foreground`: The default color for icons in the workbench.
- `sash.hoverBorder`: The hover border color for draggable sashes.

## Window border

The theme colors for VS Code window border.

- `window.activeBorder`: Border color for the active (focused) window.
- `window.inactiveBorder`: Border color for the inactive (unfocused) windows.

The window border colors are only supported on macOS and Linux (not Windows) and only when the custom title bar is enabled (`"window.titleBarStyle": "custom"`).

## Modern UI colors

These colors customize workbench surfaces and controls when the modern UI is enabled.

- `surface.background`: Background color of framed container surfaces ("cards"), such as the floating workbench panels in the modern layout.
- `surface.foreground`: Foreground color of framed container surfaces ("cards"), such as the floating workbench panels in the modern layout.
- `surface.border`: Border color of framed container surfaces ("cards"), such as the floating workbench panels in the modern layout.
- `editor.border`: Border color of the editor surface in the modern layout.
- `modernPanel.border`: Border color of the panel surface when the modern UI is enabled.
- `modernSash.gripForeground`: Color of the grip handles marking the resizable boundaries between workbench parts when the modern UI is enabled.
- `modernTab.activeBackground`: Background color of active tabs when the modern tab style is enabled.
- `modernTab.activeForeground`: Foreground color of active tabs when the modern tab style is enabled.
- `modernTab.hoverBackground`: Background color of tabs when hovering and the modern tab style is enabled.
- `modernTab.hoverForeground`: Foreground color of tabs when hovering and the modern tab style is enabled.
- `modernEditorTab.activeBackground`: Background color of active editor tabs when the modern tab style is enabled.
- `modernEditorTab.activeActionBackground`: Opaque background color of tab actions on active editor tabs when the modern tab style is enabled.
- `modernEditorTab.activeForeground`: Foreground color of active editor tabs when the modern tab style is enabled.
- `modernEditorTab.inactiveBackground`: Background color of inactive editor tabs when the modern tab style is enabled.
- `modernEditorTab.hoverBackground`: Background color of editor tabs when hovering and the modern tab style is enabled.
- `modernEditorTab.hoverActionBackground`: Opaque background color of tab actions on editor tabs when hovering and the modern tab style is enabled.
- `modernEditorTab.hoverForeground`: Foreground color of editor tabs when hovering and the modern tab style is enabled.
- `modernEditorTab.activeHoverBackground`: Background color of active editor tabs when hovering and the modern tab style is enabled.
- `modernEditorTab.activeHoverActionBackground`: Opaque background color of tab actions on active editor tabs when hovering and the modern tab style is enabled.
- `modernEditorTab.selectedActionBackground`: Opaque background color of tab actions on selected editor tabs when the modern tab style is enabled.
- `modernActivityBar.background`: Background color of the Activity Bar in the default side position when the modern UI is enabled.
- `modernActivityBar.inactiveBackground`: Background color of the Activity Bar in an inactive window when it is in the default side position and the modern UI is enabled.
- `modernActivityBarItem.activeBackground`: Background color of active Activity Bar items in the default side position when the modern UI is enabled.
- `modernActivityBarItem.activeForeground`: Foreground color of active Activity Bar items in the default side position when the modern UI is enabled.
- `modernActivityBarItem.hoverBackground`: Background color of Activity Bar items in the default side position when hovering and the modern UI is enabled.
- `modernActivityBarItem.hoverForeground`: Foreground color of Activity Bar items in the default side position when hovering and the modern UI is enabled.
- `modernActivityBar.border`: Border color of the Activity Bar in the default side position when the modern UI is enabled.
- `modernUI.shellBackground`: Background color of the shell visible around floating workbench surfaces when the modern UI is enabled.
- `modernUI.inactiveShellBackground`: Background color of the shell visible around floating workbench surfaces when the window is inactive and the modern UI is enabled.

## Text colors

Colors inside a text document, such as the welcome page.

- `textBlockQuote.background`: Background color for block quotes in text.
- `textBlockQuote.border`: Border color for block quotes in text.
- `textCodeBlock.background`: Background color for code blocks in text.
- `textLink.activeForeground`: Foreground color for links in text when clicked on and on mouse hover.
- `textLink.foreground`: Foreground color for links in text.
- `textPreformat.foreground`: Foreground color for preformatted text segments.
- `textPreformat.background`: Background color for preformatted text segments.
- `textPreformat.border`: Border color for preformatted text segments.
- `textSeparator.foreground`: Color for text separators.

## Action colors

A set of colors to control the interactions with actions across the workbench.

- `toolbar.hoverBackground`: Toolbar background when hovering over actions using the mouse
- `toolbar.hoverOutline`: Toolbar outline when hovering over actions using the mouse
- `toolbar.activeBackground`: Toolbar background when holding the mouse over actions
- `editorActionList.background`: Action List background color.
- `editorActionList.foreground`: Action List foreground color.
- `editorActionList.focusForeground`: Action List foreground color for the focused item.
- `editorActionList.focusBackground`: Action List background color for the focused item.

## Button control

A set of colors for button widgets such as **Open Folder** button in the Explorer of a new window.

- `button.background`: Button background color.
- `button.foreground`: Button foreground color.
- `button.border`: Button border color.
- `button.separator`: Button separator color.
- `button.hoverBackground`: Button background color when hovering.
- `button.secondaryForeground`: Secondary button foreground color.
- `button.secondaryBackground`: Secondary button background color.
- `button.secondaryHoverBackground`: Secondary button background color when hovering.
- `button.secondaryBorder`: Secondary button border color.
- `checkbox.background`: Background color of checkbox widget.
- `checkbox.foreground`: Foreground color of checkbox widget.
- `checkbox.disabled.background`: Background of a disabled checkbox.
- `checkbox.disabled.foreground`: Foreground of a disabled checkbox.
- `checkbox.border`: Border color of checkbox widget.
- `checkbox.selectBackground`: Background color of checkbox widget when the element it's in is selected.
- `checkbox.selectBorder`: Border color of checkbox widget when the element it's in is selected.
- `radio.activeForeground`: Foreground color of active radio option.
- `radio.activeBackground`: Background color of active radio option.
- `radio.activeBorder`: Border color of the active radio option.
- `radio.inactiveForeground`: Foreground color of inactive radio option.
- `radio.inactiveBackground`: Background color of inactive radio option.
- `radio.inactiveBorder`: Border color of the inactive radio option.
- `radio.inactiveHoverBackground`: Background color of inactive active radio option when hovering.

## Dropdown control

A set of colors for all Dropdown widgets such as in the Integrated Terminal or the Output panel. Note that the
Dropdown control is not used on macOS currently.

- `dropdown.background`: Dropdown background.
- `dropdown.listBackground`: Dropdown list background.
- `dropdown.border`: Dropdown border.
- `dropdown.foreground`: Dropdown foreground.

## Input control

Colors for input controls such as in the Search view or the Find/Replace dialog.

- `input.background`: Input box background.
- `input.border`: Input box border.
- `input.foreground`: Input box foreground.
- `input.placeholderForeground`: Input box foreground color for placeholder text.
- `inputOption.activeBackground`: Background color of activated options in input fields.
- `inputOption.activeBorder`: Border color of activated options in input fields.
- `inputOption.activeForeground`: Foreground color of activated options in input fields.
- `inputOption.hoverBackground`: Background color of activated options in input fields.
- `inputValidation.errorBackground`: Input validation background color for error severity.
- `inputValidation.errorForeground`: Input validation foreground color for error severity.
- `inputValidation.errorBorder`: Input validation border color for error severity.
- `inputValidation.infoBackground`: Input validation background color for information severity.
- `inputValidation.infoForeground`: Input validation foreground color for information severity.
- `inputValidation.infoBorder`: Input validation border color for information severity.
- `inputValidation.warningBackground`: Input validation background color for information warning.
- `inputValidation.warningForeground`: Input validation foreground color for warning severity.
- `inputValidation.warningBorder`: Input validation border color for warning severity.

## Scrollbar control

- `scrollbar.background`: Scrollbar track background color.
- `scrollbar.shadow`: Scrollbar slider shadow to indicate that the view is scrolled.
- `scrollbarSlider.activeBackground`: Scrollbar slider background color when clicked on.
- `scrollbarSlider.background`: Scrollbar slider background color.
- `scrollbarSlider.hoverBackground`: Scrollbar slider background color when hovering.

## Badge

Badges are small information labels, for example, search results count.

- `badge.foreground`: Badge foreground color.
- `badge.background`: Badge background color.

## Progress bar

- `progressBar.background`: Background color of the progress bar shown for long running operations.

## Lists and trees

Colors for list and trees like the File Explorer. An active list/tree has keyboard focus, an inactive does not.

- `list.activeSelectionBackground`: List/Tree background color for the selected item when the list/tree is active.
- `list.activeSelectionForeground`: List/Tree foreground color for the selected item when the list/tree is active.
- `list.activeSelectionIconForeground`: List/Tree icon foreground color for the selected item when the list/tree is active. An active list/tree has keyboard focus, an inactive does not.
- `list.dropBackground`: List/Tree drag and drop background when moving items around using the mouse.
- `list.focusBackground`: List/Tree background color for the focused item when the list/tree is active.
- `list.focusForeground`: List/Tree foreground color for the focused item when the list/tree is active. An active list/tree has keyboard focus, an inactive does not.
- `list.focusHighlightForeground`: List/Tree foreground color of the match highlights on actively focused items when searching inside the list/tree.
- `list.focusOutline`: List/Tree outline color for the focused item when the list/tree is active. An active list/tree has keyboard focus, an inactive does not.
- `list.focusAndSelectionOutline`: List/Tree outline color for the focused item when the list/tree is active and selected. An active list/tree has keyboard focus, an inactive does not.
- `list.highlightForeground`: List/Tree foreground color of the match highlights when searching inside the list/tree.
- `list.hoverBackground`: List/Tree background when hovering over items using the mouse.
- `list.hoverForeground`: List/Tree foreground when hovering over items using the mouse.
- `list.inactiveSelectionBackground`: List/Tree background color for the selected item when the list/tree is inactive.
- `list.inactiveSelectionForeground`: List/Tree foreground color for the selected item when the list/tree is inactive. An active list/tree has keyboard focus, an inactive does not.
- `list.inactiveSelectionIconForeground`: List/Tree icon foreground color for the selected item when the list/tree is inactive. An active list/tree has keyboard focus, an inactive does not.
- `list.inactiveFocusBackground`: List background color for the focused item when the list is inactive. An active list has keyboard focus, an inactive does not. Currently only supported in lists.
- `list.inactiveFocusOutline`: List/Tree outline color for the focused item when the list/tree is inactive. An active list/tree has keyboard focus, an inactive does not.
- `list.invalidItemForeground`: List/Tree foreground color for invalid items, for example an unresolved root in explorer.
- `list.errorForeground`: Foreground color of list items containing errors.
- `list.warningForeground`: Foreground color of list items containing warnings.
- `listFilterWidget.background`: List/Tree Filter background color of typed text when searching inside the list/tree.
- `listFilterWidget.outline`: List/Tree Filter Widget's outline color of typed text when searching inside the list/tree.
- `listFilterWidget.noMatchesOutline`: List/Tree Filter Widget's outline color when no match is found of typed text when searching inside the list/tree.
- `listFilterWidget.shadow`: Shadow color of the type filter widget in lists and tree.
- `list.filterMatchBackground`: Background color of the filtered matches in lists and trees.
- `list.filterMatchBorder`: Border color of the filtered matches in lists and trees.
- `list.deemphasizedForeground`: List/Tree foreground color for items that are deemphasized.
- `list.dropBetweenBackground`: List/Tree drag and drop border color when moving items between items when using the mouse.
- `tree.indentGuidesStroke`: Tree Widget's stroke color for indent guides.
- `tree.inactiveIndentGuidesStroke`: Tree stroke color for the indentation guides that are not active.
- `tree.tableColumnsBorder`: Tree stroke color for the indentation guides.
- `tree.tableOddRowsBackground`: Background color for odd table rows.

## Activity Bar

The Activity Bar is usually displayed either on the far left or right of the workbench and allows fast switching between views of the Side Bar.

- `activityBar.background`: Activity Bar background color.
- `activityBar.dropBorder`: Drag and drop feedback color for the activity bar items. The activity bar is showing on the far left or right and lets you switch between views of the side bar.
- `activityBar.foreground`: Activity Bar foreground color (for example used for the icons).
- `activityBar.inactiveForeground`: Activity Bar item foreground color when it is inactive.
- `activityBar.border`: Activity Bar border color with the Side Bar.
- `activityBarBadge.background`: Activity notification badge background color.
- `activityBarBadge.foreground`: Activity notification badge foreground color.
- `activityBar.activeBorder`: Activity Bar active indicator border color.
- `activityBar.activeBackground`: Activity Bar optional background color for the active element.
- `activityBar.activeFocusBorder`: Activity bar focus border color for the active item.
- `activityBarTop.foreground`: Active foreground color of the item in the Activity bar when it is on top. The Activity Bar lets you switch between views of the side bar.
- `activityBarTop.activeBorder`: Focus border color for the active item in the Activity bar when it is on top. The Activity Bar lets you switch between views of the side bar.
- `activityBarTop.inactiveForeground`: Inactive foreground color of the item in the Activity bar when it is on top. The Activity Bar lets you switch between views of the side bar.
- `activityBarTop.dropBorder`: Drag and drop feedback color for the items in the Activity bar when it is on top. The Activity Bar lets you switch between views of the side bar.
- `activityBarTop.background`: Background color of the activity bar when set to top / bottom.
- `activityBarTop.activeBackground`: Background color for the active item in the Activity bar when it is on top / bottom. The Activity Bar lets you switch between views of the side bar.
- `activityWarningBadge.foreground`: Foreground color of the warning activity badge
- `activityWarningBadge.background`: Background color of the warning activity badge
- `activityErrorBadge.foreground`: Foreground color of the error activity badge
- `activityErrorBadge.background`: Background color of the error activity badge

## Profiles

- `profileBadge.background`: Profile badge background color. The profile badge shows on top of the settings gear icon in the activity bar.
- `profileBadge.foreground`: Profile badge foreground color. The profile badge shows on top of the settings gear icon in the activity bar.
- `profiles.sashBorder`: The color of the Profiles editor splitview sash border.

## Side Bar

The Side Bar contains views like the Explorer and Search.

- `sideBar.background`: Side Bar background color.
- `sideBar.foreground`: Side Bar foreground color. The Side Bar is the container for views like Explorer and Search.
- `sideBar.border`: Side Bar border color on the side separating the editor.
- `sideBar.dropBackground`: Drag and drop feedback color for the side bar sections. The color should have transparency so that the side bar sections can still shine through.

- `sideBarTitle.foreground`: Side Bar title foreground color.
- `sideBarSectionHeader.background`: Side Bar section header background color.
- `sideBarSectionHeader.foreground`: Side Bar section header foreground color.
- `sideBarSectionHeader.border`: Side bar section header border color.
- `sideBarActivityBarTop.border`: Border color between the activity bar at the top/bottom and the views.
- `sideBarTitle.background`: Side bar title background color. The side bar is the container for views like explorer and search.
- `sideBarTitle.border`: Side bar title border color on the bottom, separating the title from the views. The side bar is the container for views like explorer and search.
- `sideBarStickyScroll.background`: Background color of sticky scroll in the side bar.
- `sideBarStickyScroll.border`: Border color of sticky scroll in the side bar.
- `sideBarStickyScroll.shadow`: Shadow color of sticky scroll in the side bar.

## Minimap

The Minimap shows a minified version of the current file.

- `minimap.findMatchHighlight`: Highlight color for matches from search within files.
- `minimap.selectionHighlight`: Highlight color for the editor selection.
- `minimap.errorHighlight`: Highlight color for errors within the editor.
- `minimap.warningHighlight`: Highlight color for warnings within the editor.
- `minimap.background`: Minimap background color.
- `minimap.selectionOccurrenceHighlight`: Minimap marker color for repeating editor selections.
- `minimap.foregroundOpacity`: Opacity of foreground elements rendered in the minimap. For example, "#000000c0" will render the elements with 75% opacity.
- `minimap.infoHighlight`: Minimap marker color for infos.
- `minimap.chatEditHighlight`: Color of pending edit regions in the minimap.

- `minimapSlider.background`: Minimap slider background color.
- `minimapSlider.hoverBackground`: Minimap slider background color when hovering.
- `minimapSlider.activeBackground`: Minimap slider background color when clicked on.

- `minimapGutter.addedBackground`: Minimap gutter color for added content.
- `minimapGutter.modifiedBackground`: Minimap gutter color for modified content.
- `minimapGutter.deletedBackground`: Minimap gutter color for deleted content.
- `editorMinimap.inlineChatInserted`: Minimap marker color for inline chat inserted content.

## Editor Groups & Tabs

Editor Groups are the containers of editors. There can be many editor groups. A Tab is the container of an editor. Multiple Tabs can be opened in one editor group.

- `editorGroup.border`: Color to separate multiple editor groups from each other.

- `editorGroup.dropBackground`: Background color when dragging editors around.

- `editorGroupHeader.noTabsBackground`: Background color of the editor group title header when using single Tab (set `"workbench.editor.showTabs": "single"`).

- `editorGroupHeader.tabsBackground`: Background color of the Tabs container.

- `editorGroupHeader.tabsBorder`: Border color below the editor tabs control when tabs are enabled.

- `editorGroupHeader.border`: Border color between editor group header and editor (below breadcrumbs if enabled).
- `editorGroup.emptyBackground`: Background color of an empty editor group.
- `editorGroup.focusedEmptyBorder`: Border color of an empty editor group that is focused.
- `editorGroup.dropIntoPromptForeground`: Foreground color of text shown over editors when dragging files. This text informs the user that they can hold shift to drop into the editor.
- `editorGroup.dropIntoPromptBackground`: Background color of text shown over editors when dragging files. This text informs the user that they can hold shift to drop into the editor.
- `editorGroup.dropIntoPromptBorder`: Border color of text shown over editors when dragging files. This text informs the user that they can hold shift to drop into the editor.

- `tab.activeBackground`: Active Tab background color in an active group.
- `tab.unfocusedActiveBackground`: Active Tab background color in an inactive editor group.
- `tab.activeForeground`: Active Tab foreground color in an active group.
- `tab.border`: Border to separate Tabs from each other.
- `tab.activeBorder`: Bottom border for the active tab.
- `tab.selectedBorderTop`: Border to the top of a selected tab. Tabs are the containers for editors in the editor area. Multiple tabs can be opened in one editor group. There can be multiple editor groups.
- `tab.selectedBackground`: Background of a selected tab. Tabs are the containers for editors in the editor area. Multiple tabs can be opened in one editor group. There can be multiple editor groups.
- `tab.selectedForeground`: Foreground of a selected tab. Tabs are the containers for editors in the editor area. Multiple tabs can be opened in one editor group. There can be multiple editor groups.
- `tab.dragAndDropBorder`: Border between tabs to indicate that a tab can be inserted between two tabs. Tabs are the containers for editors in the editor area. Multiple tabs can be opened in one editor group. There can be multiple editor groups.
- `tab.unfocusedActiveBorder`: Bottom border for the active tab in an inactive editor group.
- `tab.activeBorderTop`: Top border for the active tab.
- `tab.unfocusedActiveBorderTop`: Top border for the active tab in an inactive editor group
- `tab.lastPinnedBorder`: Border on the right of the last pinned editor to separate from unpinned editors.
- `tab.inactiveBackground`: Inactive Tab background color.
- `tab.unfocusedInactiveBackground`: Inactive Tab background color in an unfocused group
- `tab.inactiveForeground`: Inactive Tab foreground color in an active group.
- `tab.unfocusedActiveForeground`: Active tab foreground color in an inactive editor group.
- `tab.unfocusedInactiveForeground`: Inactive tab foreground color in an inactive editor group.
- `tab.hoverBackground`: Tab background color when hovering
- `tab.unfocusedHoverBackground`: Tab background color in an unfocused group when hovering
- `tab.hoverForeground`: Tab foreground color when hovering
- `tab.unfocusedHoverForeground`: Tab foreground color in an unfocused group when hovering
- `tab.hoverBorder`: Border to highlight tabs when hovering
- `tab.unfocusedHoverBorder`: Border to highlight tabs in an unfocused group when hovering
- `tab.activeModifiedBorder`: Border on the top of modified (dirty) active tabs in an active group.
- `tab.inactiveModifiedBorder`: Border on the top of modified (dirty) inactive tabs in an active group.
- `tab.unfocusedActiveModifiedBorder`: Border on the top of modified (dirty) active tabs in an unfocused group.
- `tab.unfocusedInactiveModifiedBorder`: Border on the top of modified (dirty) inactive tabs in an unfocused group.
- `editorPane.background`: Background color of the editor pane visible on the left and right side of the centered editor layout.
- `sideBySideEditor.horizontalBorder`: Color to separate two editors from each other when shown side by side in an editor group from top to bottom.
- `sideBySideEditor.verticalBorder`: Color to separate two editors from each other when shown side by side in an editor group from left to right.

## Editor colors

The most prominent editor colors are the token colors used for syntax highlighting and are based on the language grammar installed. These colors are defined by the Color Theme but can also be customized with the `editor.tokenColorCustomizations` setting. See [Customize a Color Theme](https://code.visualstudio.com/docs/configure/themes#_customize-a-color-theme) for details on updating a Color Theme and the available token types.

All other editor colors are listed here:

- `editor.background`: Editor background color.
- `editor.foreground`: Editor default foreground color.
- `editorLineNumber.foreground`: Color of editor line numbers.
- `editorLineNumber.activeForeground`: Color of the active editor line number.
- `editorLineNumber.dimmedForeground`: Color of the final editor line when editor.renderFinalNewline is set to dimmed.
- `editorCursor.background`: The background color of the editor cursor. Allows customizing the color of a character overlapped by a block cursor.
- `editorCursor.foreground`: Color of the editor cursor.
- `editorMultiCursor.primary.foreground`: Color of the primary editor cursor when multiple cursors are present.
- `editorMultiCursor.primary.background`: The background color of the primary editor cursor when multiple cursors are present. Allows customizing the color of a character overlapped by a block cursor.
- `editorMultiCursor.secondary.foreground`: Color of secondary editor cursors when multiple cursors are present.
- `editorMultiCursor.secondary.background`: The background color of secondary editor cursors when multiple cursors are present. Allows customizing the color of a character overlapped by a block cursor.
- `editor.placeholder.foreground`: Foreground color of the placeholder text in the editor.
- `editor.compositionBorder`: The border color for an IME composition.

Selection colors are visible when selecting one or more characters. In addition to the selection also all regions with the same content are highlighted.

- `editor.selectionBackground`: Color of the editor selection.
- `editor.selectionForeground`: Color of the selected text for high contrast.
- `editor.inactiveSelectionBackground`: Color of the selection in an inactive editor. The color must not be opaque so as not to hide underlying decorations.
- `editor.selectionHighlightBackground`: Color for regions with the same content as the selection. The color must not be opaque so as not to hide underlying decorations.
- `editor.selectionHighlightBorder`: Border color for regions with the same content as the selection.

Word highlight colors are visible when the cursor is inside a symbol or a word. Depending on the language support available for the file type, all matching references and declarations are highlighted and read and write accesses get different colors. If document symbol language support is not available, this falls back to word highlighting.

- `editor.wordHighlightBackground`: Background color of a symbol during read-access, for example when reading a variable. The color must not be opaque so as not to hide underlying decorations.
- `editor.wordHighlightBorder`: Border color of a symbol during read-access, for example when reading a variable.
- `editor.wordHighlightStrongBackground`: Background color of a symbol during write-access, for example when writing to a variable. The color must not be opaque so as not to hide underlying decorations.
- `editor.wordHighlightStrongBorder`: Border color of a symbol during write-access, for example when writing to a variable.
- `editor.wordHighlightTextBackground`: Background color of a textual occurrence for a symbol. The color must not be opaque so as not to hide underlying decorations.
- `editor.wordHighlightTextBorder`: Border color of a textual occurrence for a symbol.

Find colors depend on the current find string in the Find/Replace dialog.

- `editor.findMatchBackground`: Color of the current search match.
- `editor.findMatchForeground`: Text color of the current search match.
- `editor.findMatchHighlightForeground`: Foreground color of the other search matches.
- `editor.findMatchHighlightBackground`: Color of the other search matches. The color must not be opaque so as not to hide underlying decorations.
- `editor.findRangeHighlightBackground`: Color the range limiting the search (Enable 'Find in Selection' in the find widget). The color must not be opaque so as not to hide underlying decorations.
- `editor.findMatchBorder`: Border color of the current search match.
- `editor.findMatchHighlightBorder`: Border color of the other search matches.
- `editor.findRangeHighlightBorder`: Border color the range limiting the search (Enable 'Find in Selection' in the find widget).

Search colors are used in the search viewlet's global search results.

- `search.resultsInfoForeground`: Color of the text in the search viewlet's completion message. For example, this color is used in the text that says "`{x} results in {y} files`".

Search Editor colors highlight results in a Search Editor. This can be configured separately from other find matches in order to better differentiate between different classes of match in the same editor.

- `searchEditor.findMatchBackground`: Color of the editor's results.
- `searchEditor.findMatchBorder`: Border color of the editor's results.
- `searchEditor.textInputBorder`: Search editor text input box border.

The hover highlight is shown behind the symbol for which a hover is shown.

- `editor.hoverHighlightBackground`: Highlight below the word for which a hover is shown. The color must not be opaque so as not to hide underlying decorations.

The current line is typically shown as either background highlight or a border (not both).

- `editor.lineHighlightBackground`: Background color for the highlight of line at the cursor position.
- `editor.inactiveLineHighlightBackground`: Background color for the highlight of line at the cursor position when the editor is not focused.
- `editor.lineHighlightBorder`: Background color for the border around the line at the cursor position.

The color for unicode highlights

- `editorUnicodeHighlight.border`: Border color used to highlight unicode characters.
- `editorUnicodeHighlight.background`: Background color used to highlight unicode characters.

The link color is visible when clicking on a link.

- `editorLink.activeForeground`: Color of active links.

The range highlight is visible when selecting a search result.

- `editor.rangeHighlightBackground`: Background color of highlighted ranges, used by Quick Open, Symbol in File and Find features. The color must not be opaque so as not to hide underlying decorations.
- `editor.rangeHighlightBorder`: Background color of the border around highlighted ranges.

The symbol highlight is visible when navigating to a symbol via a command such as **Go to Definition**.

- `editor.symbolHighlightBackground`: Background color of highlighted symbol. The color must not be opaque so as not to hide underlying decorations.
- `editor.symbolHighlightBorder`: Background color of the border around highlighted symbols.

To see the editor white spaces, enable **Toggle Render Whitespace**.

- `editorWhitespace.foreground`: Color of whitespace characters in the editor.

To see the editor indent guides, set `"editor.guides.indentation": true` and `"editor.guides.highlightActiveIndentation": true`.

- `editorIndentGuide.background`: Color of the editor indentation guides.
- `editorIndentGuide.background1`: Color of the editor indentation guides (1).
- `editorIndentGuide.background2`: Color of the editor indentation guides (2).
- `editorIndentGuide.background3`: Color of the editor indentation guides (3).
- `editorIndentGuide.background4`: Color of the editor indentation guides (4).
- `editorIndentGuide.background5`: Color of the editor indentation guides (5).
- `editorIndentGuide.background6`: Color of the editor indentation guides (6).
- `editorIndentGuide.activeBackground`: Color of the active editor indentation guide.
- `editorIndentGuide.activeBackground1`: Color of the active editor indentation guides (1).
- `editorIndentGuide.activeBackground2`: Color of the active editor indentation guides (2).
- `editorIndentGuide.activeBackground3`: Color of the active editor indentation guides (3).
- `editorIndentGuide.activeBackground4`: Color of the active editor indentation guides (4).
- `editorIndentGuide.activeBackground5`: Color of the active editor indentation guides (5).
- `editorIndentGuide.activeBackground6`: Color of the active editor indentation guides (6).

To see the editor inline hints, set `"editor.inlineSuggest.enabled": true`.

- `editorInlayHint.background`: Background color of inline hints.
- `editorInlayHint.foreground`: Foreground color of inline hints.
- `editorInlayHint.typeForeground`: Foreground color of inline hints for types
- `editorInlayHint.typeBackground`: Background color of inline hints for types
- `editorInlayHint.parameterForeground`: Foreground color of inline hints for parameters
- `editorInlayHint.parameterBackground`: Background color of inline hints for parameters

To see editor rulers, define their location with `"editor.rulers"`

- `editorRuler.foreground`: Color of the editor rulers.

- `editor.linkedEditingBackground`: Background color when the editor is in linked editing mode.

CodeLens:

- `editorCodeLens.foreground`: Foreground color of an editor CodeLens.

Lightbulb:

- `editorLightBulb.foreground`: The color used for the lightbulb actions icon.
- `editorLightBulbAutoFix.foreground`: The color used for the lightbulb auto fix actions icon.
- `editorLightBulbAi.foreground`: The color used for the lightbulb AI icon.

Bracket matches:

- `editorBracketMatch.background`: Background color behind matching brackets.
- `editorBracketMatch.border`: Color for matching brackets boxes.
- `editorBracketMatch.foreground`: Foreground color for matching brackets.

Bracket pair colorization:

- `editorBracketHighlight.foreground1`: Foreground color of brackets (1). Requires enabling bracket pair colorization.
- `editorBracketHighlight.foreground2`: Foreground color of brackets (2). Requires enabling bracket pair colorization.
- `editorBracketHighlight.foreground3`: Foreground color of brackets (3). Requires enabling bracket pair colorization.
- `editorBracketHighlight.foreground4`: Foreground color of brackets (4). Requires enabling bracket pair colorization.
- `editorBracketHighlight.foreground5`: Foreground color of brackets (5). Requires enabling bracket pair colorization.
- `editorBracketHighlight.foreground6`: Foreground color of brackets (6). Requires enabling bracket pair colorization.
- `editorBracketHighlight.unexpectedBracket.foreground`: Foreground color of unexpected brackets.

Bracket pair guides:

- `editorBracketPairGuide.activeBackground1`: Background color of active bracket pair guides (1). Requires enabling bracket pair guides.
- `editorBracketPairGuide.activeBackground2`: Background color of active bracket pair guides (2). Requires enabling bracket pair guides.
- `editorBracketPairGuide.activeBackground3`: Background color of active bracket pair guides (3). Requires enabling bracket pair guides.
- `editorBracketPairGuide.activeBackground4`: Background color of active bracket pair guides (4). Requires enabling bracket pair guides.
- `editorBracketPairGuide.activeBackground5`: Background color of active bracket pair guides (5). Requires enabling bracket pair guides.
- `editorBracketPairGuide.activeBackground6`: Background color of active bracket pair guides (6). Requires enabling bracket pair guides.

- `editorBracketPairGuide.background1`: Background color of inactive bracket pair guides (1). Requires enabling bracket pair guides.
- `editorBracketPairGuide.background2`: Background color of inactive bracket pair guides (2). Requires enabling bracket pair guides.
- `editorBracketPairGuide.background3`: Background color of inactive bracket pair guides (3). Requires enabling bracket pair guides.
- `editorBracketPairGuide.background4`: Background color of inactive bracket pair guides (4). Requires enabling bracket pair guides.
- `editorBracketPairGuide.background5`: Background color of inactive bracket pair guides (5). Requires enabling bracket pair guides.
- `editorBracketPairGuide.background6`: Background color of inactive bracket pair guides (6). Requires enabling bracket pair guides.

Folding:

- `editor.foldBackground`: Background color for folded ranges. The color must not be opaque so as not to hide underlying decorations.
- `editor.foldPlaceholderForeground`: Color of the collapsed text after the first line of a folded range.

Overview ruler:

This ruler is located beneath the scroll bar on the right edge of the editor and gives an overview of the decorations in the editor.

- `editorOverviewRuler.background`: Background color of the editor overview ruler. Only used when the minimap is enabled and placed on the right side of the editor.
- `editorOverviewRuler.border`: Color of the overview ruler border.
- `editorOverviewRuler.findMatchForeground`: Overview ruler marker color for find matches. The color must not be opaque so as not to hide underlying decorations.
- `editorOverviewRuler.rangeHighlightForeground`: Overview ruler marker color for highlighted ranges, like by the Quick Open, Symbol in File and Find features. The color must not be opaque so as not to hide underlying decorations.
- `editorOverviewRuler.selectionHighlightForeground`: Overview ruler marker color for selection highlights. The color must not be opaque so as not to hide underlying decorations.
- `editorOverviewRuler.wordHighlightForeground`: Overview ruler marker color for symbol highlights. The color must not be opaque so as not to hide underlying decorations.
- `editorOverviewRuler.wordHighlightStrongForeground`: Overview ruler marker color for write-access symbol highlights. The color must not be opaque so as not to hide underlying decorations.
- `editorOverviewRuler.wordHighlightTextForeground`: Overview ruler marker color of a textual occurrence for a symbol. The color must not be opaque so as not to hide underlying decorations.
- `editorOverviewRuler.modifiedForeground`: Overview ruler marker color for modified content.
- `editorOverviewRuler.addedForeground`: Overview ruler marker color for added content.
- `editorOverviewRuler.deletedForeground`: Overview ruler marker color for deleted content.
- `editorOverviewRuler.errorForeground`: Overview ruler marker color for errors.
- `editorOverviewRuler.warningForeground`: Overview ruler marker color for warnings.
- `editorOverviewRuler.infoForeground`: Overview ruler marker color for infos.
- `editorOverviewRuler.bracketMatchForeground`: Overview ruler marker color for matching brackets.
- `editorOverviewRuler.inlineChatInserted`: Overview ruler marker color for inline chat inserted content.
- `editorOverviewRuler.inlineChatRemoved`: Overview ruler marker color for inline chat removed content.
- `editorOverviewRuler.commentDraftForeground`: Editor overview ruler decoration color for comment threads with draft comments. This color should be opaque.

Errors and warnings:

- `editorError.foreground`: Foreground color of error squiggles in the editor.
- `editorError.border`: Border color of error boxes in the editor.
- `editorError.background`: Background color of error text in the editor. The color must not be opaque so as not to hide underlying decorations.
- `editorWarning.foreground`: Foreground color of warning squiggles in the editor.
- `editorWarning.border`: Border color of warning boxes in the editor.
- `editorWarning.background`: Background color of warning text in the editor. The color must not be opaque so as not to hide underlying decorations.
- `editorInfo.foreground`: Foreground color of info squiggles in the editor.
- `editorInfo.border`: Border color of info boxes in the editor.
- `editorInfo.background`: Background color of info text in the editor. The color must not be opaque so as not to hide underlying decorations.
- `editorHint.foreground`: Foreground color of hints in the editor.
- `editorHint.border`: Border color of hint boxes in the editor.
- `problemsErrorIcon.foreground`: The color used for the problems error icon.
- `problemsWarningIcon.foreground`: The color used for the problems warning icon.
- `problemsInfoIcon.foreground`: The color used for the problems info icon.

Unused source code:

- `editorUnnecessaryCode.border`: Border color of unnecessary (unused) source code in the editor.
- `editorUnnecessaryCode.opacity`: Opacity of unnecessary (unused) source code in the editor. For example, `"#000000c0"` will render the code with 75% opacity. For high contrast themes, use the `"editorUnnecessaryCode.border"` theme color to underline unnecessary code instead of fading it out.

The gutter contains the glyph margins and the line numbers:

- `editorGutter.background`: Background color of the editor gutter. The gutter contains the glyph margins and the line numbers.
- `editorGutter.modifiedBackground`: Editor gutter background color for lines that are modified.
- `editorGutter.modifiedSecondaryBackground`: Editor gutter secondary background color for lines that are modified.
- `editorGutter.addedBackground`: Editor gutter background color for lines that are added.
- `editorGutter.addedSecondaryBackground`: Editor gutter secondary background color for lines that are added.
- `editorGutter.deletedBackground`: Editor gutter background color for lines that are deleted.
- `editorGutter.deletedSecondaryBackground`: Editor gutter secondary background color for lines that are deleted.
- `editorGutter.commentRangeForeground`: Editor gutter decoration color for commenting ranges.
- `editorGutter.commentGlyphForeground`: Editor gutter decoration color for commenting glyphs.
- `editorGutter.commentUnresolvedGlyphForeground`: Editor gutter decoration color for commenting glyphs for unresolved comment threads.
- `editorGutter.foldingControlForeground`: Color of the folding control in the editor gutter.
- `editorGutter.itemGlyphForeground`: Editor gutter decoration color for gutter item glyphs.
- `editorGutter.itemBackground`: Editor gutter decoration color for gutter item background. This color should be opaque.
- `editorGutter.commentDraftGlyphForeground`: Editor gutter decoration color for commenting glyphs for comment threads with draft comments.

The editor comments widget can be seen when reviewing pull requests:

- `editorCommentsWidget.resolvedBorder`: Color of borders and arrow for resolved comments.
- `editorCommentsWidget.unresolvedBorder`: Color of borders and arrow for unresolved comments.
- `editorCommentsWidget.rangeBackground`: Color of background for comment ranges.
- `editorCommentsWidget.rangeActiveBackground`: Color of background for currently selected or hovered comment range.
- `editorCommentsWidget.replyInputBackground`: Background color for comment reply input box.

Editor inline edits can be seen when using Copilot to suggest the next change to make:

- `inlineEdit.gutterIndicator.primaryBorder`: Border color for the primary inline edit gutter indicator.
- `inlineEdit.gutterIndicator.primaryForeground`: Foreground color for the primary inline edit gutter indicator.
- `inlineEdit.gutterIndicator.primaryBackground`: Background color for the primary inline edit gutter indicator.
- `inlineEdit.gutterIndicator.secondaryBorder`: Border color for the secondary inline edit gutter indicator.
- `inlineEdit.gutterIndicator.secondaryForeground`: Foreground color for the secondary inline edit gutter indicator.
- `inlineEdit.gutterIndicator.secondaryBackground`: Background color for the secondary inline edit gutter indicator.
- `inlineEdit.gutterIndicator.successfulBorder`: Border color for the successful inline edit gutter indicator.
- `inlineEdit.gutterIndicator.successfulForeground`: Foreground color for the successful inline edit gutter indicator.
- `inlineEdit.gutterIndicator.successfulBackground`: Background color for the successful inline edit gutter indicator.
- `inlineEdit.gutterIndicator.background`: Background color for the inline edit gutter indicator.
- `inlineEdit.originalBackground`: Background color for the original text in inline edits.
- `inlineEdit.modifiedBackground`: Background color for the modified text in inline edits.
- `inlineEdit.originalChangedLineBackground`: Background color for the changed lines in the original text of inline edits.
- `inlineEdit.originalChangedTextBackground`: Overlay color for the changed text in the original text of inline edits.
- `inlineEdit.modifiedChangedLineBackground`: Background color for the changed lines in the modified text of inline edits.
- `inlineEdit.modifiedChangedTextBackground`: Overlay color for the changed text in the modified text of inline edits.
- `inlineEdit.originalBorder`: Border color for the original text in inline edits.
- `inlineEdit.modifiedBorder`: Border color for the modified text in inline edits.
- `inlineEdit.tabWillAcceptModifiedBorder`: Modified border color for the inline edits widget when tab will accept it.
- `inlineEdit.tabWillAcceptOriginalBorder`: Original border color for the inline edits widget over the original text when tab will accept it.

## Diff editor colors

For coloring inserted and removed text, use either a background or a border color but not both.

- `diffEditor.insertedTextBackground`: Background color for text that got inserted. The color must not be opaque so as not to hide underlying decorations.
- `diffEditor.insertedTextBorder`: Outline color for the text that got inserted.
- `diffEditor.removedTextBackground`: Background color for text that got removed. The color must not be opaque so as not to hide underlying decorations.
- `diffEditor.removedTextBorder`: Outline color for text that got removed.
- `diffEditor.border`: Border color between the two text editors.
- `diffEditor.diagonalFill`: Color of the diff editor's diagonal fill. The diagonal fill is used in side-by-side diff views.
- `diffEditor.insertedLineBackground`: Background color for lines that got inserted. The color must not be opaque so as not to hide underlying decorations.
- `diffEditor.removedLineBackground`: Background color for lines that got removed. The color must not be opaque so as not to hide underlying decorations.
- `diffEditorGutter.insertedLineBackground`: Background color for the margin where lines got inserted.
- `diffEditorGutter.removedLineBackground`: Background color for the margin where lines got removed.
- `diffEditorOverview.insertedForeground`: Diff overview ruler foreground for inserted content.
- `diffEditorOverview.removedForeground`: Diff overview ruler foreground for removed content.
- `diffEditor.unchangedRegionBackground`: The color of unchanged blocks in diff editor.
- `diffEditor.unchangedRegionForeground`: The foreground color of unchanged blocks in the diff editor.
- `diffEditor.unchangedRegionShadow`: The color of the shadow around unchanged region widgets.
- `diffEditor.unchangedCodeBackground`: The background color of unchanged code in the diff editor.
- `diffEditor.move.border`: The border color for text that got moved in the diff editor.
- `diffEditor.moveActive.border`: The active border color for text that got moved in the diff editor.
- `multiDiffEditor.headerBackground`: The background color of the diff editor's header
- `multiDiffEditor.background`: The background color of the multi file diff editor
- `multiDiffEditor.border`: The border color of the multi file diff editor

## Chat colors

- `chat.requestBorder`: The border color of a chat request.
- `chat.requestBackground`: The background color of a chat request.
- `chat.slashCommandBackground`: The background color of a chat slash command.
- `chat.slashCommandForeground`: The foreground color of a chat slash command.
- `chat.avatarBackground`: The background color of a chat avatar.
- `chat.avatarForeground`: The foreground color of a chat avatar.
- `chat.editedFileForeground`: The foreground color of a chat edited file in the edited file list.
- `chat.linesAddedForeground`: Foreground color of lines added in chat code block pill.
- `chat.linesRemovedForeground`: Foreground color of lines removed in chat code block pill.
- `chat.requestCodeBorder`: Border color of code blocks within the chat request bubble.
- `chat.requestBubbleBackground`: Background color of the chat request bubble.
- `chat.requestBubbleHoverBackground`: Background color of the chat request bubble on hover.
- `chat.checkpointSeparator`: Chat checkpoint separator color.
- `chat.thinkingShimmer`: Shimmer highlight for thinking/working labels.
- `chatManagement.sashBorder`: The color of the Chat Management editor splitview sash border.

## Agent sessions colors

- `agents.background`: Background color of the agent sessions window shell and gradient base.
- `agentsPanel.background`: Background color of the card panels (chat, files, terminal) in the agent sessions window.
- `agentsPanel.foreground`: Foreground color of the card panels (chat, files, terminal) in the agent sessions window.
- `agentsPanel.border`: Border color of the card panels (chat, files, terminal) in the agent sessions window.
- `agentsCard.border`: Border color of the floating content card (sessions grid and custom view grid) in the agent sessions window.
- `agentsBottomPanel.border`: Border color of the bottom panel in the agent sessions window.
- `agentsGradient.tintColor`: Tint color used in the background gradient of the agent sessions window shell.
- `agentFeedbackEditorWidget.background`: Background color of the agent feedback widget shown in the editor.
- `agentFeedbackEditorWidget.border`: Border color of the agent feedback widget shown in the editor.
- `agentFeedbackInputWidget.border`: Border color of the agent feedback input widget shown in the editor.
- `agentsUpdateButton.downloadingBackground`: Background color of the update button to show download progress in the agent sessions window.
- `agentsUpdateButton.downloadedBackground`: Background color of the update button when download is complete in the agent sessions window.
- `agentsChatInput.background`: Background color of the chat input field in the agent sessions window.
- `agentsChatInput.foreground`: Foreground color of the chat input field in the agent sessions window.
- `agentsChatInput.border`: Border color of the chat input field in the agent sessions window.
- `agentsChatInput.focusBorder`: Border color of the chat input field when focused in the agent sessions window.
- `agentsChatInput.placeholderForeground`: Placeholder text color in the chat input field in the agent sessions window.
- `agentsNewSessionButton.background`: Background color of the New Session button in the agent sessions sidebar.
- `agentsNewSessionButton.foreground`: Foreground color of the New Session button in the agent sessions sidebar.
- `agentsNewSessionButton.border`: Border color of the New Session button in the agent sessions sidebar.
- `agentsNewSessionButton.hoverBackground`: Background color of the New Session button when hovered in the agent sessions sidebar.
- `agentsBadge.background`: Background color of badges in the agent sessions window.
- `agentsBadge.foreground`: Foreground color of badges in the agent sessions window.
- `agentsUnreadBadge.background`: Background color of the unread sessions count badge on the sidebar toggle.
- `agentsUnreadBadge.foreground`: Foreground color of the unread sessions count badge on the sidebar toggle.
- `activeSessionView.background`: Background color of an active session view in the agent sessions window.
- `inactiveSessionView.background`: Background color of an inactive session view in the agent sessions window.
- `activeSessionView.foreground`: Foreground color of an active session view in the agent sessions window.
- `inactiveSessionView.foreground`: Foreground color of an inactive session view in the agent sessions window.
- `agentsMobileDiff.addedForeground`: Foreground color used for added files and lines in the mobile changes list and diff overlay in the agent sessions window.
- `agentsMobileDiff.modifiedForeground`: Foreground color used for modified files in the mobile changes list in the agent sessions window.
- `agentsMobileDiff.deletedForeground`: Foreground color used for deleted files and removed lines in the mobile changes list and diff overlay in the agent sessions window.

## Inline Chat colors

- `inlineChat.background`: Background color of the interactive editor widget.
- `inlineChat.foreground`: Foreground color of the interactive editor widget
- `inlineChat.border`: Border color of the interactive editor widget.
- `inlineChat.shadow`: Shadow color of the interactive editor widget.
- `inlineChatInput.border`: Border color of the interactive editor input.
- `inlineChatInput.focusBorder`: Border color of the interactive editor input when focused.
- `inlineChatInput.placeholderForeground`: Foreground color of the interactive editor input placeholder.
- `inlineChatInput.background`: Background color of the interactive editor input.
- `inlineChatDiff.inserted`: Background color of inserted text in the interactive editor input.
- `inlineChatDiff.removed`: Background color of removed text in the interactive editor input.

## Panel Chat colors

- `interactive.activeCodeBorder`: The border color for the current interactive code cell when the editor has focus.
- `interactive.inactiveCodeBorder`: The border color for the current interactive code cell when the editor does not have focus.

## Editor widget colors

The Editor widget is shown in front of the editor content. Examples are the Find/Replace dialog, the suggestion widget, and the editor hover.

- `editorWidget.foreground`: Foreground color of editor widgets, such as find/replace.
- `editorWidget.background`: Background color of editor widgets, such as Find/Replace.
- `editorWidget.border`: Border color of the editor widget unless the widget does not contain a border or defines its own border color.
- `editorWidget.resizeBorder`: Border color of the resize bar of editor widgets. The color is only used if the widget chooses to have a resize border and if the color is not overridden by a widget.

- `editorSuggestWidget.background`: Background color of the suggestion widget.
- `editorSuggestWidget.border`: Border color of the suggestion widget.
- `editorSuggestWidget.foreground`: Foreground color of the suggestion widget.
- `editorSuggestWidget.focusHighlightForeground`: Color of the match highlights in the suggest widget when an item is focused.
- `editorSuggestWidget.highlightForeground`: Color of the match highlights in the suggestion widget.
- `editorSuggestWidget.selectedBackground`: Background color of the selected entry in the suggestion widget.
- `editorSuggestWidget.selectedForeground`: Foreground color of the selected entry in the suggest widget.
- `editorSuggestWidget.selectedIconForeground`: Icon foreground color of the selected entry in the suggest widget.
- `editorSuggestWidgetStatus.foreground`: Foreground color of the suggest widget status.

- `editorHoverWidget.foreground`: Foreground color of the editor hover.
- `editorHoverWidget.background`: Background color of the editor hover.
- `editorHoverWidget.border`: Border color of the editor hover.
- `editorHoverWidget.highlightForeground`: Foreground color of the active item in the parameter hint.
- `editorHoverWidget.statusBarBackground`: Background color of the editor hover status bar.

- `editorGhostText.border`: Border color of the ghost text shown by inline completion providers and the suggest preview.
- `editorGhostText.background`: Background color of the ghost text in the editor.
- `editorGhostText.foreground`: Foreground color of the ghost text shown by inline completion providers and the suggest preview.

- `editorStickyScroll.background`: Editor sticky scroll background color.
- `editorStickyScroll.border`: Border color of sticky scroll in the editor.
- `editorStickyScroll.shadow`:  Shadow color of sticky scroll in the editor.
- `editorStickyScrollGutter.background`: Background color of the gutter part of sticky scroll in the editor.
- `editorStickyScrollHover.background`: Editor sticky scroll on hover background color.

The Debug Exception widget is a peek view that shows in the editor when debug stops at an exception.

- `debugExceptionWidget.background`: Exception widget background color.
- `debugExceptionWidget.border`: Exception widget border color.

The editor marker view shows when navigating to errors and warnings in the editor (**Go to Next Error or Warning** command).

- `editorMarkerNavigation.background`: Editor marker navigation widget background.
- `editorMarkerNavigationError.background`: Editor marker navigation widget error color.
- `editorMarkerNavigationWarning.background`: Editor marker navigation widget warning color.
- `editorMarkerNavigationInfo.background`: Editor marker navigation widget info color.
- `editorMarkerNavigationError.headerBackground`: Editor marker navigation widget error heading background.
- `editorMarkerNavigationWarning.headerBackground`: Editor marker navigation widget warning heading background.
- `editorMarkerNavigationInfo.headerBackground`: Editor marker navigation widget info heading background.

## Peek view colors

Peek views are used to show references and declarations as a view inside the editor.

- `peekView.border`: Color of the peek view borders and arrow.
- `peekViewEditor.background`: Background color of the peek view editor.
- `peekViewEditorGutter.background`: Background color of the gutter in the peek view editor.
- `peekViewEditor.matchHighlightBackground`: Match highlight color in the peek view editor.
- `peekViewEditor.matchHighlightBorder`: Match highlight border color in the peek view editor.
- `peekViewResult.background`: Background color of the peek view result list.
- `peekViewResult.fileForeground`: Foreground color for file nodes in the peek view result list.
- `peekViewResult.lineForeground`: Foreground color for line nodes in the peek view result list.
- `peekViewResult.matchHighlightBackground`: Match highlight color in the peek view result list.
- `peekViewResult.selectionBackground`: Background color of the selected entry in the peek view result list.
- `peekViewResult.selectionForeground`: Foreground color of the selected entry in the peek view result list.
- `peekViewTitle.background`: Background color of the peek view title area.
- `peekViewTitleDescription.foreground`: Color of the peek view title info.
- `peekViewTitleLabel.foreground`: Color of the peek view title.
- `peekViewEditorStickyScroll.background`: Background color of sticky scroll in the peek view editor.
- `peekViewEditorStickyScrollGutter.background`: Background color of the gutter part of sticky scroll in the peek view editor.

## Merge conflicts colors

Merge conflict decorations are shown when the editor contains special diff ranges.

- `merge.currentHeaderBackground`: Current header background in inline merge conflicts. The color must not be opaque so as not to hide underlying decorations.
- `merge.currentContentBackground`: Current content background in inline merge conflicts. The color must not be opaque so as not to hide underlying decorations.
- `merge.incomingHeaderBackground`: Incoming header background in inline merge conflicts. The color must not be opaque so as not to hide underlying decorations.
- `merge.incomingContentBackground`: Incoming content background in inline merge conflicts. The color must not be opaque so as not to hide underlying decorations.
- `merge.border`: Border color on headers and the splitter in inline merge conflicts.
- `merge.commonContentBackground`: Common ancestor content background in inline merge-conflicts. The color must not be opaque so as not to hide underlying decorations.
- `merge.commonHeaderBackground`: Common ancestor header background in inline merge-conflicts. The color must not be opaque so as not to hide underlying decorations.
- `editorOverviewRuler.currentContentForeground`: Current overview ruler foreground for inline merge conflicts.
- `editorOverviewRuler.incomingContentForeground`: Incoming overview ruler foreground for inline merge conflicts.
- `editorOverviewRuler.commonContentForeground`: Common ancestor overview ruler foreground for inline merge conflicts.
- `editorOverviewRuler.commentForeground`: Editor overview ruler decoration color for resolved comments. This color should be opaque.
- `editorOverviewRuler.commentUnresolvedForeground`: Editor overview ruler decoration color for unresolved comments. This color should be opaque.
- `mergeEditor.change.background`: The background color for changes.
- `mergeEditor.change.word.background`: The background color for word changes.
- `mergeEditor.conflict.unhandledUnfocused.border`: The border color of unhandled unfocused conflicts.
- `mergeEditor.conflict.unhandledFocused.border`: The border color of unhandled focused conflicts.
- `mergeEditor.conflict.handledUnfocused.border`: The border color of handled unfocused conflicts.
- `mergeEditor.conflict.handledFocused.border`: The border color of handled focused conflicts.
- `mergeEditor.conflict.handled.minimapOverViewRuler`: The foreground color for changes in input 1.
- `mergeEditor.conflict.unhandled.minimapOverViewRuler`: The foreground color for changes in input 1.
- `mergeEditor.conflictingLines.background`: The background of the "Conflicting Lines" text.
- `mergeEditor.changeBase.background`: The background color for changes in base.
- `mergeEditor.changeBase.word.background`: The background color for word changes in base.
- `mergeEditor.conflict.input1.background`: The background color of decorations in input 1.
- `mergeEditor.conflict.input2.background`: The background color of decorations in input 2.

## Panel colors

Panels are shown below the editor area and contain views like Output and Integrated Terminal.

- `panel.background`: Panel background color.
- `panel.border`: Panel border color to separate the panel from the editor.
- `panel.dropBorder`: Drag and drop feedback color for the panel titles. Panels are shown below the editor area and contain views like output and integrated terminal.
- `panelTitle.activeBorder`: Border color for the active panel title.
- `panelTitle.activeForeground`: Title color for the active panel.
- `panelTitle.inactiveForeground`: Title color for the inactive panel.
- `panelTitle.border`: Panel title border color on the bottom, separating the title from the views. Panels are shown below the editor area and contain views like output and integrated terminal.
- `panelTitleBadge.background`: Panel title badge background color. Panels are shown below the editor area and contain views like output and integrated terminal.
- `panelTitleBadge.foreground`: Panel title badge foreground color. Panels are shown below the editor area and contain views like output and integrated terminal.
- `panelInput.border`: Input box border for inputs in the panel.
- `panelSection.border`: Panel section border color used when multiple views are stacked horizontally in the panel. Panels are shown below the editor area and contain views like output and integrated terminal.
- `panelSection.dropBackground`: Drag and drop feedback color for the panel sections. The color should have transparency so that the panel sections can still shine through. Panels are shown below the editor area and contain views like output and integrated terminal.
- `panelSectionHeader.background`: Panel section header background color. Panels are shown below the editor area and contain views like output and integrated terminal.
- `panelSectionHeader.foreground`: Panel section header foreground color. Panels are shown below the editor area and contain views like output and integrated terminal.
- `panelStickyScroll.background`: Background color of sticky scroll in the panel.
- `panelStickyScroll.border`: Border color of sticky scroll in the panel.
- `panelStickyScroll.shadow`: Shadow color of sticky scroll in the panel.
- `panelSectionHeader.border`: Panel section header border color used when multiple views are stacked vertically in the panel. Panels are shown below the editor area and contain views like output and integrated terminal.
- `outputView.background`: Output view background color.
- `outputViewStickyScroll.background`: Output view sticky scroll background color.

## Status Bar colors

The Status Bar is shown in the bottom of the workbench.

- `statusBar.background`: Standard Status Bar background color.
- `statusBar.foreground`: Status Bar foreground color.
- `statusBar.border`: Status Bar border color separating the Status Bar and editor.
- `statusBar.debuggingBackground`: Status Bar background color when a program is being debugged.
- `statusBar.debuggingForeground`: Status Bar foreground color when a program is being debugged.
- `statusBar.debuggingBorder`: Status Bar border color separating the Status Bar and editor when a program is being debugged.
- `statusBar.noFolderForeground`: Status Bar foreground color when no folder is opened.
- `statusBar.noFolderBackground`: Status Bar background color when no folder is opened.
- `statusBar.noFolderBorder`: Status Bar border color separating the Status Bar and editor when no folder is opened.
- `statusBarItem.activeBackground`: Status Bar item background color when clicking.
- `statusBarItem.hoverForeground`: Status bar item foreground color when hovering. The status bar is shown in the bottom of the window.
- `statusBarItem.hoverBackground`: Status Bar item background color when hovering.
- `statusBarItem.prominentForeground`: Status Bar prominent items foreground color.
- `statusBarItem.prominentBackground`: Status Bar prominent items background color.
- `statusBarItem.prominentHoverForeground`: Status bar prominent items foreground color when hovering. Prominent items stand out from other status bar entries to indicate importance. The status bar is shown in the bottom of the window.
- `statusBarItem.prominentHoverBackground`: Status Bar prominent items background color when hovering.
- `statusBarItem.remoteBackground`: Background color for the remote indicator on the status bar.
- `statusBarItem.remoteForeground`: Foreground color for the remote indicator on the status bar.
- `statusBarItem.remoteHoverBackground`: Background color for the remote indicator on the status bar when hovering.
- `statusBarItem.remoteHoverForeground`: Foreground color for the remote indicator on the status bar when hovering.
- `statusBarItem.errorBackground`: Status bar error items background color. Error items stand out from other status bar entries to indicate error conditions.
- `statusBarItem.errorForeground`: Status bar error items foreground color. Error items stand out from other status bar entries to indicate error conditions.
- `statusBarItem.errorHoverBackground`: Status bar error items background color when hovering. Error items stand out from other status bar entries to indicate error conditions. The status bar is shown in the bottom of the window.
- `statusBarItem.errorHoverForeground`: Status bar error items foreground color when hovering. Error items stand out from other status bar entries to indicate error conditions. The status bar is shown in the bottom of the window.
- `statusBarItem.warningBackground`: Status bar warning items background color. Warning items stand out from other status bar entries to indicate warning conditions. The status bar is shown in the bottom of the window.
- `statusBarItem.warningForeground`: Status bar warning items foreground color. Warning items stand out from other status bar entries to indicate warning conditions. The status bar is shown in the bottom of the window.
- `statusBarItem.warningHoverBackground`: Status bar warning items background color when hovering. Warning items stand out from other status bar entries to indicate warning conditions. The status bar is shown in the bottom of the window.
- `statusBarItem.warningHoverForeground`: Status bar warning items foreground color when hovering. Warning items stand out from other status bar entries to indicate warning conditions. The status bar is shown in the bottom of the window.
- `statusBarItem.compactHoverBackground`: Status bar item background color when hovering an item that contains two hovers. The status bar is shown in the bottom of the window.
- `statusBarItem.focusBorder`: Status bar item border color when focused on keyboard navigation. The status bar is shown in the bottom of the window.
- `statusBar.focusBorder`: Status bar border color when focused on keyboard navigation. The status bar is shown in the bottom of the window.
- `statusBarItem.offlineBackground`: Status bar item background color when the workbench is offline.
- `statusBarItem.offlineForeground`: Status bar item foreground color when the workbench is offline.
- `statusBarItem.offlineHoverForeground`: Status bar item foreground hover color when the workbench is offline.
- `statusBarItem.offlineHoverBackground`: Status bar item background hover color when the workbench is offline.

Prominent items stand out from other Status Bar entries to indicate importance. One example is the **Toggle Tab Key Moves Focus** command change mode indicator.

## Title Bar colors

- `titleBar.activeBackground`: Title Bar background when the window is active.
- `titleBar.activeForeground`: Title Bar foreground when the window is active.
- `titleBar.inactiveBackground`: Title Bar background when the window is inactive.
- `titleBar.inactiveForeground`: Title Bar foreground when the window is inactive.
- `titleBar.border`: Title bar border color.

## Menu Bar colors

- `menubar.selectionForeground`: Foreground color of the selected menu item in the menubar.
- `menubar.selectionBackground`: Background color of the selected menu item in the menubar.
- `menubar.selectionBorder`: Border color of the selected menu item in the menubar.
- `menu.foreground`: Foreground color of menu items.
- `menu.background`: Background color of menu items.
- `menu.selectionForeground`: Foreground color of the selected menu item in menus.
- `menu.selectionBackground`: Background color of the selected menu item in menus.
- `menu.selectionBorder`: Border color of the selected menu item in menus.
- `menu.separatorBackground`: Color of a separator menu item in menus.
- `menu.border`: Border color of menus.

## Command Center colors

- `commandCenter.foreground`: Foreground color of the Command Center.
- `commandCenter.activeForeground`: Active foreground color of the Command Center.
- `commandCenter.background`: Background color of the Command Center.
- `commandCenter.activeBackground`: Active background color of the Command Center.
- `commandCenter.border`: Border color of the Command Center.
- `commandCenter.inactiveForeground`: Foreground color of the Command Center when the window is inactive.
- `commandCenter.inactiveBorder`: Border color of the Command Center when the window is inactive.
- `commandCenter.activeBorder`: Active border color of the Command Center.
- `commandCenter.debuggingBackground`: Command Center background color when a program is being debugged.

## Notification colors

Notification toasts slide up from the bottom-right of the workbench.

Once opened in the Notification Center, they are displayed in a list with a header:

- `notificationCenter.border`: Notification Center border color.
- `notificationCenterHeader.foreground`: Notification Center header foreground color.
- `notificationCenterHeader.background`: Notification Center header background color.
- `notificationToast.border`: Notification toast border color.
- `notifications.foreground`: Notification foreground color.
- `notifications.background`: Notification background color.
- `notifications.border`: Notification border color separating from other notifications in the Notification Center.
- `notificationLink.foreground`: Notification links foreground color.
- `notificationsErrorIcon.foreground`: The color used for the notification error icon.
- `notificationsWarningIcon.foreground`: The color used for the notification warning icon.
- `notificationsInfoIcon.foreground`: The color used for the notification info icon.

## Banner colors

The banner appears below the title bar and spans the entire width of the workbench when visible.

- `banner.background`: Banner background color.
- `banner.foreground`: Banner foreground color.
- `banner.iconForeground`: Color for the icon in front of the banner text.

## Extensions colors

- `extensionButton.prominentForeground`: Extension view button foreground color (for example **Install** button).
- `extensionButton.prominentBackground`: Extension view button background color.
- `extensionButton.prominentHoverBackground`: Extension view button background hover color.
- `extensionButton.background`: Button background color for extension actions.
- `extensionButton.foreground`: Button foreground color for extension actions.
- `extensionButton.hoverBackground`: Button background hover color for extension actions.
- `extensionButton.separator`: Button separator color for extension actions.
- `extensionButton.border`: Button border color for extension actions.
- `extensionBadge.remoteBackground`: Background color for the remote badge in the extensions view.
- `extensionBadge.remoteForeground`: Foreground color for the remote badge in the extensions view.
- `extensionIcon.starForeground`: The icon color for extension ratings.
- `extensionIcon.verifiedForeground`: The icon color for extension verified publisher.
- `extensionIcon.preReleaseForeground`: The icon color for pre-release extension.
- `extensionIcon.sponsorForeground`: The icon color for extension sponsor.
- `extensionIcon.privateForeground`: The icon color for private extensions.
- `mcpIcon.starForeground`: The icon color for mcp starred.

## Quick picker colors

- `pickerGroup.border`: Quick picker (Quick Open) color for grouping borders.
- `pickerGroup.foreground`: Quick picker (Quick Open) color for grouping labels.
- `quickInput.background`: Quick input background color. The quick input widget is the container for views like the color theme picker.
- `quickInput.foreground`: Quick input foreground color. The quick input widget is the container for views like the color theme picker.
- `quickInputList.focusBackground`: Quick picker background color for the focused item.
- `quickInputList.focusForeground`: Quick picker foreground color for the focused item.
- `quickInputList.focusIconForeground`: Quick picker icon foreground color for the focused item.
- `quickInputTitle.background`: Quick picker title background color. The quick picker widget is the container for pickers like the Command Palette.

## Keybinding label colors

Keybinding labels are shown when there is a keybinding associated with a command. An example of the keybinding label can be seen in the Command Palette:

Usages of the keybinding label include (but are not limited to):

- The Command Palette
- The Keyboard Shortcuts editor
- The Keyboard Shortcuts recorder modal
- The "feature contribution" section of an extension's marketplace page

The following customizations are available:

- `keybindingLabel.background`: Keybinding label background color. The keybinding label is used to represent a keyboard shortcut.
- `keybindingLabel.foreground`: Keybinding label foreground color. The keybinding label is used to represent a keyboard shortcut.
- `keybindingLabel.border`: Keybinding label border color. The keybinding label is used to represent a keyboard shortcut.
- `keybindingLabel.bottomBorder`: Keybinding label border bottom color. The keybinding label is used to represent a keyboard shortcut.

## Keyboard shortcut table colors

- `keybindingTable.headerBackground`: Background color for the keyboard shortcuts table header.
- `keybindingTable.rowsBackground`: Background color for the keyboard shortcuts table alternating rows.

## Integrated Terminal colors

- `terminal.background`: The background of the Integrated Terminal's viewport.
- `terminal.border`: The color of the border that separates split panes within the terminal. This defaults to panel.border.
- `terminal.foreground`: The default foreground color of the Integrated Terminal.
- `terminal.ansiBlack`: 'Black' ANSI color in the terminal.
- `terminal.ansiBlue`: 'Blue' ANSI color in the terminal.
- `terminal.ansiBrightBlack`: 'BrightBlack' ANSI color in the terminal.
- `terminal.ansiBrightBlue`: 'BrightBlue' ANSI color in the terminal.
- `terminal.ansiBrightCyan`: 'BrightCyan' ANSI color in the terminal.
- `terminal.ansiBrightGreen`: 'BrightGreen' ANSI color in the terminal.
- `terminal.ansiBrightMagenta`: 'BrightMagenta' ANSI color in the terminal.
- `terminal.ansiBrightRed`: 'BrightRed' ANSI color in the terminal.
- `terminal.ansiBrightWhite`: 'BrightWhite' ANSI color in the terminal.
- `terminal.ansiBrightYellow`: 'BrightYellow' ANSI color in the terminal.
- `terminal.ansiCyan`: 'Cyan' ANSI color in the terminal.
- `terminal.ansiGreen`: 'Green' ANSI color in the terminal.
- `terminal.ansiMagenta`: 'Magenta' ANSI color in the terminal.
- `terminal.ansiRed`: 'Red' ANSI color in the terminal.
- `terminal.ansiWhite`: 'White' ANSI color in the terminal.
- `terminal.ansiYellow`: 'Yellow' ANSI color in the terminal.
- `terminal.selectionBackground`: The selection background color of the terminal.
- `terminal.selectionForeground`: The selection foreground color of the terminal. When this is null the selection foreground will be retained and have the minimum contrast ratio feature applied.
- `terminal.inactiveSelectionBackground`: The selection background color of the terminal when it does not have focus.
- `terminal.findMatchBackground`: Color of the current search match in the terminal. The color must not be opaque so as not to hide underlying terminal content.
- `terminal.findMatchBorder`: Border color of the current search match in the terminal.
- `terminal.findMatchHighlightBackground`: Color of the other search matches in the terminal. The color must not be opaque so as not to hide underlying terminal content.
- `terminal.findMatchHighlightBorder`: Border color of the other search matches in the terminal.
- `terminal.hoverHighlightBackground`: Color of the highlight when hovering a link in the terminal.
- `terminalCursor.background`: The background color of the terminal cursor. Allows customizing the color of a character overlapped by a block cursor.
- `terminalCursor.foreground`: The foreground color of the terminal cursor.
- `terminal.dropBackground`: The background color when dragging on top of terminals. The color should have transparency so that the terminal contents can still shine through.
- `terminal.tab.activeBorder`: Border on the side of the terminal tab in the panel. This defaults to `tab.activeBorder`.
- `terminalCommandDecoration.defaultBackground`: The default terminal command decoration background color.
- `terminalCommandDecoration.successBackground`: The terminal command decoration background color for successful commands.
- `terminalCommandDecoration.errorBackground`: The terminal command decoration background color for error commands.
- `terminalOverviewRuler.cursorForeground`: The overview ruler cursor color.
- `terminalOverviewRuler.findMatchForeground`: Overview ruler marker color for find matches in the terminal.
- `terminalStickyScroll.background`: The background color of the sticky scroll overlay in the terminal.
- `terminalStickyScroll.border`: The border of the sticky scroll overlay in the terminal.
- `terminalStickyScrollHover.background`: The background color of the sticky scroll overlay in the terminal when hovered.
- `terminal.initialHintForeground`: Foreground color of the terminal initial hint.
- `terminalOverviewRuler.border`: The overview ruler left-side border color.
- `terminalCommandGuide.foreground`: The foreground color of the terminal command guide that appears to the left of a command and its output on hover.

- `terminalSymbolIcon.aliasForeground`: The foreground color for an alias icon. These icons will appear in the terminal suggest widget
- `terminalSymbolIcon.branchForeground`: The foreground color for a branch icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.commitForeground`: The foreground color for a commit icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.flagForeground`: The foreground color for a flag icon. These icons will appear in the terminal suggest widget
- `terminalSymbolIcon.optionForeground`: The foreground color for an option icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.optionValueForeground`: The foreground color for an enum member icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.methodForeground`: The foreground color for a method icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.argumentForeground`: The foreground color for an argument icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.inlineSuggestionForeground`: The foreground color for an inline suggestion icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.fileForeground`: The foreground color for a file icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.folderForeground`: The foreground color for a folder icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.pullRequestDoneForeground`: The foreground color for a completed pull request icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.pullRequestForeground`: The foreground color for a pull request icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.remoteForeground`: The foreground color for a remote icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.stashForeground`: The foreground color for a stash icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.symbolText`: The foreground color for a plaintext suggestion. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.symbolicLinkFileForeground`: The foreground color for a symbolic link file icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.symbolicLinkFolderForeground`: The foreground color for a symbolic link folder icon. These icons will appear in the terminal suggest widget.
- `terminalSymbolIcon.tagForeground`: The foreground color for a tag icon. These icons will appear in the terminal suggest widget.

## Debug colors

- `debugToolBar.background`: Debug toolbar background color.
- `debugToolBar.border`: Debug toolbar border color.
- `editor.stackFrameHighlightBackground`: Background color of the top stack frame highlight in the editor.
- `editor.focusedStackFrameHighlightBackground`: Background color of the focused stack frame highlight in the editor.
- `editor.inlineValuesForeground`: Color for the debug inline value text.
- `editor.inlineValuesBackground`: Color for the debug inline value background.
- `debugView.exceptionLabelForeground`: Foreground color for a label shown in the CALL STACK view when the debugger breaks on an exception.
- `debugView.exceptionLabelBackground`: Background color for a label shown in the CALL STACK view when the debugger breaks on an exception.
- `debugView.stateLabelForeground`: Foreground color for a label in the CALL STACK view showing the current session's or thread's state.
- `debugView.stateLabelBackground`: Background color for a label in the CALL STACK view showing the current session's or thread's state.
- `debugView.valueChangedHighlight`: Color used to highlight value changes in the debug views (such as in the Variables view).
- `debugTokenExpression.name`: Foreground color for the token names shown in debug views (such as in the Variables or Watch view).
- `debugTokenExpression.value`: Foreground color for the token values shown in debug views.
- `debugTokenExpression.string`: Foreground color for strings in debug views.
- `debugTokenExpression.boolean`: Foreground color for booleans in debug views.
- `debugTokenExpression.number`: Foreground color for numbers in debug views.
- `debugTokenExpression.error`: Foreground color for expression errors in debug views.
- `debugTokenExpression.type`: Foreground color for the token types shown in the debug views (ie. the Variables or Watch view).

## Testing colors

- `testing.runAction`: Color for 'run' icons in the editor.
- `testing.iconErrored`: Color for the 'Errored' icon in the test explorer.
- `testing.iconFailed`: Color for the 'failed' icon in the test explorer.
- `testing.iconPassed`: Color for the 'passed' icon in the test explorer.
- `testing.iconQueued`: Color for the 'Queued' icon in the test explorer.
- `testing.iconUnset`: Color for the 'Unset' icon in the test explorer.
- `testing.iconSkipped`: Color for the 'Skipped' icon in the test explorer.
- `testing.iconErrored.retired`: Retired color for the 'Errored' icon in the test explorer.
- `testing.iconFailed.retired`: Retired color for the 'failed' icon in the test explorer.
- `testing.iconPassed.retired`: Retired color for the 'passed' icon in the test explorer.
- `testing.iconQueued.retired`: Retired color for the 'Queued' icon in the test explorer.
- `testing.iconUnset.retired`: Retired color for the 'Unset' icon in the test explorer.
- `testing.iconSkipped.retired`: Retired color for the 'Skipped' icon in the test explorer.
- `testing.peekBorder`: Color of the peek view borders and arrow.
- `testing.peekHeaderBackground`: Color of the peek view borders and arrow.
- `testing.message.error.lineBackground`: Margin color beside error messages shown inline in the editor.
- `testing.message.info.decorationForeground`: Text color of test info messages shown inline in the editor.
- `testing.message.info.lineBackground`: Margin color beside info messages shown inline in the editor.
- `testing.messagePeekBorder`: Color of the peek view borders and arrow when peeking a logged message.
- `testing.messagePeekHeaderBackground`: Color of the peek view borders and arrow when peeking a logged message.
- `testing.coveredBackground`: Background color of text that was covered.
- `testing.coveredBorder`: Border color of text that was covered.
- `testing.coveredGutterBackground`: Gutter color of regions where code was covered.
- `testing.uncoveredBranchBackground`: Background of the widget shown for an uncovered branch.
- `testing.uncoveredBackground`: Background color of text that was not covered.
- `testing.uncoveredBorder`: Border color of text that was not covered.
- `testing.uncoveredGutterBackground`: Gutter color of regions where code not covered.
- `testing.coverCountBadgeBackground`: Background for the badge indicating execution count
- `testing.coverCountBadgeForeground`: Foreground for the badge indicating execution count
- `testing.message.error.badgeBackground`: Background color of test error messages shown inline in the editor.
- `testing.message.error.badgeBorder`: Border color of test error messages shown inline in the editor.
- `testing.message.error.badgeForeground`: Text color of test error messages shown inline in the editor.

## Welcome page colors

- `welcomePage.background`: Background color for the Welcome page.
- `welcomePage.progress.background`: Foreground color for the Welcome page progress bars.
- `welcomePage.progress.foreground`: Background color for the Welcome page progress bars.
- `welcomePage.tileBackground`: Background color for the tiles on the Welcome page.
- `welcomePage.tileHoverBackground`: Hover background color for the tiles on the Welcome page.
- `welcomePage.tileBorder`: Border color for the tiles on the Welcome page.

- `walkThrough.embeddedEditorBackground`: Background color for the embedded editors on the Interactive Playground.
- `walkthrough.stepTitle.foreground`: Foreground color of the heading of each walkthrough step.

## Git colors

- `gitDecoration.addedResourceForeground`: Color for added Git resources. Used for file labels and the SCM viewlet.
- `gitDecoration.modifiedResourceForeground`: Color for modified Git resources. Used for file labels and the SCM viewlet.
- `gitDecoration.deletedResourceForeground`: Color for deleted Git resources. Used for file labels and the SCM viewlet.
- `gitDecoration.renamedResourceForeground`: Color for renamed or copied Git resources. Used for file labels and the SCM viewlet.
- `gitDecoration.stageModifiedResourceForeground`: Color for staged modifications git decorations.  Used for file labels and the SCM viewlet.
- `gitDecoration.stageDeletedResourceForeground`: Color for staged deletions git decorations.  Used for file labels and the SCM viewlet.
- `gitDecoration.untrackedResourceForeground`: Color for untracked Git resources. Used for file labels and the SCM viewlet.
- `gitDecoration.ignoredResourceForeground`: Color for ignored Git resources. Used for file labels and the SCM viewlet.
- `gitDecoration.conflictingResourceForeground`: Color for conflicting Git resources. Used for file labels and the SCM viewlet.
- `gitDecoration.submoduleResourceForeground`: Color for submodule resources.
- `git.blame.editorDecorationForeground`: Color for the blame editor decoration.

## Source Control Graph colors

- `scmGraph.historyItemHoverLabelForeground`: History item hover label foreground color.
- `scmGraph.foreground1`: Source control graph foreground color (1).
- `scmGraph.foreground2`: Source control graph foreground color (2).
- `scmGraph.foreground3`: Source control graph foreground color (3).
- `scmGraph.foreground4`: Source control graph foreground color (4).
- `scmGraph.foreground5`: Source control graph foreground color (5).
- `scmGraph.historyItemHoverAdditionsForeground`: History item hover additions foreground color.
- `scmGraph.historyItemHoverDeletionsForeground`: History item hover deletions foreground color.
- `scmGraph.historyItemRefColor`: History item reference color.
- `scmGraph.historyItemRemoteRefColor`: History item remote reference color.
- `scmGraph.historyItemBaseRefColor`: History item base reference color.
- `scmGraph.historyItemHoverDefaultLabelForeground`: History item hover default label foreground color.
- `scmGraph.historyItemHoverDefaultLabelBackground`: History item hover default label background color.

## Settings Editor colors

**Note:** These colors are for the GUI settings editor which can be opened with the `Preferences: Open Settings (UI)` command.

- `settings.headerForeground`: The foreground color for a section header or active title.
- `settings.modifiedItemIndicator`: The line that indicates a modified setting.
- `settings.dropdownBackground`: Dropdown background.
- `settings.dropdownForeground`: Dropdown foreground.
- `settings.dropdownBorder`: Dropdown border.
- `settings.dropdownListBorder`: Dropdown list border.
- `settings.checkboxBackground`: Checkbox background.
- `settings.checkboxForeground`: Checkbox foreground.
- `settings.checkboxBorder`: Checkbox border.
- `settings.rowHoverBackground`: The background color of a settings row when hovered.
- `settings.textInputBackground`: Text input box background.
- `settings.textInputForeground`: Text input box foreground.
- `settings.textInputBorder`: Text input box border.
- `settings.numberInputBackground`: Number input box background.
- `settings.numberInputForeground`: Number input box foreground.
- `settings.numberInputBorder`: Number input box border.
- `settings.focusedRowBackground`: Background color of a focused setting row.
- `settings.focusedRowBorder`: The color of the row's top and bottom border when the row is focused.
- `settings.headerBorder`: The color of the header container border.
- `settings.sashBorder`: The color of the Settings editor splitview sash border.
- `settings.settingsHeaderHoverForeground`: The foreground color for a section header or hovered title.

## Breadcrumbs colors

The theme colors for breadcrumbs navigation:

- `breadcrumb.foreground`: Color of breadcrumb items.
- `breadcrumb.background`: Background color of breadcrumb items.
- `breadcrumb.focusForeground`: Color of focused breadcrumb items.
- `breadcrumb.activeSelectionForeground`: Color of selected breadcrumb items.
- `breadcrumbPicker.background`: Background color of breadcrumb item picker.

## Snippets colors

The theme colors for snippets:

- `editor.snippetTabstopHighlightBackground`: Highlight background color of a snippet tabstop.
- `editor.snippetTabstopHighlightBorder`: Highlight border color of a snippet tabstop.
- `editor.snippetFinalTabstopHighlightBackground`: Highlight background color of the final tabstop of a snippet.
- `editor.snippetFinalTabstopHighlightBorder`: Highlight border color of the final tabstop of a snippet.

## Symbol Icons colors

The theme colors for symbol icons that appear in the Outline view, breadcrumb navigation, and suggest widget:

- `symbolIcon.arrayForeground`: The foreground color for array symbols.
- `symbolIcon.booleanForeground`: The foreground color for boolean symbols.
- `symbolIcon.classForeground`: The foreground color for class symbols.
- `symbolIcon.colorForeground`: The foreground color for color symbols.
- `symbolIcon.constantForeground`: The foreground color for constant symbols.
- `symbolIcon.constructorForeground`: The foreground color for constructor symbols.
- `symbolIcon.enumeratorForeground`: The foreground color for enumerator symbols.
- `symbolIcon.enumeratorMemberForeground`: The foreground color for enumerator member symbols.
- `symbolIcon.eventForeground`: The foreground color for event symbols.
- `symbolIcon.fieldForeground`: The foreground color for field symbols.
- `symbolIcon.fileForeground`: The foreground color for file symbols.
- `symbolIcon.folderForeground`: The foreground color for folder symbols.
- `symbolIcon.functionForeground`: The foreground color for function symbols.
- `symbolIcon.interfaceForeground`: The foreground color for interface symbols.
- `symbolIcon.keyForeground`: The foreground color for key symbols.
- `symbolIcon.keywordForeground`: The foreground color for keyword symbols.
- `symbolIcon.methodForeground`: The foreground color for method symbols.
- `symbolIcon.moduleForeground`: The foreground color for module symbols.
- `symbolIcon.namespaceForeground`: The foreground color for namespace symbols.
- `symbolIcon.nullForeground`: The foreground color for null symbols.
- `symbolIcon.numberForeground`: The foreground color for number symbols.
- `symbolIcon.objectForeground`: The foreground color for object symbols.
- `symbolIcon.operatorForeground`: The foreground color for operator symbols.
- `symbolIcon.packageForeground`: The foreground color for package symbols.
- `symbolIcon.propertyForeground`: The foreground color for property symbols.
- `symbolIcon.referenceForeground`: The foreground color for reference symbols.
- `symbolIcon.snippetForeground`: The foreground color for snippet symbols.
- `symbolIcon.stringForeground`: The foreground color for string symbols.
- `symbolIcon.structForeground`: The foreground color for struct symbols.
- `symbolIcon.textForeground`: The foreground color for text symbols.
- `symbolIcon.typeParameterForeground`: The foreground color for type parameter symbols.
- `symbolIcon.unitForeground`: The foreground color for unit symbols.
- `symbolIcon.variableForeground`: The foreground color for variable symbols.

## Debug Icons colors

- `debugIcon.breakpointForeground`: Icon color for breakpoints.
- `debugIcon.breakpointDisabledForeground`: Icon color for disabled breakpoints.
- `debugIcon.breakpointUnverifiedForeground`: Icon color for unverified breakpoints.
- `debugIcon.breakpointCurrentStackframeForeground`: Icon color for the current breakpoint stack frame.
- `debugIcon.breakpointStackframeForeground`: Icon color for all breakpoint stack frames.
- `debugIcon.startForeground`: Debug toolbar icon for start debugging.
- `debugIcon.pauseForeground`: Debug toolbar icon for pause.
- `debugIcon.stopForeground`: Debug toolbar icon for stop.
- `debugIcon.disconnectForeground`: Debug toolbar icon for disconnect.
- `debugIcon.restartForeground`: Debug toolbar icon for restart.
- `debugIcon.stepOverForeground`: Debug toolbar icon for step over.
- `debugIcon.stepIntoForeground`: Debug toolbar icon for step into.
- `debugIcon.stepOutForeground`: Debug toolbar icon for step over.
- `debugIcon.continueForeground`: Debug toolbar icon for continue.
- `debugIcon.stepBackForeground`: Debug toolbar icon for step back.

- `debugConsole.infoForeground`: Foreground color for info messages in debug REPL console.
- `debugConsole.warningForeground`: Foreground color for warning messages in debug REPL console.
- `debugConsole.errorForeground`: Foreground color for error messages in debug REPL console.
- `debugConsole.sourceForeground`: Foreground color for source filenames in debug REPL console.
- `debugConsoleInputIcon.foreground`: Foreground color for debug console input marker icon.

## Notebook colors

- `notebook.editorBackground`: Notebook background color.
- `notebook.cellBorderColor`: The border color for notebook cells.
- `notebook.cellHoverBackground`: The background color of a cell when the cell is hovered.
- `notebook.cellInsertionIndicator`: The color of the notebook cell insertion indicator.
- `notebook.cellStatusBarItemHoverBackground`: The background color of notebook cell status bar items.
- `notebook.cellToolbarSeparator`: The color of the separator in the cell bottom toolbar
- `notebook.cellEditorBackground`: The color of the notebook cell editor background
- `notebook.focusedCellBackground`: The background color of a cell when the cell is focused.
- `notebook.focusedCellBorder`: The color of the cell's focus indicator borders when the cell is focused.
- `notebook.focusedEditorBorder`: The color of the notebook cell editor border.
- `notebook.inactiveFocusedCellBorder`: The color of the cell's top and bottom border when a cell is focused while the primary focus is outside of the editor.
- `notebook.inactiveSelectedCellBorder`: The color of the cell's borders when multiple cells are selected.
- `notebook.outputContainerBackgroundColor`: The Color of the notebook output container background.
- `notebook.outputContainerBorderColor`: The border color of the notebook output container.
- `notebook.selectedCellBackground`: The background color of a cell when the cell is selected.
- `notebook.selectedCellBorder`: The color of the cell's top and bottom border when the cell is selected but not focused.
- `notebook.symbolHighlightBackground`: Background color of highlighted cell
- `notebookScrollbarSlider.activeBackground`: Notebook scrollbar slider background color when clicked on.
- `notebookScrollbarSlider.background`: Notebook scrollbar slider background color.
- `notebookScrollbarSlider.hoverBackground`: Notebook scrollbar slider background color when hovering.
- `notebookStatusErrorIcon.foreground`: The error icon color of notebook cells in the cell status bar.
- `notebookStatusRunningIcon.foreground`: The running icon color of notebook cells in the cell status bar.
- `notebookStatusSuccessIcon.foreground`: The success icon color of notebook cells in the cell status bar.
- `notebookEditorOverviewRuler.runningCellForeground`: The color of the running cell decoration in the notebook editor overview ruler.

## Chart colors

- `charts.foreground`: Contrast color for text in charts.
- `charts.lines`: Color for lines in charts.
- `charts.red`: Color for red elements in charts.
- `charts.blue`: Color for blue elements in charts.
- `charts.yellow`: Color for yellow elements in charts.
- `charts.orange`: Color for orange elements in charts.
- `charts.green`: Color for green elements in charts.
- `charts.purple`: Color for purple elements in charts.
- `chart.line`: Line color for the chart.
- `chart.axis`: Axis color for the chart.
- `chart.guide`: Guide line for the chart.

## Ports colors

- `ports.iconRunningProcessForeground`: The color of the icon for a port that has an associated running process.

## Comments View colors

- `commentsView.resolvedIcon`: Icon color for resolved comments.
- `commentsView.unresolvedIcon`: Icon color for unresolved comments.

## Action Bar colors

- `actionBar.toggledBackground`: Background color for toggled action items in action bar.

## Simple Find Widget colors

- `simpleFindWidget.sashBorder`: Border color of the sash border.

## Gauge colors

- `gauge.background`: Gauge background color.
- `gauge.foreground`: Gauge foreground color.
- `gauge.border`: Gauge border color.
- `gauge.warningBackground`: Gauge warning background color.
- `gauge.warningForeground`: Gauge warning foreground color.
- `gauge.errorBackground`: Gauge error background color.
- `gauge.errorForeground`: Gauge error foreground color.

## Markdown

- `markdownAlert.note.foreground`: Foreground color for note alerts in markdown.
- `markdownAlert.tip.foreground`: Foreground color for tip alerts in markdown.
- `markdownAlert.important.foreground`: Foreground color for important alerts in markdown.
- `markdownAlert.warning.foreground`: Foreground color for warning alerts in markdown.
- `markdownAlert.caution.foreground`: Foreground color for caution alerts in markdown.

## Agent Session colors
- `agentSessionReadIndicator.foreground`: Foreground color for the read indicator in an agent session.
- `agentSessionSelectedBadge.border`: Border color for the badges in selected agent session items.
- `agentSessionSelectedUnfocusedBadge.border`: Border color for the badges in selected agent session items when the view is unfocused.
- `agentStatusIndicator.background`: Background color of the agent status indicator in the titlebar.
- `aiCustomizationManagement.sashBorder`: The color of the Chat Customization Management editor splitview sash border.

## Extension colors

Color IDs can also be contributed by extensions through the [color contribution point](#contributescolors). These colors also appear when using code complete in the `workbench.colorCustomizations` settings and the color theme definition file. Users can see what colors an extension defines in the [extension contributions](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace#_extension-details) tab.

# Product Icon Reference

Visual Studio Code contains a set of built-in icons that are used in views and the editor, but can also be used in hovers, the status bar, and by extensions. These icons are **product icons** as opposed to **file icons**, which are used next to file names throughout the UI.

The product icons that ship with VS Code are contained in the [Codicon icon font](https://github.com/microsoft/vscode-codicons) and form the **default** product icon theme. Extensions can provide new [Product Icon Themes](extension-guides.md#product-icon-theme) to redefine these icons and give VS Code a new appearance.

In order to allow this, all product icons are identified by an ID. The icon identifier is what's used in UI components in labels (`$(pencil)`), in the API as `ThemeIcon` and in contributions when icons are needed.

The association of icon identifier to an actual icon font glyph happens the product icon theme.

## Icons in labels

Icons can be used in Markdown labels in hovers, in the  `StatusBarItem` text and `QuickPickItem` label API. The syntax for adding an icon in Markdown is `$(iconIdentifier)`:

```ts
$(alert);
```

You can also embed text and use multiple icons:

```ts
$(eye) $(heart) $(mark-github) GitHub
```

To place a literal `${...}` text inside a label, escape the `$` with a backslash:

```ts
\$(eye)
```

## Animation

You can apply a spinning animation to the following icons by appending `~spin` to the icon name:

- `sync`
- `loading`
- `gear`

```ts
$(sync~spin)
```

## Icon contribution point

The icon contribution point allow extensions to define additional icons by ID, along with a default icon. The icon ID can then be used by the extension (or any other extensions that depend on the extension) in labels (`$(iconId)`) or at all places where a `ThemeIcon` can be used (`new ThemeIcon("iconId")`).

```json
"contributes": {
  "icons": {
        "distro-ubuntu": {
            "description": "Ubuntu icon",
            "default": {
                "fontPath": "./distroicons.woff",
                "fontCharacter": "\\E001"
            }
        },
        "distro-fedora": {
            "description": "Ubuntu icon",
            "default": {
                "fontPath": "./distroicons.woff",
                "fontCharacter": "\\E002"
            }
        }
    }
}
```

Product icon themes can redefine the icon (if they know about the icon ID).

## Icon Listing

Below is a listing of the built-in product icons by identifier.

The ID of the icon identifies the location where the icon is used. The default codicon ID describes which icon from the codicon library is used by default, and the preview shows what that icon looks like.

[Product Icon Themes](extension-guides.md#product-icon-theme) can replace each icon individually, as well as all icons from the codicon library.

| identifier                        | default codicon ID                | description |
| --------------------------------- | --------------------------------- | --------------------------------- |
|accounts-view-bar-icon|account|Accounts icon in the view bar.|
|breakpoints-activate|activate-breakpoints|Icon for the activate action in the breakpoints view.|
|breakpoints-remove-all|close-all|Icon for the Remove All action in the breakpoints view.|
|breakpoints-view-icon|debug-alt|View icon of the breakpoints view.|
|callhierarchy-incoming|call-incoming|Icon for incoming calls in the call hierarchy view.|
|callhierarchy-outgoing|call-outgoing|Icon for outgoing calls in the call hierarchy view.|
|callstack-view-icon|debug-alt|View icon of the call stack view.|
|callstack-view-session|bug|Icon for the session icon in the call stack view.|
|chat-editor-label-icon|comment-discussion|Icon of the chat editor label.|
|comments-view-icon|comment-discussion|View icon of the comments view.|
|debug-breakpoint|debug-breakpoint|Icon for breakpoints.|
|debug-breakpoint-conditional|debug-breakpoint-conditional|Icon for conditional breakpoints.|
|debug-breakpoint-conditional-disabled|debug-breakpoint-conditional-disabled|Icon for disabled conditional breakpoints.|
|debug-breakpoint-conditional-unverified|debug-breakpoint-conditional-unverified|Icon for unverified conditional breakpoints.|
|debug-breakpoint-data|debug-breakpoint-data|Icon for data breakpoints.|
|debug-breakpoint-data-disabled|debug-breakpoint-data-disabled|Icon for disabled data breakpoints.|
|debug-breakpoint-data-unverified|debug-breakpoint-data-unverified|Icon for unverified data breakpoints.|
|debug-breakpoint-disabled|debug-breakpoint-disabled|Icon for disabled breakpoints.|
|debug-breakpoint-function|debug-breakpoint-function|Icon for function breakpoints.|
|debug-breakpoint-function-disabled|debug-breakpoint-function-disabled|Icon for disabled function breakpoints.|
|debug-breakpoint-function-unverified|debug-breakpoint-function-unverified|Icon for unverified function breakpoints.|
|debug-breakpoint-log|debug-breakpoint-log|Icon for log breakpoints.|
|debug-breakpoint-log-disabled|debug-breakpoint-log-disabled|Icon for disabled log breakpoint.|
|debug-breakpoint-log-unverified|debug-breakpoint-log-unverified|Icon for unverified log breakpoints.|
|debug-breakpoint-unsupported|debug-breakpoint-unsupported|Icon for unsupported breakpoints.|
|debug-breakpoint-unverified|debug-breakpoint-unverified|Icon for unverified breakpoints.|
|debug-collapse-all|collapse-all|Icon for the collapse all action in the debug views.|
|debug-configure|gear|Icon for the debug configure action.|
|debug-console|debug-console|Icon for the debug console open action.|
|debug-console-clear-all|clear-all|Icon for the clear all action in the debug console.|
|debug-console-evaluation-input|arrow-small-right|Icon for the debug evaluation input marker.|
|debug-console-evaluation-prompt|chevron-right|Icon for the debug evaluation prompt.|
|debug-console-view-icon|debug-console|View icon of the debug console view.|
|debug-continue|debug-continue|Icon for the debug continue action.|
|debug-disconnect|debug-disconnect|Icon for the debug disconnect action.|
|debug-gripper|gripper|Icon for the debug bar gripper.|
|debug-hint|debug-hint|Icon for breakpoint hints shown on hover in editor glyph margin.|
|debug-pause|debug-pause|Icon for the debug pause action.|
|debug-restart|debug-restart|Icon for the debug restart action.|
|debug-restart-frame|debug-restart-frame|Icon for the debug restart frame action.|
|debug-reverse-continue|debug-reverse-continue|Icon for the debug reverse continue action.|
|debug-stackframe|debug-stackframe|Icon for a stackframe shown in the editor glyph margin.|
|debug-stackframe-focused|debug-stackframe-focused|Icon for a focused stackframe  shown in the editor glyph margin.|
|debug-start|debug-start|Icon for the debug start action.|
|debug-step-back|debug-step-back|Icon for the debug step back action.|
|debug-step-into|debug-step-into|Icon for the debug step into action.|
|debug-step-out|debug-step-out|Icon for the debug step out action.|
|debug-step-over|debug-step-over|Icon for the debug step over action.|
|debug-stop|debug-stop|Icon for the debug stop action.|
|default-view-icon|window|Default view icon.|
|diff-editor-next-change|arrow-down|Icon for the next change action in the diff editor.|
|diff-editor-previous-change|arrow-up|Icon for the previous change action in the diff editor.|
|diff-editor-toggle-whitespace|whitespace|Icon for the toggle whitespace action in the diff editor.|
|diff-insert|add|Line decoration for inserts in the diff editor.|
|diff-remove|remove|Line decoration for removals in the diff editor.|
|diff-review-close|close|Icon for 'Close' in diff review.|
|diff-review-insert|add|Icon for 'Insert' in diff review.|
|diff-review-remove|remove|Icon for 'Remove' in diff review.|
|disassembly-editor-label-icon|debug|Icon of the disassembly editor label.|
|explorer-view-icon|files|View icon of the explorer view.|
|extensions-clear-search-results|clear-all|Icon for the 'Clear Search Result' action in the extensions view.|
|extensions-configure-recommended|pencil|Icon for the 'Configure Recommended Extensions' action in the extensions view.|
|extensions-editor-label-icon|extensions|Icon of the extension editor label.|
|extensions-filter|filter|Icon for the 'Filter' action in the extensions view.|
|extensions-info-message|info|Icon shown with an info message in the extensions editor.|
|extensions-install-count|cloud-download|Icon shown along with the install count in the extensions view and editor.|
|extensions-install-local-in-remote|cloud-download|Icon for the 'Install Local Extension in Remote' action in the extensions view.|
|extensions-install-workspace-recommended|cloud-download|Icon for the 'Install Workspace Recommended Extensions' action in the extensions view.|
|extensions-manage|gear|Icon for the 'Manage' action in the extensions view.|
|extensions-rating|star|Icon shown along with the rating in the extensions view and editor.|
|extensions-refresh|refresh|Icon for the 'Refresh' action in the extensions view.|
|extensions-remote|remote|Icon to indicate that an extension is remote in the extensions view and editor.|
|extensions-star-empty|star-empty|Empty star icon used for the rating in the extensions editor.|
|extensions-star-full|star-full|Full star icon used for the rating in the extensions editor.|
|extensions-star-half|star-half|Half star icon used for the rating in the extensions editor.|
|extensions-sync-enabled|sync|Icon to indicate that an extension is synced.|
|extensions-sync-ignored|sync-ignored|Icon to indicate that an extension is ignored when syncing.|
|extensions-view-icon|extensions|View icon of the extensions view.|
|extensions-warning-message|warning|Icon shown with a warning message in the extensions editor.|
|find-collapsed|chevron-right|Icon to indicate that the editor find widget is collapsed.|
|find-expanded|chevron-down|Icon to indicate that the editor find widget is expanded.|
|find-next-match|arrow-down|Icon for 'Find Next' in the editor find widget.|
|find-previous-match|arrow-up|Icon for 'Find Previous' in the editor find widget.|
|find-replace|replace|Icon for 'Replace' in the editor find widget.|
|find-replace-all|replace-all|Icon for 'Replace All' in the editor find widget.|
|find-selection|selection|Icon for 'Find in Selection' in the editor find widget.|
|folding-collapsed|chevron-right|Icon for collapsed ranges in the editor glyph margin.|
|folding-expanded|chevron-down|Icon for expanded ranges in the editor glyph margin.|
|getting-started-beginner|lightbulb|Icon used for the beginner category of getting started|
|getting-started-codespaces|github|Icon used for the codespaces category of getting started|
|getting-started-item-checked|pass-filled|Used to represent getting started items which have been completed|
|getting-started-item-unchecked|circle-large-outline|Used to represent getting started items which have not been completed|
|getting-started-setup|heart|Icon used for the setup category of getting started|
|goto-next-location|arrow-down|Icon for goto next editor location.|
|goto-previous-location|arrow-up|Icon for goto previous editor location.|
|keybindings-add|add|Icon for the add action in the keybinding UI.|
|keybindings-edit|edit|Icon for the edit action in the keybinding UI.|
|keybindings-editor-label-icon|keyboard|Icon of the keybindings editor label.|
|keybindings-record-keys|record-keys|Icon for the 'record keys' action in the keybinding UI.|
|keybindings-sort|sort-precedence|Icon for the 'sort by precedence' toggle in the keybinding UI.|
|loaded-scripts-view-icon|debug-alt|View icon of the loaded scripts view.|
|marker-navigation-next|chevron-down|Icon for goto next marker.|
|marker-navigation-previous|chevron-up|Icon for goto previous marker.|
|markers-view-filter|filter|Icon for the filter configuration in the markers view.|
|markers-view-icon|warning|View icon of the markers view.|
|markers-view-multi-line-collapsed|chevron-down|Icon indicating that multiple lines are collapsed in the markers view.|
|markers-view-multi-line-expanded|chevron-up|Icon indicating that multiple lines are shown in the markers view.|
|multi-diff-editor-label-icon|diff-multiple|Icon of the multi diff editor label.|
|notebook-clear|clear-all|Icon to clear cell outputs in notebook editors.|
|notebook-collapsed|chevron-right|Icon to annotate a collapsed section in notebook editors.|
|notebook-delete-cell|trash|Icon to delete a cell in notebook editors.|
|notebook-edit|pencil|Icon to edit a cell in notebook editors.|
|notebook-execute|play|Icon to execute in notebook editors.|
|notebook-execute-all|run-all|Icon to execute all cells in notebook editors.|
|notebook-expanded|chevron-down|Icon to annotate an expanded section in notebook editors.|
|notebook-kernel-configure|settings-gear|Configure icon in kernel configuration widget in notebook editors.|
|notebook-kernel-select|server-environment|Configure icon to select a kernel in notebook editors.|
|notebook-mimetype|code|Icon for a mime type in notebook editors.|
|notebook-move-down|arrow-down|Icon to move down a cell in notebook editors.|
|notebook-move-up|arrow-up|Icon to move up a cell in notebook editors.|
|notebook-open-as-text|file-code|Icon to open the notebook in a text editor.|
|notebook-render-output|preview|Icon to render output in diff editor.|
|notebook-revert|discard|Icon to revert in notebook editors.|
|notebook-split-cell|split-vertical|Icon to split a cell in notebook editors.|
|notebook-state-error|error|Icon to indicate an error state in notebook editors.|
|notebook-state-success|check|Icon to indicate a success state in notebook editors.|
|notebook-stop|primitive-square|Icon to stop an execution in notebook editors.|
|notebook-stop-edit|check|Icon to stop editing a cell in notebook editors.|
|notebook-unfold|unfold|Icon to unfold a cell in notebook editors.|
|notifications-clear|close|Icon for the clear action in notifications.|
|notifications-clear-all|clear-all|Icon for the clear all action in notifications.|
|notifications-collapse|chevron-down|Icon for the collapse action in notifications.|
|notifications-configure|gear|Icon for the configure action in notifications.|
|notifications-expand|chevron-up|Icon for the expand action in notifications.|
|notifications-hide|chevron-down|Icon for the hide action in notifications.|
|open-editors-view-icon|book|View icon of the open editors view.|
|outline-view-icon|symbol-class|View icon of the outline view.|
|output-view-icon|output|View icon of the output view.|
|panel-close|close|Icon to close a panel.|
|panel-maximize|chevron-up|Icon to maximize a panel.|
|panel-restore|chevron-down|Icon to restore a panel.|
|parameter-hints-next|chevron-down|Icon for show next parameter hint.|
|parameter-hints-previous|chevron-up|Icon for show previous parameter hint.|
|ports-forward-icon|plus|Icon for the forward action.|
|ports-open-browser-icon|globe|Icon for the open browser action.|
|ports-stop-forward-icon|x|Icon for the stop forwarding action.|
|ports-view-icon|plug|View icon of the remote ports view.|
|preferences-clear-input|clear-all|Icon for clear input in the settings and keybinding UI.|
|preferences-open-settings|go-to-file|Icon for open settings commands.|
|private-ports-view-icon|lock|Icon representing a private remote port.|
|public-ports-view-icon|eye|Icon representing a public remote port.|
|refactor-preview-view-icon|lightbulb|View icon of the refactor preview view.|
|remote-explorer-documentation|book|Documentation icon in the remote explorer view.|
|remote-explorer-feedback|twitter|Feedback icon in the remote explorer view.|
|remote-explorer-get-started|star|Getting started icon in the remote explorer view.|
|remote-explorer-report-issues|comment|Report issue icon in the remote explorer view.|
|remote-explorer-review-issues|issues|Review issue icon in the remote explorer view.|
|remote-explorer-view-icon|remote-explorer|View icon of the remote explorer view.|
|review-comment-collapse|chevron-up|Icon to collapse a review comment.|
|run-view-icon|debug-alt|View icon of the Run and Debug view.|
|runtime-extensions-editor-label-icon|extensions|Icon of the runtime extensions editor label.|
|search-clear-results|clear-all|Icon for clear results in the search view.|
|search-collapse-results|collapse-all|Icon for collapse results in the search view.|
|search-details|ellipsis|Icon to make search details visible.|
|search-editor-label-icon|search|Icon of the search editor label.|
|search-expand-results|expand-all|Icon for expand results in the search view.|
|search-hide-replace|chevron-right|Icon to collapse the replace section in the search view.|
|search-new-editor|new-file|Icon for the action to open a new search editor.|
|search-refresh|refresh|Icon for refresh in the search view.|
|search-remove|close|Icon to remove a search result.|
|search-replace|replace|Icon for replace in the search view.|
|search-replace-all|replace-all|Icon for replace all in the search view.|
|search-show-context|list-selection|Icon for toggle the context in the search editor.|
|search-show-replace|chevron-down|Icon to expand the replace section in the search view.|
|search-stop|search-stop|Icon for stop in the search view.|
|search-view-icon|search|View icon of the search view.|
|settings-add|add|Icon for the add action in the Settings UI.|
|settings-discard|discard|Icon for the discard action in the Settings UI.|
|settings-edit|edit|Icon for the edit action in the Settings UI.|
|settings-editor-label-icon|settings|Icon of the settings editor label.|
|settings-folder-dropdown|triangle-down|Icon for the folder dropdown button in the split JSON Settings editor.|
|settings-group-collapsed|chevron-right|Icon for a collapsed section in the split JSON Settings editor.|
|settings-group-expanded|chevron-down|Icon for an expanded section in the split JSON Settings editor.|
|settings-more-action|gear|Icon for the 'more actions' action in the Settings UI.|
|settings-remove|close|Icon for the remove action in the Settings UI.|
|settings-sync-view-icon|sync|View icon of the Settings Sync view.|
|settings-view-bar-icon|settings-gear|Settings icon in the view bar.|
|source-control-view-icon|source-control|View icon of the Source Control view.|
|suggest-more-info|chevron-right|Icon for more information in the suggest widget.|
|tasks-list-configure|gear|Configuration icon in the tasks selection list.|
|tasks-remove|close|Icon for remove in the tasks selection list.|
|terminal-kill|trash|Icon for killing a terminal instance.|
|terminal-new|add|Icon for creating a new terminal instance.|
|terminal-rename|gear|Icon for rename in the terminal quick menu.|
|terminal-view-icon|terminal|View icon of the terminal view.|
|test-view-icon|beaker|View icon of the test view.|
|testing-cancel-icon|close|Icon to cancel ongoing test runs.|
|testing-debug-icon|debug-alt|Icon of the "debug test" action.|
|testing-error-icon|warning|Icon shown for tests that have an error.|
|testing-failed-icon|close|Icon shown for tests that failed.|
|testing-passed-icon|pass|Icon shown for tests that passed.|
|testing-queued-icon|watch|Icon shown for tests that are queued.|
|testing-run-all-icon|run-all|Icon of the "run all tests" action.|
|testing-run-icon|run|Icon of the "run test" action.|
|testing-show-as-list-icon|list-tree|Icon shown when the test explorer is disabled as a tree.|
|testing-skipped-icon|debug-step-over|Icon shown for tests that are skipped.|
|testing-unset-icon|circle-outline|Icon shown for tests that are in an unset state.|
|timeline-open|history|Icon for the open timeline action.|
|timeline-pin|pin|Icon for the pin timeline action.|
|timeline-refresh|refresh|Icon for the refresh timeline action.|
|timeline-unpin|pinned|Icon for the unpin timeline action.|
|timeline-view-icon|history|View icon of the timeline view.|
|variables-view-icon|debug-alt|View icon of the variables view.|
|view-pane-container-collapsed|chevron-right|Icon for a collapsed view pane container.|
|view-pane-container-expanded|chevron-down|Icon for an expanded view pane container.|
|watch-expressions-add|add|Icon for the add action in the watch view.|
|watch-expressions-add-function-breakpoint|add|Icon for the add function breakpoint action in the watch view.|
|watch-expressions-remove-all|close-all|Icon for the Remove All action in the watch view.|
|watch-view-icon|debug-alt|View icon of the watch view.|
|widget-close|close|Icon for the close action in widgets.|
|workspace-trust-editor-label-icon|shield|Icon of the workspace trust editor label.|

The Codicon library contains all the icons used in VS Code views, as well as a set of useful icons.

VS Code extensions can use these icons in labels, views, and trees.

| identifier |
| --------------------------------- |
|account|
|activate-breakpoints|
|add|
|alert|
|archive|
|array|
|arrow-both|
|arrow-circle-down|
|arrow-circle-left|
|arrow-circle-right|
|arrow-circle-up|
|arrow-down|
|arrow-left|
|arrow-right|
|arrow-small-down|
|arrow-small-left|
|arrow-small-right|
|arrow-small-up|
|arrow-swap|
|arrow-up|
|azure-devops|
|azure|
|beaker-stop|
|beaker|
|bell|
|bell-dot|
|bell-slash|
|bell-slash-dot|
|bold|
|book|
|bookmark|
|bracket-dot|
|bracket-error|
|bracket|
|briefcase|
|broadcast|
|browser|
|bug|
|calendar|
|call-incoming|
|call-outgoing|
|case-sensitive|
|check|
|check-all|
|checklist|
|chevron-down|
|chevron-left|
|chevron-right|
|chevron-up|
|chip|
|chrome-close|
|chrome-maximize|
|chrome-minimize|
|chrome-restore|
|circle-filled|
|circle-large-filled|
|circle-large-outline|
|circle-outline|
|circle-slash|
|circuit-board|
|clear-all|
|clippy|
|clock|
|clone|
|close|
|close-all|
|close-dirty|
|cloud|
|cloud-download|
|cloud-upload|
|code|
|coffee|
|collapse-all|
|color-mode|
|combine|
|comment|
|comment-add|
|comment-discussion|
|comment-draft|
|comment-unresolved|
|compare-changes|
|compass-active|
|compass-dot|
|compass|
|console|
|copilot|
|copy|
|credit-card|
|dash|
|dashboard|
|database|
|debug-all|
|debug|
|debug-alt|
|debug-alt-small|
|debug-breakpoint|
|debug-breakpoint-conditional|
|debug-breakpoint-conditional-disabled|
|debug-breakpoint-conditional-unverified|
|debug-breakpoint-data|
|debug-breakpoint-data-disabled|
|debug-breakpoint-data-unverified|
|debug-breakpoint-disabled|
|debug-breakpoint-function|
|debug-breakpoint-function-disabled|
|debug-breakpoint-function-unverified|
|debug-breakpoint-log|
|debug-breakpoint-log-disabled|
|debug-breakpoint-log-unverified|
|debug-breakpoint-unsupported|
|debug-breakpoint-unverified|
|debug-console|
|debug-continue-small|
|debug-continue|
|debug-coverage|
|debug-disconnect|
|debug-hint|
|debug-line-by-line|
|debug-pause|
|debug-rerun|
|debug-restart|
|debug-restart-frame|
|debug-reverse-continue|
|debug-stackframe|
|debug-stackframe-active|
|debug-stackframe-dot|
|debug-stackframe-focused|
|debug-start|
|debug-step-back|
|debug-step-into|
|debug-step-out|
|debug-step-over|
|debug-stop|
|desktop-download|
|device-camera|
|device-camera-video|
|device-desktop|
|device-mobile|
|diff|
|diff-added|
|diff-ignored|
|diff-modified|
|diff-removed|
|diff-renamed|
|discard|
|edit|
|editor-layout|
|ellipsis|
|empty-window|
|error-small|
|error|
|exclude|
|expand-all|
|export|
|extensions|
|eye|
|eye-closed|
|eye-unwatch|
|eye-watch|
|feedback|
|file|
|file-add|
|file-binary|
|file-code|
|file-directory|
|file-directory-create|
|file-media|
|file-pdf|
|file-submodule|
|file-symlink-directory|
|file-symlink-file|
|file-text|
|file-zip|
|files|
|filter-filled|
|filter|
|flame|
|fold|
|fold-down|
|fold-up|
|folder|
|folder-active|
|folder-library|
|folder-opened|
|game|
|gather|
|gear|
|gift|
|gist|
|gist-fork|
|gist-new|
|gist-private|
|gist-secret|
|git-branch|
|git-branch-create|
|git-branch-delete|
|git-commit|
|git-compare|
|git-fetch|
|git-fork-private|
|git-merge|
|git-pull-request|
|git-pull-request-abandoned|
|git-pull-request-closed|
|git-pull-request-create|
|git-pull-request-draft|
|git-pull-request-new-changes|
|git-pull-request-go-to-changes|
|github|
|github-action|
|github-alt|
|github-inverted|
|globe|
|go-to-file|
|grabber|
|graph|
|graph-left|
|graph-line|
|graph-scatter|
|gripper|
|group-by-ref-type|
|heart|
|history|
|home|
|horizontal-rule|
|hubot|
|inbox|
|indent|
|info|
|insert|
|inspect|
|issue-closed|
|issue-draft|
|issue-opened|
|issue-reopened|
|issues|
|italic|
|jersey|
|json|
|kebab-horizontal|
|kebab-vertical|
|key|
|keyboard|
|law|
|layers-active|
|layers-dot|
|layers|
|layout-activitybar-left|
|layout-activitybar-right|
|layout-centered|
|layout-menubar|
|layout-panel-center|
|layout-panel-justify|
|layout-panel-left|
|layout-panel-right|
|layout-panel|
|layout-sidebar-left|
|layout-sidebar-right|
|layout-statusbar|
|layout|
|library|
|light-bulb|
|lightbulb|
|lightbulb-autofix|
|link|
|link-external|
|list-filter|
|list-flat|
|list-ordered|
|list-selection|
|list-tree|
|list-unordered|
|live-share|
|loading|
|location|
|lock-small|
|lock|
|log-in|
|log-out|
|logo-github|
|magnet|
|mail|
|mail-read|
|mail-reply|
|mark-github|
|markdown|
|megaphone|
|mention|
|menu|
|merge|
|mic|
|mic-filled|
|microscope|
|milestone|
|mirror|
|mirror-private|
|mirror-public|
|more|
|mortar-board|
|move|
|multiple-windows|
|music|
|mute|
|new-file|
|new-folder|
|newline|
|no-newline|
|note|
|notebook|
|notebook-template|
|octoface|
|open-preview|
|organization|
|organization-filled|
|organization-outline|
|output|
|package|
|paintcan|
|pass|
|pass-filled|
|pencil|
|person|
|person-add|
|person-filled|
|person-follow|
|person-outline|
|pie-chart|
|piano|
|pin|
|pinned|
|pinned-dirty|
|play|
|play-circle|
|plug|
|plus|
|preserve-case|
|preview|
|primitive-dot|
|primitive-square|
|project|
|pulse|
|question|
|quote|
|radio-tower|
|reactions|
|record|
|record-keys|
|record-small|
|redo|
|references|
|refresh|
|regex|
|remote|
|remote-explorer|
|remove|
|remove-close|
|repl|
|replace|
|replace-all|
|reply|
|repo|
|repo-clone|
|repo-create|
|repo-delete|
|repo-force-push|
|repo-forked|
|repo-pull|
|repo-push|
|repo-sync|
|report|
|request-changes|
|rocket|
|root-folder|
|root-folder-opened|
|rss|
|ruby|
|run|
|run-all|
|run-above|
|run-below|
|run-errors|
|save|
|save-all|
|save-as|
|screen-full|
|screen-normal|
|search|
|search-save|
|search-stop|
|search-fuzzy|
|selection|
|send|
|server|
|server-environment|
|server-process|
|settings|
|settings-gear|
|shield|
|sign-in|
|sign-out|
|smiley|
|snake|
|sparkle|
|sort-precedence|
|source-control|
|split-horizontal|
|split-vertical|
|squirrel|
|star|
|star-add|
|star-delete|
|star-empty|
|star-full|
|star-half|
|stop|
|stop-circle|
|symbol-array|
|symbol-boolean|
|symbol-class|
|symbol-color|
|symbol-constant|
|symbol-constructor|
|symbol-enum|
|symbol-enum-member|
|symbol-event|
|symbol-field|
|symbol-file|
|symbol-folder|
|symbol-function|
|symbol-interface|
|symbol-key|
|symbol-keyword|
|symbol-method|
|symbol-misc|
|symbol-module|
|symbol-namespace|
|symbol-null|
|symbol-number|
|symbol-numeric|
|symbol-object|
|symbol-operator|
|symbol-package|
|symbol-parameter|
|symbol-property|
|symbol-reference|
|symbol-ruler|
|symbol-snippet|
|symbol-string|
|symbol-struct|
|symbol-structure|
|symbol-text|
|symbol-type-parameter|
|symbol-unit|
|symbol-value|
|symbol-variable|
|sync|
|sync-ignored|
|tag-add|
|tag-remove|
|tag|
|target|
|tasklist|
|telescope|
|terminal-bash|
|terminal-cmd|
|terminal-debian|
|terminal-linux|
|terminal-powershell|
|terminal-tmux|
|terminal-ubuntu|
|terminal|
|text-size|
|three-bars|
|thumbsdown|
|thumbsdown-filled|
|thumbsup|
|thumbsup-filled|
|tools|
|trash|
|trashcan|
|triangle-down|
|triangle-left|
|triangle-right|
|triangle-up|
|twitter|
|type-hierarchy|
|type-hierarchy-sub|
|type-hierarchy-super|
|unfold|
|ungroup-by-ref-type|
|unlock|
|unmute|
|unverified|
|variable|
|verified-filled|
|verified|
|versions|
|vm|
|vm-active|
|vm-connect|
|vm-outline|
|vm-running|
|vr|
|warning|
|watch|
|whitespace|
|whole-word|
|window|
|word-wrap|
|workspace-trusted|
|workspace-unknown|
|workspace-untrusted|
|wrench|
|wrench-subaction|
|x|
|zap|
|zoom-in|
|zoom-out|

# Document Selectors

Extensions can filter their features based on document selectors by language, file type, and location. This topic discusses document selectors, document schemes, and what extensions authors should be aware about.

## Text documents not on disk

Not all text documents are stored on disk, for example, newly created documents. Unless specified, a document selector applies to **all** document types. Use the `DocumentFilter` `scheme` property to narrow down on certain schemes, for example `{ scheme: 'file', language: 'typescript' }` for TypeScript files that are stored on disk.

## Document selectors

The Visual Studio Code extension API combines language-specific features, like IntelliSense, with document selectors through the `DocumentSelector` type. They are an easy mechanism to narrow down functionality to a specific language.

The snippet below registers a `HoverProvider` for TypeScript files and the document selector is the `typescript` language identifier string.

```ts
vscode.languages.registerHoverProvider('typescript', {
  provideHover(doc: vscode.TextDocument) {
    return new vscode.Hover('For *all* TypeScript documents.');
  }
});
```

A document selector can be more than just a language identifier and more complex selectors can use a `DocumentFilter` to filter based on the `scheme` and file location through a `pattern` path glob-pattern:

```ts
vscode.languages.registerHoverProvider(
  { pattern: '**/test/**' },
  {
    provideHover(doc: vscode.TextDocument) {
      return new vscode.Hover('For documents inside `test`-folders only');
    }
  }
);
```

The next snippet uses the `scheme` filter and combines it with a language identifier. The `untitled` scheme is for new files that have not yet been saved to disk.

```ts
vscode.languages.registerHoverProvider(
  { scheme: 'untitled', language: 'typescript' },
  {
    provideHover(doc: vscode.TextDocument) {
      return new vscode.Hover('For new, unsaved TypeScript documents only');
    }
  }
);
```

## Document scheme

The `scheme` of a document is often overlooked but is an important piece of information. Most documents are saved on disk and extension authors typically assume they are working with a file on disk. For example with a simple `typescript` selector, the assumption is **TypeScript files on disk**. However, there are scenarios where that assumption is too lax and a more explicit selector like `{ scheme: 'file', language: 'typescript' }` should be used.

The importance of this comes into play when features rely on reading/writing files from/to disk. Check out the snippet below:

```ts
// 👎 too lax
vscode.languages.registerHoverProvider('typescript', {
  provideHover(doc: vscode.TextDocument) {
    const { size } = fs.statSync(doc.uri.fsPath); // ⚠️ what about 'untitled:/Untitled1.ts' or others?
    return new vscode.Hover(`Size in bytes is ${size}`);
  }
});
```

The hover provider above wants to display the size of a document on disk but it fails to check whether the document is actually stored on disk. For example, it could be newly created and not yet saved. The correct way would be to tell VS Code that the provider can only work with files on disk.

```ts
// 👍 only works with files on disk
vscode.languages.registerHoverProvider(
  { scheme: 'file', language: 'typescript' },
  {
    provideHover(doc: vscode.TextDocument) {
      const { size } = fs.statSync(doc.uri.fsPath);
      return new vscode.Hover(`Size in bytes is ${size}`);
    }
  }
);
```

## Summary

Documents are usually stored on the file system, but not always: there are untitled documents, cached documents that Git uses, documents from remote sources like FTP, and so forth. If your feature relies on disk access, make sure to use a document selector with the `file` scheme.

## Next steps

To learn more about VS Code extensibility model, try these topics:

- [Extension Manifest File](#extension-manifest) - VS Code package.json extension manifest file reference
- [Contribution Points](#contribution-points) - VS Code contribution points reference
