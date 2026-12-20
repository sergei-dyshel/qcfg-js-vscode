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
import { extendsType, type Awaitable } from "@sergei-dyshel/typescript/types";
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
import { listen, reportErrorsNoRethrow } from "../error-handling";
import { ExtensionContext } from "../extension-context";
import type { ExtensionPackageJson } from "../package-json";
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
   * See {@link ExtensionPackageJson.ConfigurationProperty.markdownDescription}
   */
  markdownDescription?: string;

  /**
   * See {@link ExtensionPackageJson.ConfigurationScope}
   */
  scope?: ExtensionPackageJson.ConfigurationScope;

  /** See {@link ExtensionPackageJson.ConfigurationProperty.ignoreSync} */
  ignoreSync?: boolean;

  /**
   * See {@link ExtensionPackageJson.ConfigurationProperty.tags}
   */
  tags?: string[];

  /**
   * You can also provide an enumDescriptions property, an array of strings of the same length as
   * the enum property. The enumDescriptions property provides a description in the settings UI at
   * the bottom of the dropdown menu corresponding to each enum item.
   */
  enumDescriptions?: string[];

  /**
   * Show text area for string value
   *
   * See {@link ExtensionPackageJson.ConfigurationProperty.EditPresentation}
   */
  multilineText?: boolean;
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

type Spec = Record<string, Property | Section>;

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
export type Obj<S extends Spec = Spec> = {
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
      new PropertyObject([prefix, ...(spec.isGeneral ? [] : [sectionName]), name].join("."), prop),
    ]),
    [SECTION_PREFIX, `${prefix}.${sectionName}`],
  ]) as SectionObject<S>;
}

/**
 * Create configuration object for use inside extension.
 */
export function createObject<S extends Spec>(prefix: string, spec: S) {
  return Object.fromEntries(
    Object.entries(spec).map(([name, propSection]) => [
      name,
      "schema" in propSection
        ? new PropertyObject([prefix, name].join("."), propSection as Property)
        : createSectionObject(prefix, name, propSection),
    ]),
  ) as Obj<S>;
}

/**
 * Generate package.json manifest config contribution point.
 */
export function generateManifest(
  prefix: string,
  spec: Spec,
  extDisplayName?: string,
): ExtensionPackageJson.Configuration[] {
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
export const ADVANCED_TAG = "advanced";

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
): ExtensionPackageJson.Configuration {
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

function generatePropertyManifest(
  property: Property,
  order: number,
): ExtensionPackageJson.ConfigurationProperty {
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
    ...omit(property, "schema", "multilineText"),
    ...(property.multilineText ? { editPresentation: "multilineText" } : {}),
  };
}

type ValueTypeOrDefault<V extends zod.ZodTypeAny> =
  V extends zod.ZodDefault<zod.ZodTypeAny> ? zod.infer<V> : zod.infer<V> | undefined;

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
    return this.spec.schema.parse(
      workspace.getConfiguration(undefined /* section */, scope).get(this.key),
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
    type WhenType<S extends zod.ZodTypeAny> =
      S extends zod.ZodDefault<infer D>
        ? WhenType<D>
        : S extends zod.ZodBoolean
          ? When.BooleanContext
          : never;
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

  /** Inspect value across all scopes (see {@link WorkspaceConfiguration.inspect}) */
  inspect(scope?: ConfigurationScope) {
    return workspace.getConfiguration(undefined, scope).inspect<zod.infer<S>>(this.key);
  }

  onDidChange(
    callback: (newValue: ValueTypeOrDefault<S>) => Awaitable<void>,
    options?: {
      scope?: ConfigurationScope;
      /**
       * Run callback during registration
       *
       * Note: this will run async, but errors reported
       */
      initial?: boolean;
    },
  ) {
    // the value is read inside the handler, so a value the schema rejects is reported, not thrown
    if (options?.initial) void reportErrorsNoRethrow(() => callback(this.get(options.scope)))();

    return listen(workspace.onDidChangeConfiguration, (event: ConfigurationChangeEvent) => {
      if (event.affectsConfiguration(this.key, options?.scope)) {
        return callback(this.get(options?.scope));
      }
    });
  }
}

function tagFilter(tag: string) {
  return `@tag:${tag}`;
}

export function extensionFilter() {
  return "@ext:" + ExtensionContext.get().extension.id;
}

export const ADVANCED_TAG_FILTER = tagFilter(ADVANCED_TAG);
