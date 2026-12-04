# UX Guidelines (VSCode extension API snapshot)

This file is one chapter of the VSCode extension API knowledge base. [vscode-api-official.md](../vscode-api-official.md) explains how to read the text and how to rebuild it from the upstream docs. Each section below is one page of the `api/ux-guidelines/` folder of the docs repository, in the order of the site's table of contents.

### Table of contents

- [UX Guidelines](#ux-guidelines)
  - [Containers](#containers)
  - [Items](#items)
  - [Common UI Elements](#common-ui-elements)
- [Activity Bar](#activity-bar-1)
  - [Links Resources](#links-resources)
- [Sidebars](#sidebars)
  - [Primary Sidebar](#primary-sidebar-1)
  - [Secondary Sidebar](#secondary-sidebar-1)
  - [Sidebar Toolbars](#sidebar-toolbars)
  - [Links](#links)
- [Panel](#panel-1)
  - [Panel Toolbar](#panel-toolbar-1)
  - [Links](#links-1)
- [Status Bar](#status-bar-1)
  - [Status Bar Items](#status-bar-items)
  - [Links](#links-2)
- [Views](#views)
  - [View Locations](#view-locations)
  - [View Containers](#view-containers)
  - [Tree Views](#tree-views)
  - [Welcome Views](#welcome-views)
  - [Views With Progress](#views-with-progress)
  - [View Actions](#view-actions)
  - [Links](#links-3)
- [Editor Actions](#editor-actions)
  - [Links](#links-4)
- [Quick Picks](#quick-picks)
  - [Multiple steps](#multiple-steps)
  - [Multiple selections](#multiple-selections)
  - [Title](#title)
  - [Using separators](#using-separators)
  - [Links](#links-5)
- [Command Palette](#command-palette-1)
  - [Links](#links-6)
- [Notifications](#notifications-1)
  - [Notification examples](#notification-examples)
  - [Progress notification](#progress-notification)
  - [Modal dialog](#modal-dialog)
  - [Links](#links-7)
- [Webviews](#webviews-1)
  - [Webview examples](#webview-examples)
  - [Webview views](#webview-views)
  - [Links](#links-8)
- [Context Menus](#context-menus-1)
  - [Links](#links-9)
- [Walkthroughs](#walkthroughs-1)
  - [Links](#links-10)
- [Settings](#settings-1)
  - [Links](#links-11)

# UX Guidelines

These guidelines cover the best practices for creating extensions that seamlessly integrate with VS Code's native interface and patterns. In these guidelines, you can expect to find:

- An outline of VS Code's overall UI architecture and elements
- Recommendations and examples for UI contributed by an extension
- Links to relevant guides and samples

Before diving into the details, it's important to understand how the various architectural UI parts of VS Code fit together and how and where your extension could contribute.

## Containers

The VS Code interface can roughly be divided into two main concepts: **containers** and **items**. Generally speaking, containers can be considered the larger sections of the VS Code interface that render one or more items:

### Activity Bar

The [Activity Bar](#activity-bar-1) is a core navigation surface in VS Code. Extensions can contribute items to the Activity Bar that function as [View Containers](references.md#contributesviewscontainers) that render [Views](#views) in the Primary Sidebar.

### Primary Sidebar

The [Primary Sidebar](#primary-sidebar-1) renders one or more [Views](#views). The Activity Bar and the Primary Sidebar are tightly coupled. Clicking on a contributed Activity Bar Item (read: View Container) opens up the Primary Sidebar where one or more View associated with that View Container will be rendered. A concrete example would be the Explorer. Clicking on the Explorer Item will open up the Primary Sidebar where the Folder(s), Timeline, and Outline Views are visible.

### Secondary Sidebar

The [Secondary Sidebar](#secondary-sidebar-1) also functions as a surface for rendering a View Container with Views. Users can drag views like the Terminal or the Problems view to the Secondary Sidebar to customize their layout.

### Editor

The Editor area contains one or more Editor Groups. Extensions can contribute [Custom Editors](references.md#contributescustomeditors) or [Webviews](extension-guides.md#webview-api) to open in the Editor area. They can also contribute [Editor Actions](#editor-actions) to expose additional icon buttons in the Editor Toolbar.

### Panel

The [Panel](#panel-1) is another area for exposing View Containers. By default, Views like the Terminal, Problems, and Output can be viewed in a single tab at a time in the Panel. Users can also drag views into a split layout much like they can do in the Editor. Additionally, extensions can choose to add View Containers specifically to the Panel instead of the Activity Bar/Primary Sidebar.

### Status Bar

The [Status Bar](#status-bar-1) provides contextual information about the workspace and currently active file. It renders two groups of [Status Bar Items](#status-bar-items).

## Items

Extensions can add items to the various containers listed above.

### View

[Views](#views) can be contributed in the form of a [Tree View](#tree-views), [Welcome View](#welcome-views), or [Webview View](#webview-views) and can be dragged around to other areas of the interface.

### View Toolbar

Extensions can expose View-specific [actions](#view-actions) that appear as buttons on a View Toolbar.

### Sidebar Toolbar

Actions scoped to an entire View Container can also be exposed in the [Sidebar Toolbar](#sidebar-toolbars).

### Editor Toolbar

Extensions can contribute [Editor Actions](#editor-actions) scoped to an editor directly in the Editor Toolbar.

### Panel Toolbar

The [Panel Toolbar](#panel-toolbar-1) can expose options scoped to the currently selected View. For example the Terminal view exposes actions to add a new terminal, split the view layout, and more. Switching to the Problems view exposes a different set of actions.

### Status Bar Item

On the left, [Status Bar Items](#status-bar-items) are scoped to the entire Workspace. On the right, items are scoped to the active file.

## Common UI Elements

### Command Palette

Extensions can contribute Commands that appears in the [Command Palette](#command-palette-1) to quickly execute some functionality.

### Quick Pick

[Quick Picks](#quick-picks) capture a user's input in several different ways. They can ask for a single selection, multiple selections, or even freeform text input.

### Notifications

[Notifications](#notifications-1) are used to communicate information, warning, and error messages to users. They can also be used to indicate progress.

### Webviews

[Webviews](#webviews-1) can be used to display custom content and functionality for use cases that go beyond VS Code's "native" API.

### Context Menus

In contrast to the Command Palette's consistent location, [Context Menus](#context-menus-1) give users the ability to perform actions or configure something from a specific location.

### Walkthroughs

[Walkthroughs](#walkthroughs-1) provide a consistent experience for onboarding users to an extension via a multi-step checklist featuring rich content.

### Settings

[Settings](#settings-1) enable users to configure options relevant to the extension.

# Activity Bar

The Activity Bar is a core navigation surface in VS Code. Extensions can contribute [View Containers](#view-containers) to the Activity Bar that appear as Activity Bar Items. Users can drag the item to other locations like the Panel to customize their layout.

**✔️ Do**

- Use an icon that matches the default Activity Bar item icon style
- Use a clear, obvious name for the [View Container](#view-containers) associated with the item

**❌ Don't**

- Duplicate an existing icon
- Use an Activity Bar item to open a Webview Panel

## Links Resources

- [View Container contribution point](references.md#contributesviewscontainers)
- [View contribution point](references.md#contributesviews)

# Sidebars

The Primary and Secondary Sidebars consists of one or more [Views](#views) contributed by a [View Container](#view-containers). Extensions can contribute Views to an existing View Container (for example, Explorer) or they can contribute an entirely new View Container.

**✔️ Do**

- Group related Views and content together
- Use clear, descriptive names for View Containers and their Views

**❌ Don't**

- Use an excessive number of View Containers. A single View Container (such as a Sidebar with Views unique to that extension) is generally enough for most extensions.
- Use an excessive number of Views (3-5 is a comfortable max for most screen sizes)
- Add content to the Sidebar that could be a simple Command.
- Repeat existing functionality

## Primary Sidebar

Many extensions choose to contribute Views and/or View Containers to the Primary Sidebar given the high visibility it gives content. Use good judgement when adding content here—too much contributed UI can lead to a cluttered experience that can confuse your users.

## Secondary Sidebar

As the name implies, the Secondary Sidebar is normally considered an auxiliary location for Views. While extensions cannot contribute Views directly to it by default, users can drag Views from the Primary Sidebar or the Panel to customize their layout.

## Sidebar Toolbars

By default, View Containers in the Sidebar with more than one View will feature a single `...` icon button in the Sidebar Toolbar to show and hide each View. That looks something like this:

However, if only one View is used, the Sidebar will automatically consolidate the UI to use the Sidebar Toolbar to render all of the actions specific to that View. In place of the `...` button, the two actions associated with the 'Notes' View are rendered in its place:

As with other toolbars, be careful to not add too many actions to reduce clutter and confusion. If possible, use an existing product icon paired with a descriptive Command name.

## Links

- [View Container contribution point](references.md#contributesviewscontainers)
- [View contribution point](references.md#contributesviews)
- [View Actions extension guide](extension-guides.md#view-actions)
- [Welcome View contribution point](references.md#contributesviewswelcome)
- [Tree View extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/tree-view-sample)
- [Webview View extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/webview-view-sample)
- [Welcome View extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/welcome-view-content-sample)

# Panel

The Panel functions as another main area to display [View Containers](references.md#contributesviewscontainers).

**✔️ Do**

- Render Views in the Panel that benefit from more horizontal space
- Use for Views that provide supporting functionality

**❌ Don't**

- Use for Views that are meant to be always visible since users often minimize the Panel
- Render custom Webview content that fails to resize/reflow properly when dragged to other View Containers (like the Primary or Secondary Sidebars).

## Panel Toolbar

The Panel Toolbar can expose options scoped to the currently selected View. For example the Terminal view exposes [View Actions](extension-guides.md#view-actions) to add a new terminal, split the view layout, and more. Switching to the Problems view exposes a different set of actions. Similar to the [Sidebar Toolbar](#sidebar-toolbars), the toolbar will only render if there is just a single View. If more than one View is used, each View will render its own toolbar.

**✔️ Do**

- Use an existing [product icon](references.md#icon-listing) if available
- Provide clear, useful tooltips

**❌ Don't**

- Don't add an excessive number of icon buttons. Consider using a [Context Menu](references.md#contributesmenus) if more options are needed for a specific button.
- Don't duplicate the default Panel icons (collapse/expand, close, etc.)

## Links

- [View Container contribution point](references.md#contributesviewscontainers)
- [View contribution point](references.md#contributesviews)
- [View Actions extension guide](extension-guides.md#view-actions)

# Status Bar

The [Status Bar](extension-capabilities.md#status-bar-item) sits at the bottom of the VS Code workbench and displays information and actions that relate to your workspace. Items are placed into two groups: Primary (left) and Secondary (right). Items that relate to the entire workspace (status, problems/warnings, sync) go on the left and items that are secondary or contextual (language, spacing, feedback) go on the right. Limit the number of items added, as other extensions contribute to the same area.

**✔️ Do**

* Use short text labels
* Use icons only when necessary
* Use icons only for clear metaphors
* Place primary (global) items on the left
* Place secondary (contextual) items on the right

**❌ Don't**

* Add custom colors
* Add more than one icon (unless necessary)
* Add more than one item (unless necessary)

## Status Bar Items

### Progress Status Bar item

When needing to show discreet progress (progress happening in the background), it's recommended to show a Status Bar item with the loading icon (you can also add spin animation). If progress needs to be elevated for user attention, we recommend moving to a progress notification.

### Error and Warning Status Bar Items

If you need to show an item that is highly visible for warning or error purposes, you can configure a Status Bar Item to use a warning or error background color. Only use this pattern as a last resort and only for special cases given their prominence in the Status Bar.

## Links

* Status Bar Item API reference (`StatusBarItem`)
* [Status Bar extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/statusbar-sample)

# Views

[Views](references.md#contributesviews) are containers of content that can appear in the Sidebar or Panel. Views can contain Tree Views, Welcome Views, or Webview Views and can also display View Actions. Views can also be rearranged by the user or moved to another View Container (for example, from the Primary Sidebar to the Secondary Sidebar). Limit the number of Views created as other extensions can contribute in the same View Container.

**✔️ Do**

* Use existing icons when possible
* Use file icons for language files
* Use a Tree View for displaying data
* Add an icon to every View (in case it is moved to the Activity Bar or Secondary Sidebar—both of which use icons to represent the View)
* Keep the number of Views to a minimum
* Keep the length of names to a minimum
* Limit the use of custom Webview Views

**❌ Don't**

* Repeat existing functionality
* Use tree items as single action items (for example, firing a Command on click)
* Use custom Webview Views if not necessary
* Use an Activity Bar Item (View Container) to open a Webview in the Editor

## View Locations

Views can be placed in [existing View Containers](references.md#contributesviews), such as the File Explorer, Source Control (SCM) and Debug View Containers. They can also be added to a custom [View Container](#view-containers) via the Activity Bar. In addition, Views can be added to any View Container in the Panel. They can also be dragged to the Secondary Sidebar.

## View Containers

View Containers, as the name implies, are the "parent" container in which Views are rendered. Extensions can contribute custom View Containers to the [Activity Bar](#activity-bar-1)/[Primary Sidebar](#sidebars) or to the Panel. Users can drag an entire View Container from the Activity Bar to the Panel (or vice versa) and can also move individual Views.

## Tree Views

Tree Views are a powerful and flexible format to display content in a View. Extensions can add everything from simple flat lists to deeply nested trees.

* Use descriptive labels to give context to items (if applicable)
* Use product icons to distinguish between item types (if applicable)

**❌ Don't**

* Use Tree View Items as buttons to fire Commands
* Avoid deep nesting unless necessary. A few levels of folders/items is a good balance for most situations.
* Add more than three actions to an item

## Welcome Views

When a view is empty, you can [add content to guide users](references.md#contributesviewswelcome) on how to use your extension or get started. Links and icons are supported in Welcome views.

**✔️ Do**

* Use Welcome views only when necessary
* Use links instead of buttons when possible
* Use buttons only for primary actions
* Use clear link text to indicate the link destination
* Limit the length of the content
* Limit the number of Welcome views
* Limit the number of buttons in views

**❌ Don't**

* Use buttons if not necessary
* Use Welcome views for promotions
* Use generic "read more" as link text

## Views With Progress

You can also show progress in a view (`ProgressLocation`) by referencing the view's ID.

## View Actions

Views can expose [View Actions](extension-guides.md#view-actions) on the View Toolbar. Be careful not to add too many actions to avoid noise and confusion. Using the built-in product icons helps an extension fit in alongside the native UI. However, an SVG icon can be supplied if a custom icon is needed.

## Links

* [View Container API reference](references.md#contributesviewscontainers)
* [View API reference](references.md#contributesviews)
* [View Actions extension guide](extension-guides.md#view-actions)
* [Tree View extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/tree-view-sample)
* [Welcome View extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/welcome-view-content-sample)
* [Webview View extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/webview-view-sample)

# Editor Actions

[Editor actions](references.md#contributescommands) can appear in the editor toolbar. You can either add an icon as a quick action or add menu item under the overflow menu (**...**).

**✔️ Do**

* Show only when contextually appropriate
* Use icons from the icon library
* Use the overflow menu for secondary actions

❌ Don't

* Add more than one icon
* Add custom colors
* Use emojis

## Links

* [Custom Editor extension guide](extension-guides.md#custom-editor-api)
* [Custom Editor API reference](references.md#contributescustomeditors)
* [Custom Editor extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/custom-editor-sample)
* [Webview extension guide](extension-guides.md#webview-api)
* [Webview extension sample](https://github.com/microsoft/vscode-extension-samples/blob/main/webview-sample)

# Quick Picks

[Quick Picks](extension-capabilities.md#quick-pick) are an easy way to perform actions and receive input from the user. This is helpful when selecting a configuration option, needing to filter content, or picking from a list of items.

**✔️ Do**

* Use icons for clear metaphors
* Use thoughtful icons that add clarity and help differentiate items
* Use the description for displaying the current items (if applicable)
* Use the detail for providing (brief) additional context
* Use the multi-step pattern for a series of basic inputs
* Provide an option to create a new item when picking from a list (if applicable)
* Use a title for multi-step quick picks
* Use a title for quick picks without a text input
* Use a title for quick picks asking for text input (use the placeholder to show a hint or example)
* Use a title for quick picks featuring global buttons (e.g. a refresh icon)

❌ Don't

* Repeat existing functionality
* Use a title when the placeholder can describe the purpose on its own
* Use inputs without a placeholder

## Multiple steps

Quick Picks can be configured to feature multiple steps. Use these when you need to capture related-but-separate selections in a single flow. Avoid using quick picks for long flows with many steps—they aren't well suited to function as a wizard or similarly complex experience.

## Multiple selections

Use a multi-select quick pick for closely-related selections that need to be selected in one step.

## Title

Quick Picks can also be configured to show a title bar above the main input and selection UI. Use a title when the user needs more context for the selection being made. Avoid using a title that uses a label already used in the Quick Pick's input placeholder.

## Using separators

Quick Pick items can be grouped into clear sections using Quick Pick separators. These feature a divider and label to clearly show the section. Use separators if the extension features a quick pick containing multiple obvious groups of selections.

## Links

* Quick Pick API reference (`QuickPick`)
* Quick Pick Item API reference (`QuickPickItem`)
* [Quick Pick extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/quickinput-sample)

# Command Palette

The [Command Palette](references.md#contributescommands) is where all Commands are found. It's important that your command names are labeled appropriately so users can easily find them.

**✔️ Do**

* Add keyboard shortcuts where appropriate
* Use clear names for commands
* Group commands together in the same category

❌ Don't

* Overwrite existing keyboard shortcuts
* Use emojis in command names

## Links

* [Commands API reference](references.md#contributescommands)
* [Commands extension guide](extension-guides.md#commands)
* [Hello World extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/helloworld-sample)

# Notifications

[Notifications](extension-capabilities.md#display-notifications) display brief information that is surfaced from the bottom right of VS Code.

You can send three types of notifications:

* Information (`vscode.window.showInformationMessage`)
* Warning (`vscode.window.showWarningMessage`)
* Error (`vscode.window.showErrorMessage`)

It's important to limit the number of notifications sent in order to respect the user's attention. To help guide your decision on whether or not you should show a notification, please follow our notification decision tree:

## Notification examples

**✔️ Do**

* Respect the user's attention by only sending notifications when absolutely necessary
* Add a **Do not show again** option for every notification
* Show one notification at a time

**❌ Don't**

* Send repeated notifications
* Use for promotion
* Ask for feedback on the first install
* Show actions if there aren't any

## Progress notification

When needing to display progress for an indeterminate timeframe (for example, setting up an environment), you can use the progress notification. This type of global progress notification should be used as a last resort as progress is best kept within context (within a view or editor).

**✔️ Do**

* Show a link to see more details (like logs)
* Show information as setup progresses (initializing, building, etc.)
* Provide an action to cancel the operation (if applicable)
* Add timers for timed out scenarios

**❌ Don't**

* Leave a notification running in progress

## Modal dialog

When you need immediate user input for an action, you can opt to show a modal dialog. This UI element should be used with caution because a modal dialog blocks user interactions outside the dialog, until it's dismissed.

**✔️ Do**

* Only use modal dialogs if you need immediate user interaction
* Where appropriate, provide an action to avoid repeated user confirmation (*Always*/*Never* action)
* Consider using a checkbox to remember the user's choice

**❌ Don't**

* Use modal dialogs to confirm multiple steps
* Use modal dialogs for showing messages that don't require an action from the user
* Show a modal dialog for actions that are not explicitly initiated by the user

## Links

* [Hello World extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/helloworld-sample)
* [Notifications extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/notifications-sample)

# Webviews

If you need to display custom functionality that is beyond what the VS Code API supports, you can use [webviews](extension-guides.md#webview-api), which are fully customizable. It's important to understand that webviews should only be used if you absolutely need them.

**✔️ Do**

* Only use webviews when absolutely necessary
* Activate your extension only when contextually appropriate
* Open webviews only for the active window
* Ensure all elements in the view are themeable (see the [webview-view-sample](https://github.com/microsoft/vscode-extension-samples/blob/main/webview-view-sample/media/main.css) and [color tokens](references.md#theme-color) documentation)
* Ensure your views follow [accessibility guidance](https://code.visualstudio.com/docs/configure/accessibility/accessibility) (color contrast, ARIA labels, keyboard navigation)
* Use command actions in the toolbar and in the view

❌ Don't

* Use for promotions (upgrades, sponsors, etc.)
* Use for wizards
* Open on every window
* Open on extension updates (ask via a Notification instead)
* Add functionality that is unrelated to the editor or workspace
* Repeat existing functionality (Welcome page, Settings, configuration, etc.)

## Webview examples

**Simple Browser**

This extension opens a browser preview for the editor to the side.

**Pull Request**

This extension shows pull requests for the repository of the workspace in a custom tree view and then uses a webview for a detail view of the pull request.

## Webview views

You can also place webviews into any view container (sidebar or panel) and these elements are called webview views (`WebviewView`). The same webview guidance applies to webview views.

## Links

* [Webview extension guide](extension-guides.md#webview-api)
* [Webview extension sample](https://github.com/Microsoft/vscode-extension-samples/tree/main/webview-sample)
* [Webview View extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/webview-view-sample)

# Context Menus

[Menu items](references.md#contributesmenus) appear in views, actions, and right-click menus. It's important that the grouping of menus remain consistent. If your extension has actions that relate to files, place your actions in the File Explorer context menu (when appropriate). If an extension has actions for certain file types, only display it for those items.

**✔️ Do**

* Show actions when contextually appropriate
* Group similar actions together
* Place large groups of actions into a submenu

❌ Don't

* Show actions for every file without context

## Links

* [Context Menu API reference](references.md#contributesmenus)

# Walkthroughs

Walkthroughs provide a consistent experience for onboarding users to an extension via a multi-step checklist featuring rich content.

**✔️ Do**

- Use helpful images to add context to the current Walkthrough step.
- Make sure images work across different color themes. Use SVGs with VS Code's [Theme Colors](references.md#theme-color) if possible. The [Visual Studio Code Color Mapper](https://www.figma.com/community/plugin/1218260433851630449) Figma plugin enables easy theming of SVGs.
- Provide actions (for example, View all Commands) for each step. Use verbs where possible.

❌ Don't

- Add an excessive number of steps in a single walkthrough
- Add multiple walkthroughs unless absolutely necessary

## Links

- [Walkthroughs contribution point](references.md#contributeswalkthroughs)
- [SVG with Theme Color CSS variable example](https://github.com/microsoft/vscode/blob/a28eab68734e629c61590fae8c4b231c91f0eaaa/src/vs/workbench/contrib/welcomeGettingStarted/common/media/commandPalette.svg?short_path=52f2d6f#L11)
- [Visual Studio Code Color Mapper](https://www.figma.com/community/plugin/1218260433851630449)

# Settings

[Settings](references.md#contributesconfiguration) are how a user can configure your extension. Settings can be input boxes, booleans, dropdowns, lists, key/value pairs. If your extension requires the user to configure specific settings, you can open the Settings UI and query your extension setting via the setting ID.

**✔️ Do**

* Add default values to each setting
* Add clear descriptions to each setting
* Link to documentation for complicated settings
* Link to additional settings that are related
* Link to setting IDs when needing the user to configure specific settings

❌ Don't

* Create your own settings page/webview
* Create long descriptions

## Links

* [Configuration contribution point](references.md#contributesconfiguration)
