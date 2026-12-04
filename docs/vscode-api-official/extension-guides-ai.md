# Extension Guides: AI (VSCode extension API snapshot)

This file is one chapter of the VSCode extension API knowledge base. [vscode-api-official.md](../vscode-api-official.md) explains how to read the text and how to rebuild it from the upstream docs. Each section below is one page of the `api/extension-guides/ai/` folder of the docs repository, in the order of the site's table of contents.

### Table of contents

- [AI extensibility in VS Code](#ai-extensibility-in-vs-code)
  - [Why extend AI in VS Code?](#why-extend-ai-in-vs-code)
  - [Extend the chat experience](#extend-the-chat-experience)
  - [Build your own AI-powered features](#build-your-own-ai-powered-features)
  - [Decide which option to use](#decide-which-option-to-use)
  - [Next steps](#next-steps)
- [Language Model Tool API](#language-model-tool-api)
  - [What is tool calling in an LLM?](#what-is-tool-calling-in-an-llm)
  - [Why implement a language model tool in your extension?](#why-implement-a-language-model-tool-in-your-extension)
  - [Create a language model tool](#create-a-language-model-tool)
  - [Tool-calling flow](#tool-calling-flow)
  - [Guidelines and conventions](#guidelines-and-conventions)
  - [Related content](#related-content)
- [Integrate MCP servers with Copilot](#integrate-mcp-servers-with-copilot)
  - [Make your server available to Copilot](#make-your-server-available-to-copilot)
  - [MCP support in Copilot](#mcp-support-in-copilot)
  - [Create an MCP installation or lookup URL](#create-an-mcp-installation-or-lookup-url)
  - [Register an MCP server in your extension](#register-an-mcp-server-in-your-extension)
  - [Local harness compatibility (deprecated)](#local-harness-compatibility-deprecated)
  - [Related content](#related-content-1)
- [Language Model API](#language-model-api)
  - [Build the language model prompt](#build-the-language-model-prompt)
  - [Send the language model request](#send-the-language-model-request)
  - [Interpret the response](#interpret-the-response)
  - [Considerations](#considerations)
  - [Testing your extension](#testing-your-extension)
  - [Publishing your extension](#publishing-your-extension)
  - [Related content](#related-content-2)
- [Tutorial: Generate AI-powered code annotations by using the Language Model API](#tutorial-generate-ai-powered-code-annotations-by-using-the-language-model-api)
  - [Prerequisites](#prerequisites)
  - [Scaffold out the extension](#scaffold-out-the-extension)
  - [Modify the package.json file to include the correct commands](#modify-the-packagejson-file-to-include-the-correct-commands)
  - [Implement the "annotate" command](#implement-the-annotate-command)
  - [Add a button to the editor title bar](#add-a-button-to-the-editor-title-bar)
  - [Next Steps](#next-steps-1)
  - [Related content](#related-content-3)
- [Language Model Chat Provider API](#language-model-chat-provider-api)
  - [Overview](#overview)
  - [Language model information](#language-model-information)
  - [Register the provider](#register-the-provider)
  - [Implement the provider](#implement-the-provider)
  - [Message format and conversion](#message-format-and-conversion)
  - [Response parts](#response-parts)
  - [Getting started](#getting-started)
  - [Related content](#related-content-4)
- [Craft language model prompts](#craft-language-model-prompts)
  - [Manage priorities in the conversation history](#manage-priorities-in-the-conversation-history)
  - [Grow file contents to fit](#grow-file-contents-to-fit)
  - [Summary](#summary)

# AI extensibility in VS Code

This article provides an overview of AI extensibility options in Visual Studio Code, helping you choose the right approach for your extension.

VS Code includes powerful AI features that enhance the coding experience:

- **Code completion**: Offers inline code suggestions as you type
- **Agent mode**: Enables AI to autonomously plan and execute development tasks with specialized tools
- **Chat**: Lets developers use natural language to ask questions or make edits in codebase through chat interfaces
- **Smart actions**: Use AI-enhanced actions for common development tasks, integrated throughout the editor

You can extend and customize each of these built-in capabilities to create tailored AI experiences that meet the specific needs of your users.

## Why extend AI in VS Code?

Adding AI capabilities to your extension brings several benefits to your users:

- **Domain-specific knowledge in agent mode**: Let agent mode access your company's data sources and services
- **Enhanced user experience**: Provide intelligent assistance tailored to your extension's domain
- **Domain specialization**: Create AI features specific to a programming language, framework, or domain
- **Extend chat capabilities**: Add specialized tools or assistants to the chat interface for more powerful interactions
- **Improved developer productivity**: Enhance common developer tasks, like debugging, code reviewing or testing, with AI capabilities

## Extend the chat experience

### Agent plugin

Start with an [agent plugin](https://code.visualstudio.com/docs/agent-customization/agent-plugins) to distribute a domain-specific chat workflow. Package skills for expertise and reusable tasks with an MCP server for data access and actions. Add a custom agent when users need an ongoing specialist role.

For interactive workflows, [MCP Apps](#mcp-apps) can provide buttons, forms, and other controls in chat. Provide useful tool results for clients that do not render the app.

Plugins are the recommended replacement for [deprecated chat participants](https://code.visualstudio.com/docs/agent-customization/migrate-customizations#_replace-chat-participants). They do not require a participant request handler. Use extension tools instead when a capability depends on editor APIs or live editor state.

### Language model tool

Language model tools enable you to extend agent mode in VS Code with domain-specific capabilities. In agent mode, these tools are automatically invoked based on the user's chat prompt to perform specialized tasks or retrieve information from a data source or service. Users can also reference these tools explicitly in their chat prompt by #-mentioning the tool.

To implement a language model tool, use the [Language Model Tools API](#language-model-tool-api) within your VS Code extension. A language model tool can access all VS Code extension APIs and provide deep integration with the editor.

**Key benefits**:

- Domain-specific capabilities as part of an autonomous coding workflow
- Your tool implementation can use VS Code APIs since it runs in the extension host process
- Easy distribution and deployment via the Visual Studio Marketplace

**Key considerations**:

- Remote deployment requires the extension to implement the client-server communication
- Reuse across different tools requires modular design and implementation

### MCP tool

Model Context Protocol (MCP) tools provide a way to integrate external services with language models by using a standardized protocol. In agent mode, these tools are automatically invoked based on the user's chat prompt to perform specialized tasks or retrieve information from external data sources.

MCP tools run outside of VS Code, either locally on the user's machine or as a remote service. Users can add MCP tools through JSON configuration or VS Code extension can configure them programmatically. You can implement MCP tools through various language SDKs and deployment options.

As MCP tools run outside of VS Code, they do not have access to the VS Code extension APIs.

**Key benefits**:

- Add domain-specific capabilities as part of an autonomous coding workflow
- Local and remote deployment options
- Reuse MCP servers in other MCP clients

**Key considerations**:

- No access to VS Code extension APIs
- Distribution and deployment require users to set up the MCP server

### Chat participant (deprecated)

Chat participants are not supported in the Copilot harness. The API remains available for Local harness compatibility, but new integrations should use plugins or tools. See [Replace chat participants](https://code.visualstudio.com/docs/agent-customization/migrate-customizations#_replace-chat-participants), including options for interactive UI and custom orchestration.

## Build your own AI-powered features

VS Code gives you direct programmatic access to AI models for creating custom AI-powered features in your extensions. This approach enables you to build editor-specific interactions that use AI capabilities without relying on the chat interface.

To use language models directly, use the [Language Model API](#language-model-api) within your VS Code extension. You can incorporate these AI capabilities into any extension feature, such as code actions, hover providers, custom views, and more.

**Key benefits**:

- Integrate AI capabilities into existing extension features or build new ones
- Running in the extension host process allows access to VS Code extension APIs
- Easy distribution and deployment via the Visual Studio Marketplace

**Key considerations**:

- Reuse across different experiences requires modular design and implementation

## Decide which option to use

When choosing the right approach for extending AI in your VS Code extension, consider the following guidelines:

1. **Choose an agent plugin when**:
    * You want to distribute domain expertise and workflows with their MCP integrations
    * You are replacing a chat participant with skills, tools, and optional MCP Apps
    * Your integration should work across clients rather than depend on editor APIs

1. **Choose Language Model Tool when**:
    - You want to extend chat in VS Code with specialized capabilities
    - You want automatic invocation based on user intent in agent mode
    - You want access to VS Code APIs for deep integration in VS Code
    - You want to distribute your tool through the VS Code Marketplace

1. **Choose MCP Tool when**:
    - You want to extend chat in VS Code with specialized capabilities
    - You want automatic invocation based on user intent in agent mode
    - You don't need to integrate with VS Code APIs
    - Your tool needs to work across different environments (not just VS Code)
    - Your tool should run remotely or locally

1. **Choose Language Model API when**:
    - You want to integrate AI capabilities into existing extension features
    - You're building UI experiences outside the chat interface
    - You need direct programmatic control over AI model requests

## Next steps

Choose the approach that best fits your extension's goals:

* [Package an agent plugin](https://code.visualstudio.com/docs/agent-customization/agent-plugins)
- [Implement a language model tool](#language-model-tool-api)
- [Register MCP tools in your VS Code extension](#integrate-mcp-servers-with-copilot)
- [Integrate AI in your extension with the Language Model API](#language-model-api)
- Extend code completions with the Inline Completions API (`InlineCompletionItemProvider`)

### Sample projects

* [Code-tutor migration example](https://code.visualstudio.com/docs/agent-customization/migrate-customizations#_example-migrate-a-code-tutor-to-a-plugin): Replace a participant with a plugin, skills, and MCP Apps
- [AI-powered code annotations tutorial](#tutorial-generate-ai-powered-code-annotations-by-using-the-language-model-api): Step-by-step guide for using the Language Model API
- [MCP extension sample](https://github.com/microsoft/vscode-extension-samples/blob/main/mcp-extension-sample): Extension that registers an MCP tool

# Language Model Tool API

Language model tools enable you to extend the functionality of a large language model (LLM) in chat with domain-specific capabilities. To process a user's chat prompt, [agents](https://code.visualstudio.com/docs/chat/chat-overview) in VS Code can automatically invoke these tools to perform specialized tasks as part of the conversation.

By contributing a language model tool in your VS Code extension, you can extend the agentic coding workflow while also providing deep integration with the editor. Extension tools are one of three types of tools available in VS Code, alongside [built-in tools and MCP tools](https://code.visualstudio.com/docs/agents/concepts/tools#_types-of-tools).

In this extension guide, you learn how to create a language model tool by using the Language Model Tools API and how to implement tool calling in a chat extension.

You can also extend the chat experience with specialized tools by contributing an [MCP server](#integrate-mcp-servers-with-copilot). See the [AI Extensibility Overview](#ai-extensibility-in-vs-code) for details on the different options and how to decide which approach to use.

> [!TIP]
> For information about using tools as an end user, see [Use tools with agents](https://code.visualstudio.com/docs/agents/run/tools).

## What is tool calling in an LLM?

A language model tool is a function that can be invoked as part of a language model request. For example, you might have a function that retrieves information from a database, performs some calculation, or calls an online API. When you contribute a tool in a VS Code extension, agent mode can then invoke the tool based on the context of the conversation.

The LLM never actually executes the tool itself, instead the LLM generates the parameters that are used to call your tool. It's important to clearly describe the tool's purpose, functionality, and input parameters so that the tool can be invoked in the right context.

The following diagram shows the tool-calling flow in agent mode in VS Code. See [Tool-calling flow](#tool-calling-flow) for details about the specific steps involved.

Read more about [function calling](https://platform.openai.com/docs/guides/function-calling) in the OpenAI documentation.

## Why implement a language model tool in your extension?

Implementing a language model tool in your extension has several benefits:

- **Extend agent mode** with specialized, domain-specific tools that are automatically invoked as part of responding to a user prompt. For example, enable database scaffolding and querying to dynamically provide the LLM with relevant context.
- **Deeply integrate with VS Code** by using the broad set of extension APIs. For example, use the [debug APIs](extension-guides.md#debugger-extension) to get the current debugging context and use it as part of the tool's functionality.
- **Distribute and deploy** tools via the Visual Studio Marketplace, providing a reliable and seamless experience for users. Users don't need a separate installation and update process for your tool.

You might consider implementing a language model tool with an [MCP server](#integrate-mcp-servers-with-copilot) in the following scenarios:

- You already have an MCP server implementation and also want to use it in VS Code.
- You want to reuse the same tool across different development environments and platforms.
- Your tool is hosted remotely as a service.
- You don't need access to VS Code APIs.

Learn more about the [differences between tool types](https://code.visualstudio.com/docs/agents/concepts/tools#_types-of-tools).

## Create a language model tool

Implementing a language model tool consists of two main parts:

1. Define the tool's configuration in the `package.json` file of your extension.
1. Implement the tool in your extension code by using the Language Model API reference (`vscode.lm`)

You can get started with a [basic example project](https://github.com/microsoft/vscode-extension-samples/tree/main/chat-sample).

### 1. Static configuration in `package.json`

The first step to define a language model tool in your extension is to define it in the `package.json` file of your extension. This configuration includes the tool name, description, input schema, and other metadata:

1. Add an entry for your tool in the `contributes.languageModelTools` section of your extension's `package.json` file.

1. Give the tool a unique name:

    | Property | Description |
    | -------- | ----------- |
    | `name` | The unique name of the tool, used to reference the tool in the extension implementation code. Format the name in the format `{verb}_{noun}`. See [naming guidelines](#guidelines-and-conventions). |
    | `displayName` | The user-friendly name of the tool, used for displaying in the UI. |

1. If the tool can be used with [agents](https://code.visualstudio.com/docs/agents/overview) or referenced in a chat prompt with `#`, add the following properties:

    Users can enable or disable the tool in the Chat view, similar to how this is done for [Model Context Protocol (MCP) tools](https://code.visualstudio.com/docs/agent-customization/mcp-servers).

    | Property | Description |
    | -------- | ----------- |
    | `canBeReferencedInPrompt` | Set to `true` if the tool can be used with [agents](https://code.visualstudio.com/docs/agents/overview) or referenced in chat. |
    | `toolReferenceName` | The name for users to reference the tool in a chat prompt via `#`. |
    | `icon` | The icon to display for the tool in the UI. |
    | `userDescription` | User-friendly description of the tool, used for displaying in the UI. |

1. Add a detailed description in `modelDescription`. This information is used by the LLM to determine in which context your tool should be used.

    - What exactly does the tool do?
    - What kind of information does it return?
    - When should and shouldn't it be used?
    - Describe important limitations or constraints of the tool.

1. If the tool takes input parameters, add an `inputSchema` property that describes the tool's input parameters.

    This JSON schema describes an object with the properties that the tool takes as input, and whether they are required. File paths should be absolute paths.

    Describe what each parameter does and how it relates to the tool's functionality.

1. Add a `when` clause to control when the tool is available.

    The `languageModelTools` contribution point lets you restrict when a tool is available for agent mode or can be referenced in a prompt by using a [when clause](references.md#when-clause-contexts). For example, a tool that gets the debug call stack information, should only be available when the user is debugging.

    ```json
    "contributes": {
        "languageModelTools": [
            {
                "name": "chat-tools-sample_tabCount",
                ...
                "when": "debugState == 'running'"
            }
        ]
    }
    ```

**Example tool definition**

The following example shows how to define a tool that counts the number of active tabs in a tab group.

```json
"contributes": {
    "languageModelTools": [
        {
            "name": "chat-tools-sample_tabCount",
            "tags": [
                "editors",
                "chat-tools-sample"
            ],
            "toolReferenceName": "tabCount",
            "displayName": "Tab Count",
            "modelDescription": "The number of active tabs in a tab group in VS Code.",
            "userDescription": "Count the number of active tabs in a tab group.",
            "canBeReferencedInPrompt": true,
            "icon": "$(files)",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "tabGroup": {
                        "type": "number",
                        "description": "The index of the tab group to check. This is optional- if not specified, the active tab group will be checked.",
                        "default": 0
                    }
                }
            }
        }
    ]
}
```

### 2. Tool implementation

Implement the language model tool by using the Language Model API (`vscode.lm`). This consists of the following steps:

1. On activation of the extension, register the tool with `vscode.lm.registerTool`.

    Provide the name of the tool as you specified it in the `name` property in `package.json`.

    If you want the tool to be private to your extension, skip the tool registration step.

    ```ts
    export function registerChatTools(context: vscode.ExtensionContext) {
        context.subscriptions.push(vscode.lm.registerTool('chat-tools-sample_tabCount', new TabCountTool()));
    }
    ```

1. Create a class that implements the `vscode.LanguageModelTool<>` interface.

1. Add tool confirmation messages in the `prepareInvocation` method.

    A generic confirmation dialog will always be shown for tools from extensions, but the tool can customize the confirmation message. Give enough context to the user to understand what the tool is doing. The message can be a `MarkdownString` containing a code block.

    The following example shows how to provide a confirmation message for the tab count tool.

    ```ts
    async prepareInvocation(
        options: vscode.LanguageModelToolInvocationPrepareOptions<ITabCountParameters>,
        _token: vscode.CancellationToken
    ) {
        const confirmationMessages = {
            title: 'Count the number of open tabs',
            message: new vscode.MarkdownString(
                `Count the number of open tabs?` +
                (options.input.tabGroup !== undefined
                    ? ` in tab group ${options.input.tabGroup}`
                    : '')
            ),
        };

        return {
            invocationMessage: 'Counting the number of tabs',
            confirmationMessages,
        };
    }
    ```

    If `prepareInvocation` returned `undefined`, the generic confirmation message will be shown. Note that the user can also select to "Always Allow" a certain tool.

1. Define an interface that describes the tool input parameters.

    The interface is used in the `invoke` method of the `vscode.LanguageModelTool` class. The input parameters are validated against the JSON schema you defined in the `inputSchema` in `package.json`.

    The following example shows the interface for the tab count tool.

    ```ts
    export interface ITabCountParameters {
        tabGroup?: number;
    }
    ```

1. Implement the `invoke` method. This method is called when the language model tool is invoked while processing a chat prompt.

    The `invoke` method receives the tool input parameters in the `options` parameter. The parameters are validated against the JSON schema defined in `inputSchema` in `package.json`.

    When an error occurs, throw an error with a message that makes sense to the LLM. Optionally, provide instructions on what the LLM should do next, such as retrying with different parameters, or performing a different action.

    The following example shows the implementation of the tab count tool. The result of the tool is an instance of type `vscode.LanguageModelToolResult`.

    ```ts
    async invoke(
        options: vscode.LanguageModelToolInvocationOptions<ITabCountParameters>,
        _token: vscode.CancellationToken
    ) {
        const params = options.input;
        if (typeof params.tabGroup === 'number') {
            const group = vscode.window.tabGroups.all[Math.max(params.tabGroup - 1, 0)];
            const nth =
                params.tabGroup === 1
                    ? '1st'
                    : params.tabGroup === 2
                        ? '2nd'
                        : params.tabGroup === 3
                            ? '3rd'
                            : `${params.tabGroup}th`;
            return new vscode.LanguageModelToolResult([new vscode.LanguageModelTextPart(`There are ${group.tabs.length} tabs open in the ${nth} tab group.`)]);
        } else {
            const group = vscode.window.tabGroups.activeTabGroup;
            return new vscode.LanguageModelToolResult([new vscode.LanguageModelTextPart(`There are ${group.tabs.length} tabs open.`)]);
        }
    }
    ```

View the full source code for implementing a [language model tool](https://github.com/microsoft/vscode-extension-samples/blob/main/chat-sample/src/tools.ts) in the VS Code Extension Samples repository.

## Tool-calling flow

When a user sends a chat prompt, the following steps occur:

1. Copilot determines the list of available tools based on the user's configuration.

    The list of tools consists of built-in tools, tools registered by extensions, and tools from [MCP servers](https://code.visualstudio.com/docs/agent-customization/mcp-servers). You can contribute to agent mode via extensions or MCP servers (shown in green in the diagram).

1. Copilot sends the request to the LLM and provides it with the prompt, chat context, and the list of tool definitions to consider.

    The LLM generates a response, which might include one or more requests to invoke a tool.

1. If needed, Copilot invokes the suggested tool(s) with the parameter values provided by the LLM.

    A tool response might result in more requests for tool invocations.

1. If there are errors or follow-up tool requests, Copilot iterates over the tool-calling flow until all tool requests are resolved.

1. Copilot returns the final response to the user, which might include responses from multiple tools.

## Guidelines and conventions

- **Naming**: write clear and descriptive names for tools and parameters.

    - **Tool name**: should be unique, and clearly describe their intent. Structure the tool name in the format `{verb}_{noun}`. For example, `get_weather`, `get_azure_deployment`, or `get_terminal_output`.

    - **Parameter name**: should describe the parameter's purpose. Structure the parameter name in the format `{noun}`. For example, `destination_location`, `ticker`, or `file_name`.

- **Descriptions**: write detailed descriptions for tools and parameters.

    - Describe what the tool does and when it should and shouldn't be used. For example, "This tool retrieves the weather for a given location."
    - Describe what each parameter does and how it relates to the tool's functionality. For example, "The `destination_location` parameter specifies the location for which to retrieve the weather. It should be a valid location name or coordinates."
    - Describe important limitations or constraints of the tool. For example, "This tool only retrieves weather data for locations in the United States. It might not work for other regions."

- **User confirmation**: provide a confirmation message for the tool invocation. A generic confirmation dialog will always be shown for tools from extensions, but the tool can customize the confirmation message. Give enough context to the user to understand what the tool is doing.

- **Error handling**: when an error occurs, throw an error with a message that makes sense to the LLM. Optionally, provide instructions on what the LLM should do next, such as retrying with different parameters, or performing a different action.

Get more best practices for creating tools in the [OpenAI documentation](https://platform.openai.com/docs/guides/function-calling?api-mode=chat#best-practices-for-defining-functions) and [Anthropic documentation](https://docs.anthropic.com/en/docs/build-with-claude/tool-use/overview).

## Related content

- Language Model API reference (`vscode.lm`)
- [Register an MCP server in a VS Code extension](#integrate-mcp-servers-with-copilot)
- [Use MCP tools in agent mode](https://code.visualstudio.com/docs/agent-customization/mcp-servers)

# Integrate MCP servers with Copilot

This reference helps Model Context Protocol (MCP) server and plugin authors integrate their tools with Copilot in VS Code. It covers configuration, supported capabilities, and editor-specific integrations.

The [Copilot harness](https://code.visualstudio.com/docs/agents/run/agent-harnesses#_copilot) uses the Copilot SDK, the shared agent runtime used by VS Code, [GitHub Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers), and the [GitHub Copilot app](https://docs.github.com/en/copilot/how-tos/github-copilot-app/customize-github-copilot-app#configuring-mcp-servers). Building for its MCP support makes the same server usable across these compatible Copilot experiences, not only in the editor. Your server implements MCP and doesn't need to depend on the Copilot SDK.

* **Make your server available:** choose a [delivery method](#make-your-server-available-to-copilot).
* **Check compatibility:** review [Copilot capability support](#mcp-support-in-copilot) and connected-client requirements.
* **Maintain an existing Local integration:** expand the [deprecated Local compatibility appendix](#local-harness-compatibility-deprecated) `feature(local-harness)`.

For protocol and server implementation guidance, use the [MCP documentation and SDKs](https://modelcontextprotocol.io/docs/sdk).

> [!TIP]
> For information about using MCP servers as an end user, see [Use MCP servers in VS Code](https://code.visualstudio.com/docs/agent-customization/mcp-servers).

## Make your server available to Copilot

Use a managed connection for a supported service, or distribute your own server configuration or integration:

| Delivery method | When to use it |
|-----------------|----------------|
| **Copilot connector** `feature(copilot-connectors)` | Use a [GitHub-managed MCP connection](https://code.visualstudio.com/docs/agent-customization/copilot-connectors) for a supported service. GitHub handles configuration and authentication, with no local server setup. |
| **Native configuration** | Provide a launch command or HTTP endpoint that compatible Copilot clients can use without an editor extension. |
| **Agent plugin** | [Bundle the server with skills and other customizations](https://code.visualstudio.com/docs/agents/reference/agent-plugin-reference#_mcp-servers-in-plugins) for a reusable workflow. Servers load through the plugin, not as copies in an editor profile. |
| **Connected-editor integration** | Offer an [installation URL](#create-an-mcp-installation-or-lookup-url) or [register the server from an extension](#register-an-mcp-server-in-your-extension). Eligible editor-provided definitions can be forwarded to the runtime. |

Connectors reuse the managed connection across supported Copilot clients signed in with the same account. For self-managed servers, prefer native configuration or an agent plugin for cross-client reuse. Each execution host needs the required dependencies, credentials, and service access. Editor-dependent features don't automatically transfer to another client.

### Native configuration

In VS Code, users add servers through **Chat: Open Customizations** > **MCP Servers** > **Add Server**. **Global** > **Copilot Global** selects the native user configuration. Link your installation instructions to the [connection walkthrough](https://code.visualstudio.com/docs/agent-customization/mcp-servers#_add-a-server-by-url-or-command).

For manual configuration, provide an entry using the portable `mcpServers` format. This example connects to an HTTP server:

```json
{
    "mcpServers": {
        "myService": {
            "type": "http",
            "url": "https://example.com/mcp",
            "tools": ["*"]
        }
    }
}
```

Replace the example URL with your server's MCP endpoint and document any authentication requirements. Don't include credentials in shared configuration.

The harness reads native configuration directly on the host where it runs:

* **Workspace:** `.mcp.json` at the workspace root.
* **User:** `$COPILOT_HOME/mcp-config.json`, or `~/.copilot/mcp-config.json` when `COPILOT_HOME` is unset.

For stdio commands, supported fields, secrets, and remote hosts, see the [MCP configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration). Don't use the deprecated Local `servers` format for new native configurations.

Before distributing an integration, [verify an actual tool call](https://code.visualstudio.com/docs/agent-customization/mcp-servers#_verify-the-first-tool-call) in the intended Copilot experience. Adding configuration alone doesn't confirm that the session can use its tools. For failures, see [MCP troubleshooting](https://code.visualstudio.com/docs/agents/run/manage-mcp-servers#_troubleshoot-mcp-servers).

## MCP support in Copilot

Start with tools, then add capabilities that your integration needs. Support depends on both the Copilot harness that runs the session and the client that presents it. Some capabilities require a connected client, such as the editor that renders MCP Apps or handles authentication.

| Capability | Support and limitations in Copilot |
|------------|------------------------------------|
| [Tools](#tools) | Invokes server tools under the session's tool availability and approval policies. |
| [Sampling](#sampling) | Deprecated in MCP. Supported on compatible connections during an active turn, with per-server approval. |
| [Elicitation](#elicitation) | Presents form and URL requests through host-rendered input during an active turn. |
| [MCP Apps](#mcp-apps) | Displays interactive tool UI in a connected client that renders MCP Apps. This integration is Experimental. |
| [Authorization](#authorization) | Supports MCP OAuth with authentication handled by the connected client. |
| [Resources](#resources) | Reads resources for MCP Apps. Native servers don't automatically appear in the editor's resource browser. |
| [Roots](#workspace-roots) | Deprecated in MCP. Existing integrations must check the runtime's negotiated capability and returned roots. |
| [Prompts](#prompts) | The editor's `/mcp.<server>.<prompt>` completion flow isn't exposed in Copilot sessions. Use skills to distribute reusable workflows. |

This table describes available integrations, not full MCP specification conformance. Check the capabilities negotiated with the target client and match your implementation to the [SDK's protocol-version guidance](https://ts.sdk.modelcontextprotocol.io/v2/protocol-versions). Sampling and roots are [deprecated in MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/deprecated), so prefer their alternatives for new integrations.

For `stdio`, Streamable HTTP, and legacy SSE transport configuration, see the [MCP configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration#_configuration-file).

### Tools

For native servers, tool availability depends on the server's `tools` filter and the controls for the selected harness. See [native MCP configuration](https://code.visualstudio.com/docs/agents/reference/mcp-configuration#_portable-configuration) and [tool management](https://code.visualstudio.com/docs/agents/run/tools#_manage-available-tools).

Tool approval depends on session permissions, organization policy, and existing approvals. Don't assume every call prompts the user or that `readOnlyHint` bypasses approval. [Tool annotations](https://modelcontextprotocol.io/docs/concepts/tools#tool-annotations) describe behavior, not permission grants.

If your server uses [dynamic tool discovery](https://modelcontextprotocol.io/docs/concepts/tools#tool-discovery-and-updates), verify tool-list changes in each target Copilot client. Clients can refresh their tool catalogs differently, and discovered tools still need to pass the session's availability filters.

### Resources

In Copilot sessions, [MCP Apps](#mcp-apps) can read resources, but native servers don't automatically appear in the editor's resource browser. Return content in a tool result when the agent needs it to complete a task, rather than relying on resource discovery. For editor-managed browsing, see the [Local compatibility appendix](#local-harness-compatibility-deprecated).

### Prompts

To distribute reusable workflows for Copilot, bundle [skills in an agent plugin](https://code.visualstudio.com/docs/agent-customization/agent-plugins). Skills are separate from the MCP prompts protocol.

The editor's `/mcp.<server>.<prompt>` picker and argument dialogs aren't exposed in Copilot sessions. For existing integrations that still need this workflow, expand the Local compatibility appendix and see [Local prompt commands](#local-harness-prompt-commands).

### Authorization

Copilot sessions support MCP servers that require OAuth authentication. For directly configured servers in VS Code, the runtime requests authentication through the editor, which stores the resulting credentials. Standalone Copilot clients can use their own OAuth client IDs and credential stores.

Choose an authentication method that works with your configuration source. An editor input variable or an extension's `SecretStorage` value isn't automatically forwarded to a native server. See [authentication and secrets](https://code.visualstudio.com/docs/agents/reference/mcp-configuration#_authentication-and-secrets).

#### Connected-editor OAuth integration

When the editor handles OAuth for a Copilot session, it provides built-in authentication support for GitHub and Microsoft Entra. For other OAuth providers, the editor uses an explicitly configured client ID first, then a saved client registration if available. If neither is available and the authorization server advertises `client_id_metadata_document_supported: true` in its metadata, the editor uses a [Client ID Metadata Document (CIMD)](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration#client-id-metadata-documents).

The authorization server fetches the JSON metadata from the same URL the editor sends as its `client_id`, [`https://vscode.dev/oauth/client-metadata.json`](https://vscode.dev/oauth/client-metadata.json). This URL is intended to stay stable. The document lists `http://127.0.0.1:33418/` and `https://vscode.dev/redirect` as redirect URIs.

For a server integration:

1. Implement the [MCP authorization specification](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization).
1. If your authorization server doesn't support CIMD, use [Dynamic Client Registration (DCR)](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration#dynamic-client-registration) or provide instructions for configuring a pre-registered client ID and, when required, a client secret.
1. For a pre-registered client, use the authorization code flow and include the redirect URIs from the metadata document in the client's allowed redirect URIs.
1. Test sign-in from each Copilot client you support. For setup and credential handling, follow [authentication and secrets](https://code.visualstudio.com/docs/agents/reference/mcp-configuration#_authentication-and-secrets).

### Sampling

Copilot handles [sampling](https://ts.sdk.modelcontextprotocol.io/v2/servers/sampling) during an active turn with per-server approval. Autopilot requires prior approval. Handle rejected or canceled requests without blocking the server.

The runtime executes the model request. Treat `modelPreferences` as hints, not a guarantee of a particular model or access to every model configured in the editor. The Local harness's model-access controls don't configure this runtime path.

### Elicitation

Copilot supports form and URL [elicitation](https://ts.sdk.modelcontextprotocol.io/v2/servers/elicitation) during an active turn. Requests are canceled in Autopilot and declined when there is no active turn. Handle both outcomes without continuing the action that needs input.

The connected host renders the input UI. For your own HTML interface, use [MCP Apps](#mcp-apps). Keep sensitive input, such as credentials, in a browser-based flow rather than a form.

If you're replacing a chat participant that collects user input, see the [participant migration guidance](https://code.visualstudio.com/docs/agent-customization/migrate-customizations#_if-you-maintain-a-participant) for choosing between elicitation and MCP Apps.

### Workspace roots

For existing integrations using [roots](https://modelcontextprotocol.io/specification/2025-11-25/client/roots), check the runtime's negotiated capability and returned roots. The editor's workspace folders don't establish which roots a native Copilot connection receives. Don't treat those roots, the server's working directory, and the harness's working directory as interchangeable.

### MCP Apps

Use MCP Apps (Experimental) when a tool needs an interactive visualization or custom form. VS Code renders the UI for Copilot sessions. A connected client with MCP Apps support is required.

Include a useful text result for clients that don't render Apps. For ordinary questions, use [elicitation](#elicitation) instead.

For implementation, use the MCP Apps SDK's [server helpers](https://apps.extensions.modelcontextprotocol.io/api/modules/server-helpers.html) and [plain JavaScript example](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/basic-server-vanillajs).

#### VS Code behavior and limitations

The following describes the editor renderer, including when it displays an App from a Copilot session. Other MCP clients can provide different UI capabilities.

| Feature | VS Code Support |
| ------- | --------------- |
| Display modes | `inline` only (not `fullscreen` or `pip`) |
| Send message | Fills chat input box; does not auto-send |
| Context updates | Appear as attachments |
| Clipboard write | Supported |
| Camera, microphone, geolocation | Not supported |

#### Security

MCP Apps run in sandboxed iframes with Content Security Policy (CSP) enforcement. Declare only the domains the UI resource needs: `connectDomains` for network requests, `resourceDomains` for assets, and `frameDomains` for embedded frames.

## Create an MCP installation or lookup URL

VS Code provides URL handlers for installing an MCP server directly from configuration or looking it up in an active MCP registry or gallery.

### Install an MCP server from configuration

Use `vscode:mcp/install?{json-configuration}` (Insiders: `vscode-insiders:mcp/install?{json-configuration}`) to prompt the user to add an MCP server configured with JSON:

Provide the JSON server configuration in the form `{\"name\":\"server-name\",\"command\":...}` and then perform a JSON-stringify and URL encode on it. For example, use the following logic to create the installation URL:

```typescript
// For Insiders, use `vscode-insiders` instead of `vscode`
const link = `vscode:mcp/install?${encodeURIComponent(JSON.stringify(obj))}`;
```

This link opens the MCP server details editor in VS Code so the user can review the configuration before choosing to install.

### Open an MCP server from a registry or gallery

If your MCP server is listed in an active MCP registry or gallery, you can provide deep links that resolve the server against the gallery and open its details view in VS Code:

* **Lookup by name:**

  ```text
  vscode:mcp/by-name/<registry-server-name>
  ```

  Resolves the exact registry name against the active MCP gallery and opens the server details page for user review. For example, GitHub's server uses the registry name `io.github.github/github-mcp-server`:

  ```text
  vscode:mcp/by-name/io.github.github/github-mcp-server
  ```

* **Lookup by gallery metadata URL:**

  ```text
  vscode:mcp/<https-server-url-without-scheme>
  ```

  Opens a server using its HTTPS metadata URL in the active MCP gallery (omitting the `https://` prefix). The URL must be within the configured gallery's origin and path; it is not the server's MCP connection endpoint or an arbitrary project website. For example, for a gallery hosted at `https://example.com/mcp`, a server metadata resource might be:

  ```text
  vscode:mcp/example.com/mcp/server
  ```

Both lookup routes open the server details page in VS Code so the user can review tools and permissions before choosing to install; they do not silently install the server or execute tools.

### Shareable web badges and redirect wrapper

To embed installation or lookup links on websites or documentation badges, use the HTTPS redirect wrapper:

```text
https://vscode.dev/redirect?url=<url-encoded-vscode-URL>
```

For example, to link to the GitHub server by its exact registry name:

```text
https://vscode.dev/redirect?url=vscode%3Amcp%2Fby-name%2Fio.github.github%2Fgithub-mcp-server
```

> [!NOTE]
> For VS Code Insiders, use the `vscode-insiders:` scheme prefix (for example, `vscode-insiders:mcp/by-name/<registry-server-name>`). For more information about URL schemes across extensions, plugins, and workspaces, see [URL handling](https://code.visualstudio.com/docs/configure/command-line#_opening-vs-code-with-urls).

## Register an MCP server in your extension

Use this API when your server needs integration with an installed VS Code extension. Registration requires a connected editor and its extension host. Eligible extension-provided definitions can be forwarded to Copilot sessions. The extension isn't available in a standalone runtime.

For an integration that must work independently of the editor, prefer native configuration or an agent plugin. For forwarding limitations, see [editor forwarding to Copilot](https://code.visualstudio.com/docs/agents/reference/mcp-configuration#_editor-forwarding-to-copilot).

To register an MCP server in your extension, you need to perform the following steps:

1. Define the MCP server definition provider in the `package.json` file of your extension.
1. Implement the MCP server definition provider in your extension code by using the `vscode.lm.registerMcpServerDefinitionProvider` API.

You can get started with a basic [example of how to register an MCP server in a VS Code extension](https://github.com/microsoft/vscode-extension-samples/blob/main/mcp-extension-sample).

### 1. Static configuration in `package.json`

Extensions that want to register MCP servers must contribute the `contributes.mcpServerDefinitionProviders` extension point in the `package.json` with the `id` of the provider. This `id` should match the one used in the implementation.

```json
{
    ...
    "contributes": {
        "mcpServerDefinitionProviders": [
            {
                "id": "exampleProvider",
                "label": "Example MCP Server Provider"
            }
        ]
    }
    ...
}
```

### 2. Implement the provider

To register an MCP server in your extension, use the `vscode.lm.registerMcpServerDefinitionProvider` API to provide the [MCP configuration](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) for the server. The API takes a `providerId` string and a `McpServerDefinitionProvider` object.

The `McpServerDefinitionProvider` object has three properties:

* `onDidChangeMcpServerDefinitions`: An event that signals a change to the server definitions.
* `provideMcpServerDefinitions`: A function that returns server definitions (`vscode.McpServerDefinition[]`). Keep discovery noninteractive.
* `resolveMcpServerDefinition`: An optional function for an editor-managed launch. Don't use it as the setup path for a native Copilot server. See [interactive resolution for Local](#interactive-extension-provider-resolution).

Don't rely on an interactive resolver running during background forwarding to Copilot. Provide a complete, safely usable definition, or perform setup through an explicit user action before publishing the updated definition. Input and command variables aren't a workaround: forwarding rejects configurations that require them before resolving variables.

An `McpServerDefinition` object can be one of the following types:

- `vscode.McpStdioServerDefinition`: represents an MCP server available by running a local process and operating on its stdin and stdout streams.
- `vscode.McpHttpServerDefinition`: represents an MCP server available using the Streamable HTTP transport.

## Local harness compatibility (deprecated)

`feature(local-harness)`

Use this appendix only to maintain an existing Local harness integration. For new integrations, use the [Copilot delivery methods](#make-your-server-available-to-copilot).

**Maintain an editor-managed Local integration**

The Local harness uses the editor's MCP client directly. The workflows below describe that editor-managed connection, not a native Copilot connection. Some editor UI can also be available outside Local harness sessions; its availability doesn't imply that native servers use the same connection or discovery path.

Shared integrations that serve Copilot, including [OAuth](#authorization), [MCP Apps](#mcp-apps), and [extension registration](#register-an-mcp-server-in-your-extension), remain in the main guidance.

### Local harness configuration

Users can retain `.vscode/mcp.json` and user-profile `mcp.json`. These are deprecated destinations in the guided flow, not native Copilot configuration files. Eligible definitions can be forwarded by the connected editor, but editor-specific behavior doesn't automatically carry over. See [editor forwarding and its restrictions](https://code.visualstudio.com/docs/agents/reference/mcp-configuration#_editor-forwarding-to-copilot).

### Local harness tool controls

The following screenshots show the Local harness's `feature(local-harness)` editor-managed tools picker and confirmation UI. They aren't the native Copilot tool controls for other harnesses.

In Local harness `feature(local-harness)` sessions, `readOnlyHint` affects default pre-execution confirmation, and `openWorldHint` affects confirmation of tool results. The editor's MCP client also supports dynamic tool discovery. Don't infer identical approval or refresh behavior in another harness.

### Editor resource browsing

These browsing, attachment, and template workflows use servers discovered by the editor's MCP client in Local harness `feature(local-harness)` sessions. They are separate from native resource reads for MCP Apps.

For an editor-discovered server, the resource name appears in the MCP Resources picker. Users can open resources with **MCP: Browse Resources**. In sessions that support MCP resource attachments, users can also select **Add Context** > **MCP Resources**. Resources can contain text or binary content.

The editor client supports resource updates so users can see changes to a resource's contents in the editor.

#### Resource templates

The editor client also supports [resource templates](https://modelcontextprotocol.io/docs/concepts/resources#resource-templates), which collect input parameters when referencing a resource. For example, a database resource can ask for the table name.

When accessing a resource with a template, users are prompted for the required parameters in a Quick Pick. You can provide completions to suggest values for the parameter.

### Editor-managed workspace roots

The editor's MCP client provides workspace root folders to servers it connects to and notifies them when the roots change. This describes the editor-managed connection used by Local. It doesn't establish which roots a separate native Copilot connection receives.

### Icons

The editor's MCP client supports `icons` provided on servers, resources, and tools. Don't rely on the same presentation in every harness or client. MCP icons have a `src` property that identifies the image:

* MCP servers using the HTTP or SSE transports can serve images from the same authority the MCP server is hosted on. For example, a server configured at `https://example.com/mcp` can serve images from `example.com`.
* MCP servers using the stdio transport can serve images from the file system using `file:///` URIs.
* Any MCP server can embed images as data URIs beginning with `data:`.

### Interactive extension-provider resolution

For an editor-managed launch used by the Local harness `feature(local-harness)`, an extension can use `resolveMcpServerDefinition` to request missing information, such as an API key, before starting its server:

1. Return the server definitions from `provideMcpServerDefinitions` without prompting the user.
1. In `resolveMcpServerDefinition`, complete any required authentication or input collection and update the definition before returning it.
1. If resolution is canceled or credentials are unavailable, return `undefined` or throw an appropriate error rather than starting an incomplete definition.

Don't write secrets to a workspace configuration or log them. This interactive launch flow isn't a native Copilot setup mechanism. For Copilot forwarding, [publish a complete definition](#register-an-mcp-server-in-your-extension) after an explicit setup action instead.

### Local harness prompt commands

Prompts are reusable templates that can introduce your server's tools or describe a workflow. In Local harness `feature(local-harness)` sessions, users invoke `/mcp.<server>.<prompt>` and supply any arguments in the editor.

Define [completions](https://modelcontextprotocol.io/specification/2025-06-18/server/utilities/completion) to suggest values in the editor's prompt argument dialog:

```typescript
server.prompt(
    "teamGreeting", "Generate a greeting for team members",
    {
        name: completable(z.string(), (value) => {
            return ["Alice", "Bob", "Charlie"].filter(n => n.startsWith(value));
        })
    },
    async ({ name }) => ({
        messages: [{
            role: "assistant",
            content: { type: "text", text: `Hello ${name}, welcome to the team!` }
        }]
    })
);
```

> [!NOTE]
> Users can enter a terminal command in the prompt dialog and use the command output as input for the prompt.

When you include a resource type in the prompt response, this editor workflow attaches the resource as context to the chat prompt in Local harness `feature(local-harness)` sessions.

### Local harness sampling controls

For editor-managed sampling in the Local harness `feature(local-harness)`, the user authorizes access to models. **MCP: List Servers** > **Configure Model Access** restricts the models available to that server. The editor selects from the allowed models when applying `modelPreferences`.

**MCP: List Servers** > **Show Sampling Requests** opens the editor-managed sampling log. These controls don't configure Copilot runtime sampling in other harnesses.

### MCP development mode in VS Code

For editor-managed server development, add a `dev` key to the VS Code configuration format. These restart and debugger controls apply to the editor-managed process used by Local, not to the native Copilot runtime. Forwarding a definition doesn't transfer this development mode.

The `dev` object has two properties:

* `watch`: A glob pattern, or an array of glob patterns, to watch for file changes that restart the MCP server.
* `debug`: Enables you to set up a debugger with the MCP server. Currently, VS Code supports debugging Node.js and Python MCP servers.

    **Node.js MCP server**

    To debug a Node.js MCP server, set the `debug.type` property to `node`.

    ```json
    {
        "servers": {
            "my-mcp-server": {
                "type": "stdio",
                "command": "node",
                "cwd": "${workspaceFolder}",
                "args": [ "./build/index.js" ],
                "dev": {
                    "watch": "src/**/*.ts",
                    "debug": { "type": "node" }
                }
            }
        }
    }
    ```

    **Python MCP server**

    To debug a Python MCP server, set the `debug.type` property to `debugpy`, and optionally set the `debug.debugpyPath` property to the path of the `debugpy` module if it is not installed in the default Python environment.

    ```json
    {
        "servers": {
            "my-python-mcp-server": {
                "type": "stdio",
                "command": "python",
                "cwd": "${workspaceFolder}",
                "args": [ "./server.py" ],
                "dev": {
                    "watch": "**/*.py",
                    "debug": {
                        "type": "debugpy",
                        "debugpyPath": "/path/to/debugpy"
                    }
                }
            }
        }
    }
    ```

### Local server output

The following screenshots show errors and output for an editor-managed Local harness `feature(local-harness)` connection:

Select the error notification and **Show Output**, or run **MCP: List Servers**, select the editor-managed server, and choose **Show Output**. Its log doesn't describe a separate native connection to the same server.

## Related content

* [Author an agent plugin](https://code.visualstudio.com/docs/agents/reference/agent-plugin-reference).
* [MCP configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration).
* [Model Context Protocol documentation](https://modelcontextprotocol.io/).

# Language Model API

The Language Model API enables you to use the Language Model (`vscode.lm`) and integrate AI-powered features and natural language processing in your Visual Studio Code extension.

Use the Language Model API to add model-powered behavior to a [language](language-extensions.md#language-extensions-overview) or [debugger](extension-guides.md#debugger-extension) extension, or to an extension [command](extension-guides.md#commands) or [task](extension-guides.md#task-provider). For example, a language extension might suggest names during a rename operation. To extend Copilot chat workflows, start with [agent plugins or tools](#extend-the-chat-experience) instead of implementing a chat participant.

The process for using the Language Model API consists of the following steps:

1. Build the language model prompt
1. Send the language model request
1. Interpret the response

The following sections provide more details on how to implement these steps in your extension.

To get started, follow the [editor annotations tutorial](#tutorial-generate-ai-powered-code-annotations-by-using-the-language-model-api).

## Build the language model prompt

To interact with a language model, extensions should first craft their prompt, and then send a request to the language model. You can use prompts to provide instructions to the language model on the broad task that you're using the model for. Prompts can also define the context in which user messages are interpreted.

The Language Model API supports two types of messages when building the language model prompt:

- **User** - used for providing instructions and the user's request
- **Assistant** - used for adding the history of previous language model responses as context to the prompt

> **Note**: Currently, the Language Model API doesn't support the use of system messages.

You can use two approaches for building the language model prompt:

- `LanguageModelChatMessage` - create the prompt by providing one or more messages as strings. You might use this approach if you're just getting started with the Language Model API.
- [`@vscode/prompt-tsx`](https://www.npmjs.com/package/@vscode/prompt-tsx) - declare the prompt by using the TSX syntax.

You can use the `prompt-tsx` library if you want more control over how the language model prompt is composed. For example, the library can help with dynamically adapting the length of the prompt to each language model's context window size. Learn more about [`@vscode/prompt-tsx`](https://www.npmjs.com/package/@vscode/prompt-tsx) or explore the [chat extension sample](https://github.com/microsoft/vscode-extension-samples/tree/main/chat-sample) to get started.

To learn more about the concepts of prompt engineering, we suggest reading OpenAI's excellent [Prompt engineering guidelines](https://platform.openai.com/docs/guides/prompt-engineering).

>**Tip:** take advantage of the rich VS Code extension API to get the most relevant context and include it in your prompt. For example, to include the contents of the active file in the editor.

### Use the `LanguageModelChatMessage` class

The Language Model API provides the `LanguageModelChatMessage` class to represent and create chat messages. You can use the `LanguageModelChatMessage.User` or `LanguageModelChatMessage.Assistant` methods to create user or assistant messages respectively.

In the following example, the first message provides context for the prompt:

- The persona used by the model in its replies (in this case, a cat)
- The rules the model should follow when generating responses (in this case, explaining computer science concepts in a funny manner by using cat metaphors)

The second message then provides the specific request or instruction coming from the user. It determines the specific task to be accomplished, given the context provided by the first message.

```typescript
const craftedPrompt = [
    vscode.LanguageModelChatMessage.User('You are a cat! Think carefully and step by step like a cat would. Your job is to explain computer science concepts in the funny manner of a cat, using cat metaphors. Always start your response by stating what concept you are explaining. Always include code samples.'),
    vscode.LanguageModelChatMessage.User('I want to understand recursion')
];
```

## Send the language model request

Once you've built the prompt, select the language model by using the `vscode.lm.selectChatModels` method. This method returns an array of language models that match the specified criteria. Then, send the request to the language model by using the `sendRequest` (`LanguageModelChat`) method.

To select the language model, you can specify the following properties: `vendor`, `id`, `family`, or `version`. Use these properties to either broadly match all models of a given vendor or family, or select one specific model by its ID. Learn more about these properties in the API reference (`LanguageModelChat`).

> **Note**: Currently, `gpt-4o`, `gpt-4o-mini`, `o1`, `o1-mini`, `claude-3.5-sonnet` are supported for the language model family. If you are unsure what model to use, we recommend `gpt-4o` for its performance and quality. For interactions directly in the editor, we recommend `gpt-4o-mini` for its performance.

If there are no models that match the specified criteria, the `selectChatModels` method returns an empty array. Your extension must appropriately handle this case.

The following example shows how to select all `Copilot` models, regardless of the family or version:

```typescript
const models = await vscode.lm.selectChatModels({
  vendor: 'copilot'
});

// No models available
if (models.length === 0) {
  // TODO: handle the case when no models are available
}
```

> **Important**: Copilot's language models require consent from the user before an extension can use them. Consent is implemented as an authentication dialog. Because of that, `selectChatModels` should be called as part of a user-initiated action, such as a command.

After you select a model, you can send a request to the language model by invoking the `sendRequest` (`LanguageModelChat`) method on the model instance. You pass the [prompt](#build-the-language-model-prompt) you crafted earlier, along with any additional options, and a cancellation token.

When you make a request to the Language Model API, the request might fail. For example, because the model doesn't exist, or the user didn't give consent to use the Language Model API, or because quota limits are exceeded. Use `LanguageModelError` to distinguish between different types of errors.

The following code snippet shows how to make a language model request:

```typescript
try {
    const [model] = await vscode.lm.selectChatModels({ vendor: 'copilot', family: 'gpt-4o' });
    const request = model.sendRequest(craftedPrompt, {}, token);
} catch (err) {
    // Making the chat request might fail because
    // - model does not exist
    // - user consent not given
    // - quota limits were exceeded
    if (err instanceof vscode.LanguageModelError) {
        console.log(err.message, err.code, err.cause);
        if (err.cause instanceof Error && err.cause.message.includes('off_topic')) {
            stream.markdown(vscode.l10n.t('I\'m sorry, I can only explain computer science concepts.'));
        }
    } else {
        // add other error handling logic
        throw err;
    }
}
```

## Interpret the response

After you've sent the request, you have to process the response from the language model API. Depending on your usage scenario, you can pass the response directly on to the user, or you can interpret the response and perform extra logic.

The response (`LanguageModelChatResponse`) from the Language Model API is streaming-based, which enables you to provide a smooth user experience. For example, by reporting results and progress continuously when you use the API in combination with the [Chat API](https://code.visualstudio.com/api/extension-guides/ai/chat).

Errors might occur while processing the streaming response, such as network connection issues. Make sure to add appropriate error handling in your code to handle these errors.

The following code snippet shows how an extension can register a command, which uses the language model to change all variable names in the active editor with funny cat names. Notice that the extension streams the code back to the editor for a smooth user experience.

```typescript
 vscode.commands.registerTextEditorCommand('cat.namesInEditor', async (textEditor: vscode.TextEditor) => {
    // Replace all variables in active editor with cat names and words

    const [model] = await vscode.lm.selectChatModels({ vendor: 'copilot', family: 'gpt-4o' });
    let chatResponse: vscode.LanguageModelChatResponse | undefined;

    const text = textEditor.document.getText();

    const messages = [
        vscode.LanguageModelChatMessage.User(`You are a cat! Think carefully and step by step like a cat would.
        Your job is to replace all variable names in the following code with funny cat variable names. Be creative. IMPORTANT respond just with code. Do not use markdown!`),
        vscode.LanguageModelChatMessage.User(text)
    ];

    try {
        chatResponse = await model.sendRequest(messages, {}, new vscode.CancellationTokenSource().token);
    } catch (err) {
        if (err instanceof vscode.LanguageModelError) {
            console.log(err.message, err.code, err.cause)
        } else {
            throw err;
        }
        return;
    }

    // Clear the editor content before inserting new content
    await textEditor.edit(edit => {
        const start = new vscode.Position(0, 0);
        const end = new vscode.Position(textEditor.document.lineCount - 1, textEditor.document.lineAt(textEditor.document.lineCount - 1).text.length);
        edit.delete(new vscode.Range(start, end));
    });

    try {
        // Stream the code into the editor as it is coming in from the Language Model
        for await (const fragment of chatResponse.text) {
            await textEditor.edit(edit => {
                const lastLine = textEditor.document.lineAt(textEditor.document.lineCount - 1);
                const position = new vscode.Position(lastLine.lineNumber, lastLine.text.length);
                edit.insert(position, fragment);
            });
        }
    } catch (err) {
        // async response stream may fail, e.g network interruption or server side error
        await textEditor.edit(edit => {
            const lastLine = textEditor.document.lineAt(textEditor.document.lineCount - 1);
            const position = new vscode.Position(lastLine.lineNumber, lastLine.text.length);
            edit.insert(position, (<Error>err).message);
        });
    }
});
```

## Considerations

### Model availability

We don't expect specific models to stay supported forever. When you reference a language model in your extension, make sure to take a "defensive" approach when sending requests to that language model. This means that you should gracefully handle cases where you don't have access to a particular model.

### Choosing the appropriate model

Extension authors can choose which model is the most appropriate for their extension. We recommend using `gpt-4o` for its performance and quality. To get a full list of available models, you can use this code snippet:

```typescript
const allModels = await vscode.lm.selectChatModels(MODEL_SELECTOR);
```

> [!NOTE]
> The recommended GPT-4o model has a limit of `64K` tokens. The returned model object from the `selectChatModels` call has a `maxInputTokens` attribute that shows the token limit. These limits will be expanded as we learn more about how extensions are using the language models.

### Rate limiting

Extensions should responsibly use the language model and be aware of rate limiting. VS Code is transparent to the user regarding how extensions are using language models and how many requests each extension is sending and how that influences their respective quotas.

Extensions should not use the Language Model API for integration tests due to rate-limitations. Internally, VS Code uses a dedicated non-production language model for simulation testing, and we are currently thinking how to provide a scalable language model testing solution for extensions.

## Testing your extension

The responses that the Language Model API provides are nondeterministic, which means that you might get a different response for an identical request. This behavior can be challenging for testing your extension.

The part of the extension for building prompts and interpreting language model responses is deterministic, and can thus be unit tested without using an actual language model. However, interacting and getting responses from the language model itself, is nondeterministic and can’t be easily tested. Consider designing your extension code in a modular way to enable you to unit test the specific parts that can be tested.

## Publishing your extension

Once you have created your AI extension, you can publish your extension to the Visual Studio Marketplace:

- Before publishing to the VS Marketplace we recommend that you read the [Microsoft AI tools and practices guidelines](https://www.microsoft.com/en-us/ai/tools-practices). These guidelines provide best practices for the responsible development and use of AI technologies.
- By publishing to the VS Marketplace, your extension is adhering to the [GitHub Copilot extensibility acceptable development and use policy](https://docs.github.com/en/early-access/copilot/github-copilot-extensibility-platform-partnership-plugin-acceptable-development-and-use-policy).
- If your extension already contributes functionality other than using the Language Model API, we recommend that you do not introduce an extension dependency on GitHub Copilot in the [extension manifest](references.md#extension-manifest). This ensures that extension users that do not use GitHub Copilot can use the non language model functionality without having to install GitHub Copilot. Make sure to have appropriate error handling when accessing language models for this case.
- Upload to the Marketplace as described in [Publishing Extension](https://code.visualstudio.com/api/working-with-extensions/publishing-extension).

## Related content

- Language Models API Reference (`vscode.lm`)
- [Learn more about @vscode/prompt-tsx](https://www.npmjs.com/package/@vscode/prompt-tsx)
- [Build a VS Code chat extension](https://code.visualstudio.com/api/extension-guides/ai/chat)

# Tutorial: Generate AI-powered code annotations by using the Language Model API

In this tutorial, You'll learn how to create a VS Code extension to build an AI-powered Code Tutor. You use the Language Model (LM) API to generate suggestions to improve your code and take advantage of the VS Code extension APIs to integrate it seamlessly in the editor as inline annotations that the user can hover over for more information. After you complete this tutorial, you will know how to implement custom AI features in VS Code.

## Prerequisites

You'll need the following tools and accounts to complete this tutorial:

- [Visual Studio Code](https://code.visualstudio.com/download)
- [GitHub Copilot](https://marketplace.visualstudio.com/items?itemName=GitHub.copilot-chat)
- [Node.js](https://nodejs.org/en/download/)

## Scaffold out the extension

First, use Yeoman and VS Code Extension Generator to scaffold a TypeScript or JavaScript project ready for development.

```bash
npx --package yo --package generator-code -- yo code
```

Select the following options to complete the new extension wizard...

```bash
# ? What type of extension do you want to create? New Extension (TypeScript)
# ? What's the name of your extension? Code Tutor

### Press <Enter> to choose default for all options below ###

# ? What's the identifier of your extension? code-tutor
# ? What's the description of your extension? LEAVE BLANK
# ? Initialize a git repository? Yes
# ? Bundle the source code with webpack? No
# ? Which package manager to use? npm

# ? Do you want to open the new folder with Visual Studio Code? Open with `code`
```

## Modify the package.json file to include the correct commands

The scaffolded project includes a single "helloWorld" command in the `package.json` file. This command is what shows up in the Command Palette when your extension is installed.

```json
"contributes": {
  "commands": [
      {
      "command": "code-tutor.helloWorld",
      "title": "Hello World"
      }
  ]
}
```

Since we're building a Code Tutor extension that will be adding annotations to lines, we'll need a command to allow the user to toggle these annotations on and off. Update the `command` and `title` properties:

```json
"contributes": {
  "commands": [
      {
      "command": "code-tutor.annotate",
      "title": "Toggle Tutor Annotations"
      }
  ]
}
```

While the `package.json` defines the commands and UI elements for an extension, the `src/extension.ts` file is where you put the code that should be executed for those commands.

Open the `src/extension.ts` file and change the `registerCommand` method so that it matches the `command` property in the `package.json` file.

```ts
const disposable = vscode.commands.registerCommand('code-tutor.annotate', () => {
```

Run the extension by pressing `F5`. This will open a new VS Code instance with the extension installed. Open the Command Palette by pressing `workbench.action.showCommands`, and search for "tutor". You should see the "Tutor Annotations" command.

If you select the "Tutor Annotations" command, you'll see a "Hello World" notification message.

## Implement the "annotate" command

To get our Code Tutor annotations working, we need to send it some code and ask it to provide annotations. We'll do this in three steps:

1. Get the code with line numbers from the current tab the user has open.
2. Send that code to the Language Model API along with a custom prompt that instructs the model on how to provide annotations.
3. Parse the annotations and display them in the editor.

### Step 1: Get the code with line numbers

To get the code from the current tab, we need a reference to the tab that the user has open. We can get that by modifying the `registerCommand` method to be a `registerTextEditorCommand`. The difference between these two commands is that the latter gives us a reference to the tab that the user has open, called the `TextEditor`.

```ts
const disposable = vscode.commands.registerTextEditorCommand('code-tutor.annotate', async (textEditor: vscode.TextEditor) => {
```

Now we can use the `textEditor` reference to get all of the code in the "viewable editor space". This is the code that can be seen on the screen - it does not include code that is either above or below what is in the viewable editor space.

Add the following method directly above the `export function deactivate() { }` line at the bottom of the `extension.ts` file.

```ts
function getVisibleCodeWithLineNumbers(textEditor: vscode.TextEditor) {
  // get the position of the first and last visible lines
  let currentLine = textEditor.visibleRanges[0].start.line;
  const endLine = textEditor.visibleRanges[0].end.line;

  let code = '';

  // get the text from the line at the current position.
  // The line number is 0-based, so we add 1 to it to make it 1-based.
  while (currentLine < endLine) {
    code += `${currentLine + 1}: ${textEditor.document.lineAt(currentLine).text} \n`;
    // move to the next line position
    currentLine++;
  }
  return code;
}
```

This code uses the `visibleRanges` property of the TextEditor to get the position of the lines that are currently visible in the editor. It then starts with the first line position and moves to the last line position, adding each line of code to a string along with the line number. Finally, it returns the string that contains all the viewable code with line numbers.

Now we can call this method from the `code-tutor.annotate` command. Modify the implementation of the command so that it looks like this:

```ts
const disposable = vscode.commands.registerTextEditorCommand('code-tutor.annotate', async (textEditor: vscode.TextEditor) => {

  // Get the code with line numbers from the current editor
  const codeWithLineNumbers = getVisibleCodeWithLineNumbers(textEditor);

});
```

### Step 2: Send code and prompt to language model API

The next step is to call the GitHub Copilot language model and send it the user's code along with instructions to create the annotations.

To do this, we first need to specify which chat model we want to use. We select 4o here because it is a fast and capable model for the kind of interaction we are building.

```ts
const disposable = vscode.commands.registerTextEditorCommand('code-tutor.annotate', async (textEditor: vscode.TextEditor) => {

  // Get the code with line numbers from the current editor
  const codeWithLineNumbers = getVisibleCodeWithLineNumbers(textEditor);

  // select the 4o chat model
  let [model] = await vscode.lm.selectChatModels({
    vendor: 'copilot',
    family: 'gpt-4o',
  });
});
```

We need instructions - or a "prompt" - that will tell the model to create the annotations and what format we want the response to be. Add the following code to the top of the file directly under the imports.

```ts
const ANNOTATION_PROMPT = `You are a code tutor who helps students learn how to write better code. Your job is to evaluate a block of code that the user gives you and then annotate any lines that could be improved with a brief suggestion and the reason why you are making that suggestion. Only make suggestions when you feel the severity is enough that it will impact the readability and maintainability of the code. Be friendly with your suggestions and remember that these are students so they need gentle guidance. Format each suggestion as a single JSON object. It is not necessary to wrap your response in triple backticks. Here is an example of what your response should look like:

{ "line": 1, "suggestion": "I think you should use a for loop instead of a while loop. A for loop is more concise and easier to read." }{ "line": 12, "suggestion": "I think you should use a for loop instead of a while loop. A for loop is more concise and easier to read." }
`;
```

This is a special prompt that instructs the language model on how to generate annotations. It also includes examples for how the model should format its response. These examples (also called, "multi-shot") are what enable us to define what the format the response will be so that we can parse it and display it as annotations.

We pass messages to the model in an array. This array can contain as many messages as you like. In our case, it contains the prompt followed by the users code with line numbers.

```ts
const disposable = vscode.commands.registerTextEditorCommand('code-tutor.annotate', async (textEditor: vscode.TextEditor) => {

  // Get the code with line numbers from the current editor
  const codeWithLineNumbers = getVisibleCodeWithLineNumbers(textEditor);

  // select the 4o chat model
  let [model] = await vscode.lm.selectChatModels({
    vendor: 'copilot',
    family: 'gpt-4o',
  });

  // init the chat message
  const messages = [
    vscode.LanguageModelChatMessage.User(ANNOTATION_PROMPT),
    vscode.LanguageModelChatMessage.User(codeWithLineNumbers),
  ];
});
```

To send the messages to the model, we need to first make sure the selected model is available. This handles cases where the extension is not ready or the user is not signed in to GitHub Copilot. Then we send the messages to the model.

```ts
const disposable = vscode.commands.registerTextEditorCommand('code-tutor.annotate', async (textEditor: vscode.TextEditor) => {

  // Get the code with line numbers from the current editor
  const codeWithLineNumbers = getVisibleCodeWithLineNumbers(textEditor);

  // select the 4o chat model
  let [model] = await vscode.lm.selectChatModels({
    vendor: 'copilot',
    family: 'gpt-4o',
  });

  // init the chat message
  const messages = [
    vscode.LanguageModelChatMessage.User(ANNOTATION_PROMPT),
    vscode.LanguageModelChatMessage.User(codeWithLineNumbers),
  ];

  // make sure the model is available
  if (model) {

    // send the messages array to the model and get the response
    let chatResponse = await model.sendRequest(messages, {}, new vscode.CancellationTokenSource().token);

    // handle chat response
    await parseChatResponse(chatResponse, textEditor);
  }
});
```

Chat responses come in as fragments. These fragments usually contain single words, but sometimes they contain just punctuation. In order to display annotations as the response streams in, we want to wait until we have a complete annotation before we display it. Because of the way we have instructed our model to return its response, we know that when we see a closing `}` we have a complete annotation. We can then parse the annotation and display it in the editor.

Add the missing `parseChatResponse` function above the `getVisibleCodeWithLineNumbers` method in the `extension.ts` file.

```ts
async function parseChatResponse(chatResponse: vscode.LanguageModelChatResponse, textEditor: vscode.TextEditor) {
 let accumulatedResponse = "";

 for await (const fragment of chatResponse.text) {
  accumulatedResponse += fragment;

  // if the fragment is a }, we can try to parse the whole line
  if (fragment.includes("}")) {
   try {
    const annotation = JSON.parse(accumulatedResponse);
    applyDecoration(textEditor, annotation.line, annotation.suggestion);
    // reset the accumulator for the next line
    accumulatedResponse = "";
   }
   catch (e) {
    // do nothing
   }
  }
 }
}
```

We need one last method to actually display the annotations. VS Code calls these "decorations". Add the following method above the `parseChatResponse` method in the `extension.ts` file.

```ts
function applyDecoration(editor: vscode.TextEditor, line: number, suggestion: string) {

 const decorationType = vscode.window.createTextEditorDecorationType({
  after: {
   contentText: ` ${suggestion.substring(0, 25) + "..."}`,
   color: "grey",
  },
 });

 // get the end of the line with the specified line number
 const lineLength = editor.document.lineAt(line - 1).text.length;
 const range = new vscode.Range(
  new vscode.Position(line - 1, lineLength),
  new vscode.Position(line - 1, lineLength),
 );

 const decoration = { range: range, hoverMessage: suggestion };

 vscode.window.activeTextEditor?.setDecorations(decorationType, [
  decoration,
 ]);
}
```

This method takes in our parsed annotation from the model and uses it to create a decoration. This is done by first creating a `TextEditorDecorationType` that specifies the appearance of the decoration. In this case, we are just adding a grey annotation and truncating it to 25 characters. We'll show the full message when the user hovers over the message.

We are then setting where the decoration should appear. We need it to be on the line number that was specified in the annotation, and at the end of the line.

Finally, we set the decoration on the active text editor which is what causes the annotation to appear in the editor.

If your extension is still running, restart it by selecting the green arrow from the debug bar. If you closed the debug session, press `F5` to run the extension. Open a code file in the new VS Code window instance that opens. When you select "Toggle Tutor Annotations" from the Command Palette, you should see the code annotations appear in the editor.

## Add a button to the editor title bar

You can enable your command to be invoked from places other than the Command Palette. In our case, we can add a button to the top of the current tab that allows the user to easily toggle the annotations.

To do this, modify the "contributes" portion of the `package.json` as follows:

```json
"contributes": {
  "commands": [
    {
      "command": "code-tutor.annotate",
      "title": "Toggle Tutor Annotations",
      "icon": "$(comment)"
    }
  ],
  "menus": {
    "editor/title": [
      {
        "command": "code-tutor.annotate",
        "group": "navigation"
      }
    ]
  }
}
```

This causes a button to appear in the navigation area (right-side) of the editor title bar. The "icon" comes from the [Product Icon Reference](references.md#product-icon-reference).

Restart your extension with the green arrow or press `F5` if the extension is not already running. You should now see a comment icon that will trigger the "Toggle Tutor Annotations" command.

## Next Steps

In this tutorial, you learned how to create a VS Code extension that integrates AI into the editor with the language model API. You used the VS Code extension API to get the code from the current tab, sent it to the model with a custom prompt, and then parsed and displayed the model result right in the editor using decorators.

To add a conversational teaching workflow, [package a code-tutor plugin with skills, MCP tools, and MCP Apps](https://code.visualstudio.com/docs/agent-customization/migrate-customizations#_example-migrate-a-code-tutor-to-a-plugin). Keep editor-specific functionality, such as annotations and diagnostics, in the extension and expose it through [extension tools](#language-model-tool-api) when the agent needs it.

You can find the complete source code for this tutorial in the [vscode-extensions-sample repository](https://github.com/microsoft/vscode-extension-samples/tree/main/lm-api-tutorial).

## Related content

- [Language Model API extension guide](#language-model-api)
* [Agent plugins](https://code.visualstudio.com/docs/agent-customization/agent-plugins)
* [MCP tools and Apps](#integrate-mcp-servers-with-copilot)

# Language Model Chat Provider API

The Language Model Chat Provider API enables you to contribute your own language models to chat in Visual Studio Code.

> [!NOTE]
> If you are a Copilot Business or Enterprise user, your administrator can disable the **Bring Your Own Language Model Key** policy in the [Copilot policy settings](https://github.com/settings/copilot/features) on GitHub.com for models provided through this API.

## Overview

The `LanguageModelChatProvider` interface follows a one-provider-to-many-models relationship, enabling providers to offer multiple models. Each provider is responsible for:

- Discovering and preparing available language models
- Handling chat requests for its models
- Providing token counting functionality

## Language model information

Each language model must provide metadata through the `LanguageModelChatInformation` interface. The `provideLanguageModelChatInformation` method returns an array of these objects to inform VS Code about the available models.

```typescript
interface LanguageModelChatInformation {
    readonly id: string;                    // Unique identifier for the model - unique within the provider
    readonly name: string;                  // Human-readable name of the language model - shown in the model picker
    readonly family: string;                // Model family name
    readonly version: string;               // Version string
    readonly maxInputTokens: number;        // Maximum number of tokens the model can accept as input
    readonly maxOutputTokens: number;       // Maximum number of tokens the model is capable of producing
    readonly tooltip?: string;              // Optional tooltip text when hovering the model in the UI
    readonly detail?: string;               // Human-readable text that is rendered alongside the model
    readonly capabilities: {
        readonly imageInput?: boolean;      // Supports image inputs
        readonly toolCalling?: boolean | number; // Supports tool calling
    };
}
```

## Register the provider

1. The first step is to register the provider in your `package.json`, in the `contributes.languageModelChatProviders` section. Provide a unique `vendor` ID and a `displayName`.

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

1. Next, in your extension activation function, register your language model provider using the `lm.registerLanguageModelChatProvider` method.

    Provide the provider ID that you used in the `package.json` and an instance of your provider class:

    ```typescript
    import * as vscode from 'vscode';
    import { SampleChatModelProvider } from './provider';

    export function activate(_: vscode.ExtensionContext) {
        vscode.lm.registerLanguageModelChatProvider('my-provider', new SampleChatModelProvider());
    }
    ```

1. Optionally, provide a `contributes.languageModelChatProviders.managementCommand` in your `package.json` to allow users to manage the language model provider.

    The value of the `managementCommand` property must be a command defined in the `contributes.commands` section of your `package.json`. In your extension, register the command (`vscode.commands.registerCommand`) and implement the logic for managing the provider such as configuring API keys or other settings.

    ```json
    {
        "contributes": {
            "languageModelChatProviders": [
                {
                    "vendor": "my-provider",
                    "displayName": "My Provider",
                    "managementCommand": "my-provider.manage"
                }
            ],
            "commands": [
                {
                    "command": "my-provider.manage",
                    "title": "Manage My Provider"
                }
            ]
        }
    }
    ```

## Implement the provider

A language provider must implement the `LanguageModelChatProvider` interface, which has three main methods:

- `provideLanguageModelChatInformation`: returns the list of available models
- `provideLanguageModelChatResponse`: handles chat requests and streams responses
- `provideTokenCount`: implements token counting functionality

### Prepare language model information

The `provideLanguageModelChatInformation` method is called by VS Code to discover the available models and returns a list of `LanguageModelChatInformation` objects.

Use the `options.silent` parameter to control whether to prompt the user for credentials or extra configuration:

```typescript
async provideLanguageModelChatInformation(
    options: { silent: boolean },
    token: CancellationToken
): Promise<LanguageModelChatInformation[]> {
    if (options.silent) {
        return []; // Don't prompt user in silent mode
    } else {
        await this.promptForApiKey(); // Prompt user for credentials
    }

    // Fetch available models from your service
    const models = await this.fetchAvailableModels();

    // Map your models to LanguageModelChatInformation format
    return models.map(model => ({
        id: model.id,
        name: model.displayName,
        family: model.family,
        version: '1.0.0',
        maxInputTokens: model.contextWindow - model.maxOutput,
        maxOutputTokens: model.maxOutput,
        capabilities: {
            imageInput: model.supportsImages,
            toolCalling: model.supportsTools
        }
    }));
}
```

### Handle chat requests

The `provideLanguageModelChatResponse` method handles actual chat requests. The provider receives an array of messages in the `LanguageModelChatRequestMessage` format and you can optionally convert them to the format required by your language model API (see [Message format and conversion](#message-format-and-conversion)).

Use the `progress` parameter to stream response chunks. The response can include text parts, tool calls, and tool results (see [Response parts](#response-parts)).

```typescript
async provideLanguageModelChatResponse(
    model: LanguageModelChatInformation,
    messages: readonly LanguageModelChatRequestMessage[],
    options: ProvideLanguageModelChatResponseOptions,
    progress: Progress<LanguageModelResponsePart>,
    token: CancellationToken
): Promise<void> {

    // TODO: Implement message conversion, processing, and response streaming

    // Optionally, differentiate behavior based on model ID
    if (model.id === "my-model-a") {
        progress.report(new LanguageModelTextPart("This is my A response."));
    } else {
        progress.report(new LanguageModelTextPart("Unknown model."));
    }
}
```

### Provide token count

The `provideTokenCount` method is responsible for estimating the number of tokens in a given text input:

```typescript
async provideTokenCount(
    model: LanguageModelChatInformation,
    text: string | LanguageModelChatRequestMessage,
    token: CancellationToken
): Promise<number> {
    // TODO: Implement token counting for your models

    // Example estimation for strings
    return Math.ceil(text.toString().length / 4);
}
```

## Message format and conversion

Your provider receives messages in the `LanguageModelChatRequestMessage` format, which you'll typically need to convert to your service's API format. The message content can be a mix of text parts, tool calls, and tool results.

```typescript
interface LanguageModelChatRequestMessage {
    readonly role: LanguageModelChatMessageRole;
    readonly content: ReadonlyArray<LanguageModelInputPart | unknown>;
    readonly name: string | undefined;
}
```

Optionally, convert these messages appropriately for your language model API:

```typescript
private convertMessages(messages: readonly LanguageModelChatRequestMessage[]) {
    return messages.map(msg => ({
        role: msg.role === vscode.LanguageModelChatMessageRole.User ? 'user' : 'assistant',
        content: msg.content
            .filter(part => part instanceof vscode.LanguageModelTextPart)
            .map(part => (part as vscode.LanguageModelTextPart).value)
            .join('')
    }));
}
```

## Response parts

Your provider can report different types of response parts through the progress callback via the `LanguageModelResponsePart` type, which can be one of:

- `LanguageModelTextPart` - Text content
- `LanguageModelToolCallPart` - Tool/function calls
- `LanguageModelToolResultPart` - Tool result content

## Getting started

You can get started with a [basic example project](https://github.com/microsoft/vscode-extension-samples/blob/main/chat-model-provider-sample).

## Related content

- [VS Code API Reference](https://code.visualstudio.com/api/references/vscode-api)
- [Language Model API Guide](#language-model-api)
* [AI extensibility options](#ai-extensibility-in-vs-code)

# Craft language model prompts

You can build language model prompts by using string concatenation, but it's hard to compose features and make sure your prompts stay within the context window of language models. To overcome these limitations, you can use the [`@vscode/prompt-tsx`](https://github.com/microsoft/vscode-prompt-tsx) library.

The `@vscode/prompt-tsx` library provides the following features:

- **TSX-based prompt rendering**: Compose prompts using TSX components, making them more readable and maintainable
- **Priority-based pruning**: Automatically prune less important parts of prompts to fit within the model's context window
- **Flexible token management**: Use properties like `flexGrow`, `flexReserve`, and `flexBasis` to cooperatively use token budgets
- **Tool integration**: Integrate with VS Code's language model tools API

For a complete overview of all features and detailed usage instructions, refer to the [full README](https://github.com/microsoft/vscode-prompt-tsx/blob/main/README.md).

This article describes practical examples of prompt design with the library. The complete code for these examples can be found in the [prompt-tsx repository](https://github.com/microsoft/vscode-prompt-tsx/tree/main/examples).

## Manage priorities in the conversation history

Including conversation history in your prompt is important as it enables the user to ask follow-up questions to previous messages. However, you want to make sure its priority is treated appropriately because history can grow large over time. We've found that the pattern which makes the most sense is usually to prioritize, in order:

1. The base prompt instructions
2. The current user query
3. The last couple of turns of chat history
4. Any supporting data
5. As much of the remaining history as you can fit

For this reason, split the history into two parts in the prompt, where recent prompt turns are prioritized over general contextual information.

In this library, each TSX node in the tree has a priority that is conceptually similar to a zIndex where a higher number means a higher priority.

### Step 1: Define the HistoryMessages component

To list history messages, define a `HistoryMessages` component. This example provides a good starting point, but you might have to expand it if you deal with more complex data types.

This example uses the `PrioritizedList` helper component, which automatically assigns ascending or descending priorities to each of its children.

```tsx
import {
	UserMessage,
	AssistantMessage,
	PromptElement,
	BasePromptElementProps,
	PrioritizedList,
} from '@vscode/prompt-tsx';
import { ChatContext, ChatRequestTurn, ChatResponseTurn, ChatResponseMarkdownPart } from 'vscode';

interface IHistoryMessagesProps extends BasePromptElementProps {
	history: ChatContext['history'];
}

export class HistoryMessages extends PromptElement<IHistoryMessagesProps> {
	render(): PromptPiece {
		const history: (UserMessage | AssistantMessage)[] = [];
		for (const turn of this.props.history) {
			if (turn instanceof ChatRequestTurn) {
				history.push(<UserMessage>{turn.prompt}</UserMessage>);
			} else if (turn instanceof ChatResponseTurn) {
				history.push(
					<AssistantMessage name={turn.participant}>
						{chatResponseToMarkdown(turn)}
					</AssistantMessage>
				);
			}
		}
		return (
			<PrioritizedList priority={0} descending={false}>
				{history}
			</PrioritizedList>
		);
	}
}
```

### Step 2: Define the Prompt component

Next, define a `MyPrompt` component that includes the base instructions, user query, and history messages with their appropriate priorities. Priority values are local among siblings. Remember that you might want to trim older messages in the history before touching anything else in the prompt, so you need to split up two `<HistoryMessages>` elements:

```tsx
import {
	UserMessage,
	PromptElement,
	BasePromptElementProps,
} from '@vscode/prompt-tsx';

interface IMyPromptProps extends BasePromptElementProps {
	history: ChatContext['history'];
	userQuery: string;
}

export class MyPrompt extends PromptElement<IMyPromptProps> {
	render() {
		return (
			<>
				<UserMessage priority={100}>
					Here are your base instructions. They have the highest priority because you want to make
					sure they're always included!
				</UserMessage>
				{/* Older messages in the history have the lowest priority since they're less relevant */}
				<HistoryMessages history={this.props.history.slice(0, -2)} priority={0} />
				{/* The last 2 history messages are preferred over any workspace context you have below */}
				<HistoryMessages history={this.props.history.slice(-2)} priority={80} />
				{/* The user query is right behind the based instructions in priority */}
				<UserMessage priority={90}>{this.props.userQuery}</UserMessage>
				<UserMessage priority={70}>
					With a slightly lower priority, you can include some contextual data about the workspace
					or files here...
				</UserMessage>
			</>
		);
	}
}
```

Now, all older history messages are pruned before the library tries to prune other elements of the prompt.

### Step 3: Define the History component

To make consumption a little easier, define a `History` component that wraps the history messages and uses the `passPriority` attribute to act as a pass-through container. With `passPriority`, its children are treated as if they are direct children of the containing element for prioritization purposes.

```tsx
import { PromptElement, BasePromptElementProps } from '@vscode/prompt-tsx';

interface IHistoryProps extends BasePromptElementProps {
	history: ChatContext['history'];
	newer: number; // last 2 message priority values
	older: number; // previous message priority values
	passPriority: true; // require this prop be set!
}

export class History extends PromptElement<IHistoryProps> {
	render(): PromptPiece {
		return (
			<>
				<HistoryMessages history={this.props.history.slice(0, -2)} priority={this.props.older} />
				<HistoryMessages history={this.props.history.slice(-2)} priority={this.props.newer} />
			</>
		);
	}
}
```

Now, you can use and reuse this single element to include chat history:

```tsx
<History history={this.props.history} passPriority older={0} newer={80}/>
```

## Grow file contents to fit

In this example, you want to include the contents of all files the user is currently looking at in their prompt. These files could be large, to the point where including all of them would lead to their text being pruned! This example shows how to use the `flexGrow` property to cooperatively size the file contents to fit within the token budget.

### Step 1: Define base instructions and user query

First, you define a `UserMessage` component that includes the base instructions.

```tsx
<UserMessage priority={100}>Here are your base instructions.</UserMessage>
```

You then include the user query by using the `UserMessage` component. This component has a high priority to ensure it is included right after the base instructions.

```tsx
<UserMessage priority={90}>{this.props.userQuery}</UserMessage>
```

### Step 2: Include the File Contents

You can now include the file contents by using the `FileContext` component. You assign it a [`flexGrow`](https://github.com/microsoft/vscode-prompt-tsx?tab=readme-ov-file#flex-behavior) value of `1` to ensure it is rendered after the base instructions, user query, and history.

```tsx
<FileContext priority={70} flexGrow={1} files={this.props.files} />
```

With a `flexGrow` value, the element gets any _unused_ token budget in its `PromptSizing` object that's passed into its `render()` and `prepare()` calls. You can read more about the behavior of flex elements in the [prompt-tsx documentation](https://github.com/microsoft/vscode-prompt-tsx?tab=readme-ov-file#flex-behavior).

### Step 3: Include the history

Next, include the history messages using the `History` component that you created previously. This is a little trickier, since you do want some history to be shown, but also want the file contents to take up most the prompt.

Therefore, assign the `History` component a `flexGrow` value of `2` to ensure it is rendered after all other elements, including `<FileContext />`. But, also set a `flexReserve` value of `"/5"` to reserve 1/5th of the total budget for history.

```tsx
<History
	history={this.props.history}
	passPriority
	older={0}
	newer={80}
	flexGrow={2}
	flexReserve="/5"
/>
```

### Step 3: Combine all elements of the prompt

Now, combine all the elements into the `MyPrompt` component.

```tsx
import {
	UserMessage,
	PromptElement,
	BasePromptElementProps,
} from '@vscode/prompt-tsx';
import { History } from './history';

interface IFilesToInclude {
	document: TextDocument;
	line: number;
}

interface IMyPromptProps extends BasePromptElementProps {
	history: ChatContext['history'];
	userQuery: string;
	files: IFilesToInclude[];
}

export class MyPrompt extends PromptElement<IMyPromptProps> {
	render() {
		return (
			<>
				<UserMessage priority={100}>Here are your base instructions.</UserMessage>
				<History
					history={this.props.history}
					passPriority
					older={0}
					newer={80}
					flexGrow={2}
					flexReserve="/5"
				/>
				<UserMessage priority={90}>{this.props.userQuery}</UserMessage>
				<FileContext priority={70} flexGrow={1} files={this.props.files} />
			</>
		);
	}
}
```

### Step 4: Define the FileContext component

Finally, define a `FileContext` component that includes the contents of the files the user is currently looking at. Because you used `flexGrow`, you can implement logic that gets as many of the lines around the 'interesting' line for each file by using the information in `PromptSizing`.

For brevity, the implementation logic for `getExpandedFiles` is omitted. You can check it out in the [prompt-tsx repo](https://github.com/microsoft/vscode-prompt-tsx/blob/5501d54a5b9a7608582e8419cd968a82ca317cc9/examples/file-contents.tsx#L103).

```tsx
import { PromptElement, BasePromptElementProps, PromptSizing, PromptPiece } from '@vscode/prompt-tsx';

class FileContext extends PromptElement<{ files: IFilesToInclude[] } & BasePromptElementProps> {
	async render(_state: void, sizing: PromptSizing): Promise<PromptPiece> {
		const files = await this.getExpandedFiles(sizing);
		return <>{files.map(f => f.toString())}</>;
	}

	private async getExpandedFiles(sizing: PromptSizing) {
		// Implementation details are summarized here.
		// Refer to the repo for the complete implementation.
	}
}
```

## Summary

In these examples, you created a `MyPrompt` component that includes base instructions, user query, history messages, and file contents with different priorities. You used `flexGrow` to cooperatively size the file contents to fit within the token budget.

By following this pattern, you can ensure that the most important parts of your prompt are always included, while less important parts are pruned as needed to fit within the model's context window. For the complete implementation details of the `getExpandedFiles` method and the `FileContextTracker` class, refer to the [prompt-tsx repo](https://github.com/microsoft/vscode-prompt-tsx/tree/main/examples).
