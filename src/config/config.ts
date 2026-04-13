/**
 * @module config
 *
 * Type-safe vscode configuration handling. How to use:
 * - Define configuration schema using {@link section} and {@link property}.
 * - Create configuration object using {@link createObject}.
 * - Generate package.json part using {@link generateManifest}.
 *
 * See official docs at https://code.visualstudio.com/api/references/contribution-points#contributes.configuration.
 */

import { assertNotNull, LoggableError } from "@sergei-dyshel/typescript/error";
import { mapEntries, omit } from "@sergei-dyshel/typescript/object";
import { extendsType } from "@sergei-dyshel/typescript/types";
import { zod, zodToJsonSchema } from "@sergei-dyshel/typescript/zod";
import {
  Uri,
  workspace,
  type Command,
  type ConfigurationChangeEvent,
  type ConfigurationScope,
  type ConfigurationTarget,
  type WorkspaceConfiguration,
} from "vscode";
import { ExtensionContext } from "../extension-context";
import { When } from "../when";

/**
 * Configuration property schema.
 *
 * Wrap {@link property} for type-checking.
 *
 * See https://code.visualstudio.com/api/references/contribution-points#Setting-titles.
 */
export interface Property<S extends zod.ZodTypeAny = zod.ZodTypeAny> {
  /**
   * Zod schema for value type.
   */
  schema: S;

  /**
   * Appears after the title and before the input field, except for booleans, where the description
   * is used as the label for the checkbox.
   */
  description?: string;

  /**
   * If you use markdownDescription instead of description, your setting description will be parsed
   * as Markdown in the settings UI.
   *
   * For markdownDescription, in order to add newlines or multiple paragraphs, use the string \n\n
   * to separate the paragraphs instead of just \n.
   */
  markdownDescription?: string;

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
   */
  scope?:
    | "application"
    | "machine"
    | "machine-overridable"
    | "window"
    | "resource"
    | "language-overridable";

  /** Prevent the setting from being synchronized with the user's settings */
  ignoreSync?: boolean;

  /**
   * A list of categories under which to place the setting.
   *
   * The category can then be searched up in the Settings editor. For example, specifying the
   * `experimental` tag allows one to find the setting by searching `@tag:experimental`.
   */
  tags?: string[];

  // IMPROVE: Support deprecationMessage / markdownDeprecationMessage
  // IMPROVE: Support editPresentation
}

/**
 * Configuration section (category) schema
 */
export interface Section {
  /**
   * Heading used for that category.
   *
   * See https://code.visualstudio.com/api/references/contribution-points#Setting-titles for details
   * on how to set titles.
   */
  title: string;

  /**
   * Do not append section ID to prefix, i.e. make this a "general" setting.
   */
  isGeneral?: boolean;

  properties: Record<string, Property>;
}

/** Declare configuration property */
export const property = extendsType<Property>();

/** Declare configuration section ("category" in VScode terms) */
export const section = extendsType<Section>();

export type ConfigSpec = Record<string, Property | Section>;

export const SECTION_PREFIX = Symbol("qcfg-js-vscode/config/sectionPrefix");

type SectionObject<S extends Section = Section> = {
  [K in keyof S["properties"]]: PropertyObject<S["properties"][K]["schema"]>;
} & {
  /** Full prefix of section. to be used for settings filtering */
  [SECTION_PREFIX]: string;
};

/**
 * Type of configuration object.
 *
 * Allows using dot-notation to type-safely access sections and properties.
 */
export type ConfigObject<S extends ConfigSpec = ConfigSpec> = {
  [K in keyof S]: S[K] extends Property
    ? PropertyObject<S[K]["schema"]>
    : S[K] extends Section
      ? SectionObject<S[K]>
      : never;
};

function createSectionObject<S extends Section>(prefix: string, sectionName: string, spec: S) {
  return Object.fromEntries([
    ...Object.entries(spec.properties).map(([name, prop]) => [
      name,
      new PropertyObject([prefix, sectionName, name].join("."), prop),
    ]),
    [SECTION_PREFIX, `${prefix}.${sectionName}`],
  ]) as SectionObject<S>;
}

/**
 * Create configuration object for use inside extension.
 */
export function createObject<S extends ConfigSpec>(prefix: string, spec: S) {
  return Object.fromEntries(
    Object.entries(spec).map(([name, propSection]) => [
      name,
      "schema" in propSection
        ? new PropertyObject([prefix, name].join("."), propSection as Property)
        : createSectionObject(prefix, name, propSection),
    ]),
  ) as ConfigObject<S>;
}

/**
 * Generate package.json manifest config contribution point.
 */
export function generateManifest(prefix: string, spec: ConfigSpec, extDisplayName?: string): any {
  const mainProperties: Record<string, Property> = {};
  const sections: [prefix: string | undefined, spec: Section][] = [];

  // put properties not within section to be before any categories (i.e. "default category")
  for (const name in spec) {
    const value = spec[name];
    if ("schema" in value) mainProperties[name] = value;
    else sections.push([name, value]);
  }

  if (Object.keys(mainProperties).length > 0) {
    const title = extDisplayName ?? ExtensionContext.packageJSON().displayName;
    assertNotNull(title, "Must provide extension display name");
    sections.unshift([undefined /* name */, { title, properties: mainProperties }]);
  }

  return sections.map(([name, sectionSpec], index) =>
    generateSectionManifest(prefix, sectionSpec.isGeneral ? undefined : name, sectionSpec, index),
  );
}

export function boolean(defaultValue: boolean) {
  return zod.boolean().default(defaultValue);
}

export function string(defaultValue: string) {
  return zod.string().default(defaultValue);
}

/**
 * Tag to mark "advanced" setting.
 *
 * See https://code.visualstudio.com/updates/v1_106#_advanced-vs-code-settings.
 */
export const ADVANCED = "advanced";

export const confirmSchema = zod.enum(["always", "never", "ask"]).default("ask");

export function confirm(description: string): Property<typeof confirmSchema> {
  return property({
    schema: confirmSchema,
    description,
    // these settings are changed globally from code so they can not be overriden on workspace level
    scope: "application",
  });
}

function generateSectionManifest(
  prefix: string,
  sectionName: string | undefined,
  sectionSpec: Section,
  order: number,
) {
  return {
    id: sectionName,
    title: sectionSpec.title,
    order,
    properties: mapEntries(sectionSpec.properties, (name, propSpec, index) => {
      const fullName = sectionName ? `${prefix}.${sectionName}.${name}` : `${prefix}.${name}`;
      return [fullName, generatePropertyManifest(propSpec, index)] as const;
    }),
  };
}

function generatePropertyManifest(property: Property, order: number) {
  // IMPROVE: special support for enumDescriptions / markdownEnumDescriptions / enumItemLabels
  return {
    ...omit(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      zodToJsonSchema(property.schema, {
        $refStrategy: "none",
      }),
      "$schema",
    ),
    order,
    ...omit(property, "schema"),
  };
}

type ValueTypeOrDefault<V extends zod.ZodTypeAny> =
  V extends zod.ZodDefault<zod.ZodTypeAny> ? zod.infer<V> : zod.infer<V> | undefined;

type WhenType<S extends zod.ZodTypeAny> =
  S extends zod.ZodDefault<infer D>
    ? WhenType<D>
    : S extends zod.ZodBoolean
      ? When.BooleanContext
      : never;

export class PropertyObject<S extends zod.ZodTypeAny = zod.ZodTypeAny> {
  constructor(
    public key: string,
    public spec: Property<S>,
  ) {}

  get schema() {
    return this.spec.schema;
  }

  /** Retrieve value (see {@link WorkspaceConfiguration.get}) */
  get(scope?: ConfigurationScope) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return this.spec.schema.parse(
      workspace.getConfiguration().get(this.key, scope),
    ) as ValueTypeOrDefault<S>;
  }

  /** Update value (see {@link WorkspaceConfiguration.update}) */
  async update(value: zod.infer<S>, configurationTarget?: ConfigurationTarget | boolean | null) {
    return workspace.getConfiguration().update(this.key, value, configurationTarget);
  }

  /** Remove value (see {@link WorkspaceConfiguration.update}) */
  async reset(configurationTarget?: ConfigurationTarget | boolean | null) {
    return workspace.getConfiguration().update(this.key, undefined, configurationTarget);
  }

  /**
   * "when" clause for config property.
   *
   * Currently implemented only for boolean setting as per documentation.
   */
  // IMPROVE: looks like it can be used for other settings too
  get when() {
    return PropertyObject.when(this.spec.schema, this.key) as WhenType<S>;
  }

  private static when(schema: any, key: string): When.Context | When.BooleanContext {
    if (schema instanceof zod.ZodDefault) return this.when(schema._def.innerType, key);
    if (schema instanceof zod.ZodBoolean) return new When.BooleanContext(`config.${key}`);
    throw new LoggableError("Can not get when context for schema", { data: [schema] });
  }

  /** Clicking this URI opens settings UI for this property */
  get uri() {
    return Uri.from({ scheme: "vscode", path: `settings/${this.key}` });
  }

  /** Use this string as filter in Settings UI to find this setting */
  get settingsFilter() {
    return `@id:${this.key}`;
  }

  get command(): Command {
    return {
      title: "Open setting",
      command: "workbench.action.openSettings",
      arguments: [this.settingsFilter],
    };
  }

  onDidChange(
    callback: (newValue: ValueTypeOrDefault<S>) => void,
    options?: { scope?: ConfigurationScope; initial?: boolean },
  ) {
    if (options?.initial) callback(this.get(options.scope));
    return workspace.onDidChangeConfiguration((event: ConfigurationChangeEvent) => {
      if (event.affectsConfiguration(this.key, options?.scope)) {
        callback(this.get(options?.scope));
      }
    });
  }
}
