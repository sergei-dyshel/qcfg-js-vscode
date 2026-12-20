/**
 * @file Infrastructure for declaring and defining VScode commands using decorators
 */
import { defaultCompare, normalizeArray } from "@sergei-dyshel/typescript/array";
import {
  LoggableError,
  assert,
  assertInstanceOf,
  assertNotNull,
} from "@sergei-dyshel/typescript/error";
import { mapValues, objectEntries, pick, sortObjectKeys } from "@sergei-dyshel/typescript/object";
import { lowerCaseFirstLetter } from "@sergei-dyshel/typescript/string";
import type { AnyFunction, ValueOf, WithRequired } from "@sergei-dyshel/typescript/types";
import { registerCommand, registerTextEditorCommand } from "@sergei-dyshel/vscode/error-handling";
import type * as vscode from "vscode";
import { ExtensionContext } from "./extension-context";
import { Icon, ResourceIcon } from "./icon";
import type { ExtensionPackageJson } from "./package-json";
import { When } from "./when";

/**
 * Contribute menu item for various menus
 *
 * See https://code.visualstudio.com/api/references/contribution-points#contributes.menus.
 */
export const Menu = {
  /**
   * Editor title menu bar.
   *
   * To display button in the title itself use {@link Group.NAVIGATION} group.
   */
  EDITOR_TITLE: "editor/title",

  /**
   * Editor line number context menu (need to click on the number itself).
   *
   * A command run from it gets the `LineContext` of the clicked line as its argument.
   *
   * NOTE: resolve the argument with `getLineContext` or `getLineRangeContext`.
   */
  LINE_NUMBER_CONTEXT: "editor/lineNumber/context",

  /** Multi-file diff editor title menu bar */
  MULTI_EDITOR_RESOURCE_TITLE: "multiDiffEditor/resource/title",

  /** Explorer view context menu */
  EXPLORER_CONTEXT: "explorer/context",

  /**
   * Commands for SourceControlResourceState items.
   * https://code.visualstudio.com/api/extension-guides/scm-provider#menus
   */
  SCM_RESOURCE_CONTEXT: "scm/resourceState/context",

  //
  // Comment contexts
  //

  COMMENT_TITLE: "comments/comment/title",
  COMMENT_CONTEXT: "comments/comment/context",
  COMMENT_THREAD_COMMENT_CONTEXT: "comments/commentThread/comment/context",

  //
  // Comment thread contexts
  //

  COMMENT_THREAD_CONTEXT: "comments/commentThread/context",
  COMMENT_THREAD_TITLE: "comments/commentThread/title",
  COMMENT_THREAD_TITLE_CONTEXT: "comments/commentThread/title/context",
  COMMENT_THREAD_ADDITIONAL_ACTIONS: "comments/commentThread/additionalActions",

  //
  // Tree view
  //

  /**
   * View title menu
   *
   * Use {@link Group.NAVIGATION} for buttons with icon.
   *
   * Commands contributed to view/title menus will receive two arguments: the first is the focused
   * tree node and the second is all the selected items in the tree.
   */
  VIEW_TITLE: "view/title",

  /**
   * View item context menu
   *
   * Use {@link Group.INLINE} to action buttons with icons. See:
   *
   * - https://code.visualstudio.com/api/references/contribution-points#contributes.views
   * - https://code.visualstudio.com/api/extension-guides/tree-view
   */
  VIEW_ITEM_CONTEXT: "view/item/context",
} as const;

/** Builtin group names */
export const Group = {
  /** Always be sorted to the top/beginning of a menu */
  NAVIGATION: "navigation",

  /** For some menu specifies to add a button with icon and not text menu item */
  INLINE: "inline",
} as const;

/** Parameters of command under specific menu */
export interface MenuItem {
  /**
   * Group menu command together
   *
   * If not specified and the command has an icon, automatically use {@link Group.INLINE} or
   * {@link Group.NAVIGATION}. Use `null` to disablel this behavior and leave group empty. See
   *
   * https://code.visualstudio.com/api/extension-guides/command#enablement-of-commands for more
   * details on group names and sorting.
   */
  group?: string;

  /** When show command in the menu */
  when?: When.Clause;

  /**
   * Whether command is alternative command (`true`) or a reference to alternative command that is
   * shown when menu is invoked with "shift/alt".
   */
  alt?: Function | true;

  // IMPROVE: allow adding submenus (grep vscode/menuExtensionPoints.ts for `submenu`)
}

class CommandsError extends LoggableError {}

/** Retrieve commands metadata for given class */
// REFACTOR: use function for specific property instead
export function getMetadata(constructor: any): BaseMetadata | undefined {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return
  return constructor[METADATA];
}

export interface BaseMetadata {
  /**
   * Category string by which the command is grouped in the UI.
   *
   * See https://code.visualstudio.com/api/references/contribution-points#contributes.commands for
   * details.
   */
  category?: string;

  /**
   * First component of command name, usually extension-specific.
   *
   * Needs to be defined when class has commands with undefined {@link BaseCommandMetadata.name}.
   */
  namePrefix?: string;

  /**
   * Second component of command name.
   *
   * When {@link BaseCommandMetadata.name} is missing, it's derived from context:
   *
   * - Global commands - none.
   * - View - {@link ViewMetadata.viewId}.
   * - View item - {@link ViewItemMetadata.viewItemId} or class name.
   * - Comment - `comment`.
   * - Comment thread - `commentThread`.
   *
   * Use `null` to avoid inference and override to empty.
   */
  nameInfix?: string | null;

  /**
   * Last component of command name.
   *
   * When {@link BaseCommandMetadata.name} is missing, it's derived from method name.
   */
  nameSuffix?: string;

  /**
   * See {@link MenuItem.when}. On a class it is AND-ed into every command of the class and of every
   * decorated subclass, so it must hold for all their instances.
   */
  when?: When.Clause;

  /**
   * When to show command as **enabled** in menu and allow it to be executed with keybinding
   *
   * See https://code.visualstudio.com/api/extension-guides/command#enablement-of-commands for
   * explanation of difference between `enablement` and `when`.
   */
  enablement?: When.Clause | boolean;
}

/**
 * Minmally required metadata (see {@link BaseCommandMetadata})
 */
export type BaseRequiredCommandMetadata = WithRequired<BaseMetadata, "category" | "namePrefix">;

interface BaseCommandMetadata extends BaseMetadata {
  /**
   * Command title as will be shown in command palette and menus.
   *
   * See https://code.visualstudio.com/api/extension-guides/command#naming-conventions for naming
   * conventions.
   */
  title: string;

  /**
   * Internal command name. When not specified will be derived based on other properties.
   */
  name?: string;

  icon?: Icon | ResourceIcon;

  /**
   * Keybinding for the command.
   *
   * Can be a string shorthand (e.g. `"cmd+t"`) or an object with `key` and optional `when`.
   */
  keybinding?: AnyKeybinding;
}

/**
 * Keybinding specification for a command.
 *
 * String shorthand is equivalent to `{ key: <string> }`.
 */
export interface Keybinding {
  key: string;
  when?: When.Clause;
  args?: unknown;
}

type AnyKeybinding = string | Keybinding | Keybinding[];

//
// Global commands
//

interface GlobalMetadata extends BaseMetadata {
  /**
   * When to show command in the Command Palette.
   *
   * By default all non-view commands are shown and view commands are hidden. Use `true/false` to
   * force showing or hidding command.
   */
  commandPalette?: When.Clause | boolean;
}

export function Global(metadata?: GlobalMetadata) {
  return makeCommands(metadata, true /* staticMethod */, Global.name, makeGlobalCommand);
}

interface GlobalCommandMetadata extends GlobalMetadata, BaseCommandMetadata {
  /** Menu contexts to show the command */
  menus?: Partial<Record<Menu, MenuItem>>;

  /**
   * Indicates that the command should be registered with {@link registerTextEditorCommand} and not
   * {@link registerCommand}.
   */
  isTextEditorCommand?: boolean;
}

export function GlobalCommand(cmd: GlobalCommandMetadata) {
  return addCommand(cmd, GlobalCommand.name, true /* staticMethod */);
}

//
// View commands
//

export interface ViewMetadata extends GlobalMetadata {
  /**
   * ID of view (webview/tree) contribued by extension.
   *
   * Must be defined in class with view-related commands.
   */
  viewId?: string;
}

export function View(metadata: ViewMetadata) {
  return makeCommands(metadata, true /* staticMethod */, View.name, makeViewCommand);
}

interface ViewCommandMetadata extends ViewMetadata, BaseCommandMetadata, MenuItem {}

export function ViewCommand(command: ViewCommandMetadata) {
  return addCommand(command, ViewCommand.name, true /* staticMethod */);
}

//
// View item commands
//

export interface ViewItemMetadata extends ViewMetadata {
  /**
   * ID specific to particuliar type of tree view item.
   *
   * Using separate view item IDs for each type of item allows to separate commands.
   *
   * A subclass that sets its own ID gets a different `contextValue`, so the commands of its base
   * class no longer match its nodes.
   */
  viewItemId?: string;
}

/**
 * Register all {@link ViewItemCommand}-decorated methods of a tree view item class.
 *
 * Requires the class to define at least one command.
 */
export function ViewItem(metadata?: ViewItemMetadata) {
  return makeCommands(metadata, false /* staticMethod */, ViewItem.name, makeViewItemCommand);
}

interface ViewItemCommandMetadata extends ViewItemMetadata, BaseCommandMetadata, MenuItem {}

export function ViewItemCommand(command: ViewItemCommandMetadata) {
  return addCommand(command, ViewItemCommand.name, false /* staticMethod */);
}

//
// Comment
//

interface CommentMetadata extends BaseMetadata {
  /**
   * See {@link vscode.comments.createCommentController}.
   *
   * Must be defined for all classes that have controller commands.
   */
  commentControlledId?: string;
}

export function Comment(metadata: CommentMetadata) {
  return makeCommands(metadata, false /* staticMethod */, Comment.name, makeCommentCommand);
}

interface CommentCommandMetadata extends CommentMetadata, BaseCommandMetadata, MenuItem {
  /**
   * If not give, put in title if icon present.
   */
  menu?:
    | typeof Menu.COMMENT_TITLE
    | typeof Menu.COMMENT_CONTEXT
    | typeof Menu.COMMENT_THREAD_COMMENT_CONTEXT;
}

export function CommentCommand(command: CommentCommandMetadata) {
  return addCommand(command, CommentCommand.name, false /* staticMethod */);
}

//
// Comment thread
//

export function CommentThread(metadata?: CommentMetadata) {
  return makeCommands(
    metadata,
    false /* staticMethod */,
    CommentThread.name,
    makeCommentThreadCommand,
  );
}

interface CommentThreadCommandMetadata extends CommentMetadata, BaseCommandMetadata, MenuItem {
  menu?:
    | typeof Menu.COMMENT_THREAD_ADDITIONAL_ACTIONS
    | typeof Menu.COMMENT_THREAD_TITLE
    | typeof Menu.COMMENT_THREAD_CONTEXT
    | typeof Menu.COMMENT_THREAD_TITLE_CONTEXT;
}

export function CommentThreadCommand(command: CommentThreadCommandMetadata) {
  return addCommand(command, CommentThreadCommand.name, false /* staticMethod */);
}

export function commentThreadSetBackReference(thread: vscode.CommentThread, backRef: any) {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
  (thread as any)[COMMENT_THREAD_BACK_REFERENCE] = backRef;
}

export function commentThreadGetBackReference(thread: vscode.CommentThread) {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
  const backRef = (thread as any)[COMMENT_THREAD_BACK_REFERENCE];
  assertNotNull(backRef, "Comment thread back reference not set");
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return backRef;
}

//
// General API
//

/**
 * Register all commands defined by using decorators.
 *
 * Called by extension's entry point (`activate` function)
 */
export function register() {
  ExtensionContext.get().subscriptions.push(
    ...allCommands.map((command) =>
      command.isTextEditorCommand
        ? registerTextEditorCommand(command.name, command.callback)
        : registerCommand(command.name, command.callback),
    ),
  );
}

/**
 * Generate `contributes.commands`, `contributes.menus` and `contributes.keybindings` sections of
 * package.json manifest
 */
export function generatePackageJson(): ExtensionPackageJson.Contributes {
  allCommands.sort((c1, c2) => defaultCompare(c1.name, c2.name));
  const commands: ExtensionPackageJson.Command[] = allCommands.map((command) => ({
    ...pick(command, "category"),
    command: command.name,
    ...pick(command, "title"),
    enablement: command.enablement ? command.enablement.toString() : undefined,
    icon: command.icon
      ? command.icon instanceof Icon
        ? command.icon.label
        : command.icon instanceof ResourceIcon
          ? command.icon.path
          : command.icon
      : undefined,
  }));
  const commandPalette = allCommands
    .filter(
      (command) => command.commandPalette !== undefined && !When.isTrue(command.commandPalette),
    )
    .map((command) => ({
      command: command.name,
      when: String(command.commandPalette!),
    }));

  const menus: ExtensionPackageJson.Menus = { commandPalette };
  for (const command of allCommands) {
    if (command.menus)
      for (const [menu, item] of objectEntries(command.menus as Required<typeof command.menus>)) {
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        if (!item) continue;

        if (!Object.hasOwn(menus, menu)) menus[menu] = [];
        menus[menu].push({
          command: command.name,
          ...item,
          when: !item.when || When.isTrue(item.when) ? undefined : item.when.toString(),
        });
      }
  }

  const keybindings: ExtensionPackageJson.KeyBinding[] = [];
  for (const command of allCommands) {
    if (command.keybinding) {
      if (typeof command.keybinding === "string")
        keybindings.push({
          command: command.name,
          key: command.keybinding,
          when: command.when?.toString(),
        });
      else
        for (const keybinding of normalizeArray(command.keybinding)) {
          const when = When.combine(command.when, keybinding.when);
          keybindings.push({
            command: command.name,
            ...keybinding,
            when: when?.toString(),
          });
        }
    }
  }

  return { commands, menus: sortObjectKeys(menus), keybindings };
}

export function getCommandMetadata(method: Function & { [COMMAND]?: Command }) {
  const command = method[COMMAND];
  assertNotNull(command, `Can not resolve command metadata for function ${method.name}`);
  return command;
}

//
//
// Implementation
//
//

const COMMENT_THREAD_BACK_REFERENCE = Symbol(
  "qcfg-js-vscode/commands/comment-thread-back-reference",
);

/** Store per-class or per-method command metadata */
const METADATA = Symbol("qcfg-js-vscode/commands/metadata");

/** Store counter for ordering commands inside menu */
const COUNTER = Symbol("qcfg-js-vscode/commands/counter");

/** Used for storing full command */
const COMMAND = Symbol("qcfg-js-vscode/commands/command");

/** Store name of decorator used for storing comman info */
const DECORATOR_NAME = Symbol("qcfg-js-vscode/commands/decorator-name");

type Menu = ValueOf<typeof Menu>;

interface MakeCommandArgs<CmdMd> {
  metadata: CmdMd;
  constructor: Function;
  className: string;
  methodName: string;
  method: Function;
  counter: number;
  decoratorName?: string;
}

type CommandMenuItem = Omit<MenuItem, "alt"> & { alt?: string };

type Command = WithRequired<Omit<GlobalCommandMetadata, "menus">, "name" | "title"> & {
  callback: AnyFunction;
  menus?: Partial<Record<Menu, CommandMenuItem | undefined>>;
  keybinding?: AnyKeybinding;

  isTextEditorCommand?: boolean;
};

const allCommands: Command[] = [];

function defineCommands(...commands: Command[]) {
  allCommands.push(...commands);
}

/**
 * Add order number to a group name if not specified.
 *
 * See https://code.visualstudio.com/api/references/contribution-points#Sorting-inside-groups
 */
function addGroupOrder(group: string | undefined, counter: number) {
  return group ? (group.includes("@") ? group : `${group}@${counter}`) : undefined;
}

function assertCommandPrefix(metadata: BaseMetadata) {
  assertNotNull(metadata.namePrefix, "Must define commandPrefix command metadata");
  return metadata.namePrefix;
}

function assertCommentControllerId(metadata: CommentMetadata) {
  assertNotNull(metadata.commentControlledId, "Must define commentControllerId command metadata");
  return metadata.commentControlledId;
}

function assertViewId(metadata: ViewMetadata) {
  assertNotNull(metadata.viewId, "Must define viewId command metadata");
  return metadata.viewId;
}

function assertDecorator(expectedName: string, decoratorName: string | undefined) {
  assert(
    decoratorName === expectedName,
    `Expected decorator ${expectedName}, got ${decoratorName}`,
  );
}

/** "when" is merged differently - instead of overriding we apply "and" */
function mergeMetadata<M1 extends BaseMetadata, M2 extends BaseMetadata>(
  baseMetadata?: M1,
  metadata?: M2,
) {
  return {
    ...baseMetadata,
    ...metadata,
    when: When.combine(baseMetadata?.when, metadata?.when),
  } as unknown as M1 & M2;
}

function commonCommand(metadata: BaseCommandMetadata) {
  return pick(metadata, "category", "title", "icon", "enablement", "keybinding", "when");
}

function wrapStaticMethod(method: Function, constructor: Function) {
  return method.bind(constructor) as AnyFunction;
}

function wrapInstanceMethod(method: Function) {
  assert(method.length === 0, "Instance method must have no arguments");
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return (item: any) => method.call(item);
}

function commandName(
  metadata: BaseCommandMetadata,
  defaultInfix: string | undefined,
  defaultSuffix: string,
) {
  if (metadata.name) return metadata.name;
  const words: string[] = [assertCommandPrefix(metadata)];
  const infix = metadata.nameInfix === null ? undefined : (metadata.nameInfix ?? defaultInfix);
  if (infix) words.push(infix);
  words.push(metadata.nameSuffix ?? defaultSuffix);
  return words.join(".");
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- M preserves metadata type for typeof usage in body
function addCommand<M>(metadata: M, decoratorName: string, staticMethod: boolean) {
  return (target: any, methodName: string, descriptor: PropertyDescriptor) => {
    // target will be constructor for static methods and prototype for non-static
    if (staticMethod)
      assert(
        typeof target === "function",
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        `${target.constructor.name}.${methodName} must be static`,
      );
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    else assert(typeof target !== "function", `${target.name}.${methodName} must not be static`);

    const method = descriptor.value as Function & {
      [METADATA]?: typeof metadata;
      [DECORATOR_NAME]?: string;
    };
    assertInstanceOf(method, Function);
    method[METADATA] = metadata;
    method[DECORATOR_NAME] = decoratorName;
  };
}

function resolveAltCommand(alt: (Function & { [COMMAND]?: Command }) | undefined, menu: Menu) {
  if (!alt) return undefined;
  const command = alt[COMMAND];
  assertNotNull(command, `Command for ${alt.name} is not yet defined`);
  const name = command.name;
  assert(
    command.menus?.[menu] === undefined,
    `Alt command ${name} is already included in menu ${menu}`,
  );
  return name;
}

/**
 * Create a class decorator that defines a command, built by `makeFn`, for each decorated method.
 */
function makeCommands<ClsMd extends BaseMetadata, CmdMd extends ClsMd & BaseCommandMetadata>(
  classMetadata: ClsMd | undefined,
  staticMethod: boolean,
  decoratorName: string,
  makeFn: (args: MakeCommandArgs<CmdMd>) => Command,
) {
  return (target: any) => {
    const constructor = target as Function & {
      [METADATA]?: ClsMd;
      [DECORATOR_NAME]?: string;
      prototype: Function;
      [COUNTER]?: number;
      [methodName: string]: Function & { [METADATA]?: Command };
    };
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const baseConstructor = Object.getPrototypeOf(constructor.prototype)?.constructor;
    classMetadata = { ...classMetadata } as ClsMd;
    if (baseConstructor) {
      // verify that base class is decorated with same decorator
      const baseMetadata = getMetadata(baseConstructor) as ClsMd | undefined;
      if (baseMetadata) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
        assertDecorator(decoratorName, baseConstructor[DECORATOR_NAME]);
        classMetadata = mergeMetadata(baseMetadata, classMetadata);
      }
    }

    constructor[METADATA] = classMetadata;
    constructor[DECORATOR_NAME] = decoratorName;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const methodObj = staticMethod ? constructor : constructor.prototype;
    let numMethods = 0;
    const className = constructor.name;
    for (const methodName of Object.getOwnPropertyNames(methodObj)) {
      if (methodName === "constructor") continue;
      const descriptor = Object.getOwnPropertyDescriptor(methodObj, methodName)!;
      const method = descriptor.value as
        | undefined
        | (Function & { [METADATA]?: CmdMd; [DECORATOR_NAME]?: string; [COMMAND]?: Command });
      if (!method) continue;
      const cmdMetadata = method[METADATA];
      if (!cmdMetadata) continue;
      const decoratorName = method[DECORATOR_NAME];

      assert(typeof method === "function", "Not a method");

      /**
       * This counts accross class hierarchies, to make sure that subclass's commands will be
       * ordered after superclass's
       *
       * IMPROVE: instead of counter per hierarchy, use counter per menu type per group
       */
      let counter = constructor[COUNTER];
      if (counter === undefined) counter = 0;
      else counter++;
      constructor[COUNTER] = counter;

      const metadata = mergeMetadata(classMetadata, cmdMetadata);
      try {
        const command = makeFn({
          metadata,
          constructor,
          className,
          methodName,
          method,
          counter,
          decoratorName,
        });
        method[COMMAND] = command;
        defineCommands(command);
      } catch (err) {
        const qualName = `${className}.${methodName}`;
        throw CommandsError.wrap(err, `Can not define command for ${qualName}`);
      }
      numMethods++;
    }
    assert(numMethods > 0, `No commands defined in ${className}`);
  };
}

/**
 * Build the command for a {@link ViewItemCommand}-decorated method of a tree view item class.
 */
function makeViewItemCommand({
  metadata,
  className,
  method,
  methodName,
  counter,
  decoratorName,
}: MakeCommandArgs<ViewItemCommandMetadata>): Command {
  const menuWhen = When.combine(
    When.view.equals(assertViewId(metadata)),
    metadata.viewItemId ? When.viewItem.equals(metadata.viewItemId) : undefined,
  );
  assertDecorator(ViewItemCommand.name, decoratorName);
  return {
    ...commonCommand(metadata),
    // IDEA: consider making default `<viewId>.<viewItemId>`
    name: commandName(metadata, metadata.viewItemId ?? lowerCaseFirstLetter(className), methodName),
    callback: wrapInstanceMethod(method),
    commandPalette: false,
    menus:
      metadata.alt === true
        ? undefined
        : {
            [Menu.VIEW_ITEM_CONTEXT]: {
              group: addGroupOrder(
                metadata.group ?? (metadata.icon ? Group.INLINE : "menu"),
                counter,
              ),
              when: When.combine(menuWhen, metadata.when),
              alt: resolveAltCommand(metadata.alt, Menu.VIEW_ITEM_CONTEXT),
            },
          },
  };
}

/**
 * Build the command for a {@link CommentCommand}-decorated method of a comment class.
 */
function makeCommentCommand({
  metadata,
  method,
  methodName,
  counter,
  decoratorName,
}: MakeCommandArgs<CommentCommandMetadata>): Command {
  assertDecorator(CommentCommand.name, decoratorName);
  const menu =
    metadata.menu ?? (metadata.icon ? Menu.COMMENT_TITLE : Menu.COMMENT_THREAD_COMMENT_CONTEXT);
  return {
    ...commonCommand(metadata),
    name: commandName(metadata, "comment", methodName),
    callback: wrapInstanceMethod(method),
    commandPalette: false,
    menus:
      metadata.alt === true
        ? undefined
        : {
            [menu]: {
              group: addGroupOrder(
                metadata.group ?? (metadata.icon ? Group.INLINE : undefined),
                counter,
              ),
              when: When.combine(
                When.commentController.equals(assertCommentControllerId(metadata)),
                metadata.when,
              ),
              alt: resolveAltCommand(metadata.alt, menu),
            },
          },
  };
}

/**
 * Build the command for a {@link GlobalCommand}-decorated static method.
 */
function makeGlobalCommand({
  metadata,
  constructor,
  method,
  methodName,
  decoratorName,
  counter,
}: MakeCommandArgs<GlobalCommandMetadata>): Command {
  assertDecorator(GlobalCommand.name, decoratorName);
  return {
    ...commonCommand(metadata),
    ...pick(metadata, "commandPalette"),
    // combine command's and menu item's when clauses
    menus: metadata.menus
      ? mapValues(metadata.menus as Required<typeof metadata.menus>, (menu, item) =>
          item.alt === true
            ? undefined
            : ({
                group: addGroupOrder(
                  item.group ??
                    (metadata.icon && menu === Menu.EDITOR_TITLE ? Group.NAVIGATION : undefined),
                  counter,
                ),
                when: When.combine(metadata.when, item.when),
                alt: resolveAltCommand(item.alt, menu),
              } satisfies CommandMenuItem),
        )
      : undefined,
    name: commandName(metadata, undefined /* infix */, methodName),
    callback: wrapStaticMethod(method, constructor),
    isTextEditorCommand: metadata.isTextEditorCommand,
  };
}

/**
 * Build the command for a {@link ViewCommand}-decorated static method of a view class.
 */
function makeViewCommand({
  constructor,
  metadata,
  methodName,
  method,
  counter,
  decoratorName,
}: MakeCommandArgs<ViewCommandMetadata>): Command {
  assertDecorator(ViewCommand.name, decoratorName);
  const viewId = assertViewId(metadata);
  const when = When.combine(When.view.equals(viewId), metadata.when);
  return {
    ...commonCommand(metadata),
    name: commandName(metadata, viewId, methodName),
    commandPalette: metadata.commandPalette ?? false,
    menus:
      metadata.alt === true
        ? undefined
        : {
            [Menu.VIEW_TITLE]: {
              group: addGroupOrder(
                metadata.group ?? (metadata.icon ? Group.NAVIGATION : undefined),
                counter,
              ),
              when,
              alt: resolveAltCommand(metadata.alt, Menu.VIEW_TITLE),
            },
          },
    callback: wrapStaticMethod(method, constructor),
  };
}

/**
 * Build the command for a {@link CommentThreadCommand}-decorated method of a comment thread class.
 */
function makeCommentThreadCommand({
  metadata,
  methodName,
  method,
  counter,
  decoratorName,
}: MakeCommandArgs<CommentThreadCommandMetadata>): Command {
  assertDecorator(CommentThreadCommand.name, decoratorName);
  const menu =
    metadata.menu ?? (metadata.icon ? Menu.COMMENT_THREAD_TITLE : Menu.COMMENT_THREAD_CONTEXT);
  const menus =
    metadata.alt === true
      ? undefined
      : {
          // IMPROVE: add `forceTitle` boolean property instead of explicit menu
          [menu]: {
            // group is not required but is used for ordering
            group: addGroupOrder(metadata.group ?? "title", counter),
            when: When.combine(
              When.commentController.equals(assertCommentControllerId(metadata)),
              metadata.when,
            ),
            alt: resolveAltCommand(metadata.alt, menu),
          },
        };

  return {
    ...commonCommand(metadata),
    name: commandName(metadata, "commentThread", methodName),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument
    callback: (item) => method.call(commentThreadGetBackReference(item)),
    commandPalette: false,
    menus,
  };
}
