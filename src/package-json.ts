import { ModuleLogger } from "@sergei-dyshel/node/logging";
import { JsoncEditor } from "@sergei-dyshel/typescript";
import { execSync } from "node:child_process";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { commands, workspace } from "vscode";
import { openFileDiff } from "./builtin-commands";
import { Message } from "./namespaces/message";

const logger = new ModuleLogger();

export class ExtensionPackageJson {
  readonly editor: JsoncEditor;
  readonly origText: string;

  constructor(public readonly filename: string) {
    this.origText = readFileSync(filename).toString();
    this.editor = new JsoncEditor(this.origText);
  }

  get text() {
    return this.editor.text;
  }

  get formattedText() {
    return JSON.stringify(JSON.parse(this.text), undefined, 2 /* space */);
  }

  get origFormattedText() {
    return JSON.stringify(JSON.parse(this.origText), undefined, 2 /* space */);
  }

  //TYPING: add types for extension package json properties
  /**
   * Update in-memory package.json with given properties
   *
   * TODO: For ease of use in scripts, this method should stay sync
   */
  modify(json: ExtensionPackageJson.Modification) {
    if (json.contributes) {
      if (json.contributes.commands)
        this.editor.modify(["contributes", "commands"], json.contributes.commands);
      if (json.contributes.menus)
        this.editor.modify(["contributes", "menus"], json.contributes.menus);
      if (json.contributes.keybindings)
        this.editor.modify(["contributes", "keybindings"], json.contributes.keybindings);
      if (json.contributes.views)
        this.editor.modify(["contributes", "views"], json.contributes.views);
      if (json.contributes.configuration)
        this.editor.modify(["contributes", "configuration"], json.contributes.configuration);
      if (json.contributes.icons)
        this.editor.modify(["contributes", "icons"], json.contributes.icons);
    }
    if (json.activationEvents) this.editor.modify(["activationEvents"], json.activationEvents);
  }

  write() {
    copyFileSync(this.filename, this.filename + ".bak");
    writeFileSync(this.filename, this.text);
    execSync("npx prettier --write " + this.filename);
  }

  isUpToDate() {
    // normalize formatting before comparing contents
    return this.formattedText === this.origFormattedText;
  }

  writeIfNeeded() {
    if (!this.isUpToDate()) {
      logger.warn(`Updating ${this.filename}`);
      this.write();
    }
  }

  async verify() {
    if (!this.isUpToDate()) {
      const answer = await Message.ask(
        "info",
        "package.json is not up to date, do you want to update it and reload?",
        "Yes",
        "No",
        "Show diff",
      );
      if (answer === "Yes") {
        this.write();
        void commands.executeCommand("workbench.action.reloadWindow");
      } else if (answer === "Show diff") {
        const before = await workspace.openTextDocument({
          language: "json",
          content: this.origFormattedText,
        });
        const after = await workspace.openTextDocument({
          language: "json",
          content: this.formattedText,
        });
        await openFileDiff("package.json", before.uri, after.uri);
      }
    }
  }
}

export namespace ExtensionPackageJson {
  export interface Modification {
    activationEvents?: any;
    contributes?: {
      commands?: any;
      menus?: any;
      keybindings?: any;
      views?: any;
      configuration?: any;
      icons?: any;
    };
  }

  export interface Key {
    key: string;
    mac?: string;
    linux?: string;
    win?: string;
  }

  export interface KeyBinding extends Key {
    command: string;
    args?: unknown;
    when?: string;
  }

  export interface Theme {
    id?: string;
    label?: string;
    uiTheme: string; // this is enum actually
    path: string;
  }

  export interface Language {
    id: string;
    extensions: string;
    firstLine?: string;
    configuration?: string;
  }

  // copied from `IUserFriendlyCommand` in vscode repo
  export interface Command {
    command: string;
    title: string;
    shortTitle?: string;
    enablement?: string;
    category?: string;
    icon?: string | { light: string; dark: string };
  }

  // IUserFriendlyMenuItem
  export interface MenuItem {
    command: string;
    alt?: string;
    when?: string;
    group?: string;
  }

  export type Menus = Record<string, MenuItem[]>;

  /**
   * Configuration scopes determine when a setting is available to the user through the Settings
   * editor and whether the setting is applicable. If no scope is declared, the default is
   * `window`.
   *
   * - `application` - Settings that apply to all instances of VS Code and can only be configured in
   *   user settings.
   * - `machine` - Machine specific settings that can be set only in user settings or only in remote
   *   settings. For example, an installation path which shouldn't be shared across machines. The
   *   value of these settings will not be synchronized.
   * - `machine-overridable` - Machine specific settings that can be overridden by workspace or folder
   *   settings. The value of these settings will not be synchronized.
   * - `window` - Windows (instance) specific settings which can be configured in user, workspace, or
   *   remote settings.
   * - `resource` - Resource settings, which apply to files and folders, and can be configured in all
   *   settings levels, even folder settings.
   * - `language-overridable` - Resource settings that can be overridable at a language level.
   *
   * Docstrings taken from configurationRegistry.ts, values taken from configurationEntrySchema.ts.
   */
  export type ConfigurationScope =
    /**
     * Application specific configuration, which can be configured only in default profile user
     * settings.
     */
    | "application"
    /**
     * Machine specific configuration, which can be configured only in local and remote user
     * settings.
     */
    | "machine"
    /**
     * Window specific configuration, which can be configured in the user or workspace settings.
     */
    | "window"
    /**
     * Resource specific configuration, which can be configured in the user, workspace or folder
     * settings.
     */
    | "resource"
    /**
     * Resource specific configuration that can be configured in language specific settings
     */
    | "language-overridable"
    /**
     * Machine specific configuration that can also be configured in workspace or folder settings.
     */
    | "machine-overridable";

  /**
   * When specified, controls the presentation format of the string setting.
   *
   * Values taken from configurationEntrySchema
   */
  export type EditPresentation =
    /**
     * The value will be shown in an inputbox.
     */
    | "multilineText"
    /**
     * The value will be shown in a textarea
     */
    | "singlelineText";

  /**
   * That's in addition to standard JSON schema propertries
   */
  export interface ConfigurationProperty {
    scope?: ConfigurationScope;

    /**
     * When restricted, value of this configuration will be read only from trusted sources. For eg.,
     * If the workspace is not trusted, then the value of this configuration is not read from
     * workspace settings file.
     */
    restricted?: boolean;

    /**
     * When `false` this property is excluded from the registry. Default is to include.
     */
    included?: boolean;

    /**
     * List of tags associated to the property.
     *
     * - A tag can be used for filtering
     * - Use `experimental` tag for marking the setting as experimental.
     *
     * The category can then be searched up in the Settings editor. For example, specifying the
     * `experimental` tag allows one to find the setting by searching `@tag:experimental`.
     *
     * NOTE: there are more tags in configurationEntrySchema.
     */
    tags?: string[];

    /**
     * When enabled this setting is ignored during sync and user can override this.
     */
    ignoreSync?: boolean;

    /**
     * When enabled this setting is ignored during sync and user cannot override this.
     */
    disallowSyncIgnore?: boolean;

    /**
     * Disallow extensions to contribute configuration default value for this setting.
     */
    disallowConfigurationDefault?: boolean;

    /**
     * Labels for enumeration items
     */
    enumItemLabels?: string[];

    /**
     * When specified, controls the presentation format of string settings. Otherwise, the
     * presentation format defaults to `singleline`.
     */
    editPresentation?: EditPresentation;

    /**
     * When specified, gives an order number for the setting within the settings editor. Otherwise,
     * the setting is placed at the end.
     */
    order?: number;

    /**
     * When specified, this setting's value can always be overwritten by a system-wide policy.
     */
    // policy?: IPolicy;

    /**
     * When specified, this setting's default value can always be overwritten by an experiment.
     */
    experiment?: {
      /**
       * The mode of the experiment.
       *
       * - `startup`: The setting value is updated to the experiment value only on startup.
       * - `auto`: The setting value is updated to the experiment value automatically (whenever the
       *   experiment value changes).
       */
      mode: "startup" | "auto";

      /**
       * The name of the experiment. By default, this is `config.${settingId}`
       */
      name?: string;
    };

    /**
     * Descriptions for enum values
     *
     * If you use markdownDescription instead of description, your setting description will be
     * parsed as Markdown in the settings UI.
     *
     * For markdownDescription, in order to add newlines or multiple paragraphs, use the string \n\n
     * to separate the paragraphs instead of just \n.
     */
    enumDescriptions?: string[];

    markdownEnumDescriptions?: string[];
    deprecationMessage?: string;
    markdownDeprecationMessage?: string;

    /**
     * The description in the markdown format.
     *
     * If you use markdownDescription instead of description, your setting description will be
     * parsed as Markdown in the settings UI.
     *
     * For markdownDescription, in order to add newlines or multiple paragraphs, use the string \n\n
     * to separate the paragraphs instead of just \n.
     */
    markdownDescription?: string;

    type?: "string" | "boolean" | "number" | "array" | "object";
    default?: any;
  }

  /**
   * Represent configuration entry/node/section/category
   *
   * See `configurationEntrySchema/IConfigurationNode` in vscode.
   */
  export interface Configuration {
    id?: string;

    /** When specified, gives the order of this category of settings relative to other categories. */
    order?: number;

    /**
     * A title for the current category of settings. This label will be rendered in the Settings
     * editor as a subheading. If the title is the same as the extension display name, then the
     * category will be grouped under the main extension heading.
     */
    title: string;

    properties: Record<string, ConfigurationProperty>;
  }

  export interface Contributes {
    keybindings?: KeyBinding[];
    themes?: Theme[];
    languages?: Language[];
    configuration?: Configuration | Configuration[];
    commands?: Command[];
    menus?: Menus;
  }

  export interface Manifest {
    version?: string;
    name?: string;
    contributes?: Contributes;
  }
}
