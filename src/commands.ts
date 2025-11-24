/**
 * @file Infrastructure for declaring and defining VScode commands using decorators
 */
import { defaultCompare } from "@sergei-dyshel/typescript/array";
import {
  LoggableError,
  assert,
  assertInstanceOf,
  assertNotNull,
} from "@sergei-dyshel/typescript/error";
import { objectEntries, pick, sortObjectKeys } from "@sergei-dyshel/typescript/object";
import { lowerCaseFirstLetter } from "@sergei-dyshel/typescript/string";
import type { AnyFunction, ValueOf } from "@sergei-dyshel/typescript/types";
import { registerCommand } from "@sergei-dyshel/vscode/error-handling";
import type * as vscode from "vscode";
import { ExtensionContext } from "./extension-context";
import { Icon, ResourceIcon } from "./icon";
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

  /** Editor line number context menu (need to click on the number itself) */
  LINE_NUMBER_CONTEXT: "editor/lineNumber/context",

  /** Multi-file diff editor title menu bar */
  MULTI_EDITOR_RESOURCE_TITLE: "multiDiffEditor/resource/title",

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
  group?: string | null;

  /** When show command in the menu */
  when?: When.Clause;

  // IMPROVE: allow adding submenus (grep vscode/menuExtensionPoints.ts for `submenu`)
}

interface BaseCommand {
  // REFACTOR: rename to "name"
  command: string;
  title: string;
  icon?: Icon | ResourceIcon;
}

// REFACTOR: this interface should be picked out of metadata interfaces, move it to implementation
interface Command extends BaseCommand {
  /**
   * Category string by which the command is grouped in the UI.
   *
   * See https://code.visualstudio.com/api/references/contribution-points#contributes.commands for
   * details.
   */
  category?: string;

  /**
   * When to show command as **enabled** in menu and allow it to be executed with keybinding
   *
   * See https://code.visualstudio.com/api/extension-guides/command#enablement-of-commands for
   * explanation of difference between `enablement` and `when`.
   */
  enablement?: When.Clause;

  /**
   * When to show command in the Command Pallete.
   *
   * By default all non-view commands are shown and view commands are hidden. Use `true/false` to
   * force showing or hidding command.
   */
  commandPallete?: When.Clause | boolean;

  /** Menu contexts to show the command */
  menus?: Partial<Record<Menu, MenuItem>>;

  callback: AnyFunction;
}

class CommandsError extends LoggableError {}

/** Retrieve commands metadata for given class */
export function getMetadata(constructor: any): Metadata {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return
  return constructor[METADATA] ?? {};
}

// REFACTOR: Make inheritence chain of metadata interfaces, unifying class and command metadata
export interface Metadata {
  /** See {@link Command.category} */
  category?: string;

  /**
   * First component of command name, usually extension-specific.
   *
   * Needs to be defined when class has commands without custom `name` property.
   */
  commandPrefix?: string;

  /**
   * See {@link vscode.comments.createCommentController}.
   *
   * Must be defined for all classes that have controller commands.
   */
  commentControlledId?: string;

  /**
   * ID of view (webview/tree) contribued by extension.
   *
   * Must be defined in class with view-related commands.
   */
  viewId?: string;

  /**
   * Second component of command name.
   */
  commandSuffix?: string;

  /** Add this clause to `when` of all commands defined by the class. */
  when?: When.Clause;

  /** Default {@link Command.commandPallete} value for all commands in class. */
  commandPallete?: When.Clause | boolean;

  /**
   * ID specific to particuliar type of tree view item.
   *
   * Using separate view item IDs for each type of item allows to separate commands.
   */
  viewItemId?: string;
}

//
// Global commands
//

type GlobalCommandInfo = Omit<Command, "callback" | "command"> & { command?: string };

export function Global(metadata?: Metadata) {
  return makeCommands(metadata, true /* staticMethod */, makeGlobalCommand);
}

export function GlobalCommand(cmd: GlobalCommandInfo) {
  return addCommand(cmd, GlobalCommand.name, true /* staticMethod */);
}

//
// View commands
//

type DecoratedViewCommand = Omit<GlobalCommandInfo, "menus"> & {
  group?: string;
  when?: When.Clause;
};

export function View(metadata: Metadata) {
  return makeCommands(metadata, true /* staticMethod */, makeViewCommand);
}

export function ViewCommand(command: DecoratedViewCommand) {
  return addCommand(command, ViewCommand.name, true /* staticMethod */);
}

//
// View item commands
//

type ViewItemCommandInfo = Omit<BaseCommand, "title" | "command"> & {
  title: string;

  command?: string;
  group?: string;
  when?: When.Clause;
};

export function ViewItem(metadata?: Metadata) {
  return makeCommands(metadata, false /* staticMethod */, makeViewItemCommand);
}

export function ViewItemCommand(command: ViewItemCommandInfo) {
  return addCommand(command, ViewItemCommand.name, false /* staticMethod */);
}

//
// Comment
//

type CommentCommandInfo = Omit<BaseCommand, "command"> & {
  command?: string;
  group?: string;
  menu:
    | typeof Menu.COMMENT_TITLE
    | typeof Menu.COMMENT_CONTEXT
    | typeof Menu.COMMENT_THREAD_COMMENT_CONTEXT;
  when?: When.Clause;
};

export function Comment(metadata: Metadata) {
  return makeCommands(metadata, false /* staticMethod */, makeCommentCommand);
}

export function CommentCommand(command: CommentCommandInfo) {
  return addCommand(command, CommentCommand.name, false /* staticMethod */);
}

//
// Comment thread
//

type CommentThreadCommandInfo = Omit<BaseCommand, "command"> & {
  command?: string;
  menu?:
    | typeof Menu.COMMENT_THREAD_ADDITIONAL_ACTIONS
    | typeof Menu.COMMENT_THREAD_TITLE
    | typeof Menu.COMMENT_THREAD_CONTEXT
    | typeof Menu.COMMENT_THREAD_TITLE_CONTEXT;
  group?: string;
  when?: When.Clause;
};
export function CommentThread(metadata?: Metadata) {
  return makeCommands(metadata, false /* staticMethod */, makeCommentThreadCommand);
}

export function CommentThreadCommand(command: CommentThreadCommandInfo) {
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
    ...allCommands.map((command) => registerCommand(command.command, command.callback)),
  );
}

/**
 * Generate contribute `contributes.commands` and `contributes.menus` section of package.json
 * manifest
 */
export function generatePackageJson() {
  allCommands.sort((c1, c2) => defaultCompare(c1.command, c2.command));
  const commands = allCommands.map((command) => ({
    ...pick(command, "category", "command", "title"),
    enablement: command.enablement ? command.enablement.toString() : undefined,
    icon: command.icon
      ? command.icon instanceof Icon
        ? command.icon.label
        : command.icon instanceof ResourceIcon
          ? command.icon.path
          : command.icon
      : undefined,
  }));
  const commandPallete = allCommands
    .filter(
      (command) => command.commandPallete !== undefined && !When.isTrue(command.commandPallete),
    )
    .map((command) => ({
      command: command.command,
      when: String(command.commandPallete!),
    }));

  const menus: Record<string, { command: string; group?: string; when?: string }[]> = {
    commandPallete,
  };
  for (const command of allCommands) {
    if (command.menus)
      for (const [menu, item] of objectEntries(command.menus as Required<typeof command.menus>)) {
        if (!(menu in menus)) menus[menu] = [];
        menus[menu].push({
          command: command.command,
          ...item,
          group: determineGroup(command, menu, item),
          when: !item.when || When.isTrue(item.when) ? undefined : item.when.toString(),
        });
      }
  }
  return { commands, menus: sortObjectKeys(menus) };
}

//
//
// Implementation
//
//

const COMMENT_THREAD_BACK_REFERENCE = Symbol(
  "qcfg-js-vscode/commands/comment-thread-back-reference",
);

/** Store class's static metdata needed for commands */
const METADATA = Symbol("qcfg-js-vscode/commands/metadata");

/** Store counter for ordering commands inside menu */
const COUNTER = Symbol("qcfg-js-vscode/commands/counter");

/** Used for storing command info */
const COMMAND = Symbol("qcfg-js-vscode/commands/command");

/** Store name of decorator used for storing comman info */
const DECORATOR_NAME = Symbol("qcfg-js-vscode/commands/decorator-name");

type Menu = ValueOf<typeof Menu>;

interface MakeCommandArgs<C> {
  command: C;
  metadata: Metadata;
  constructor: Function;
  className: string;
  methodName: string;
  method: Function;
  counter: number;
  decoratorName?: string;
}

const allCommands: Command[] = [];

function defineCommands(...commands: Command[]) {
  allCommands.push(...commands);
}

function determineGroup(command: Command, menu: Menu, item: MenuItem) {
  if (item.group === null) return undefined;
  if (item.group) return item.group;
  if (!command.icon) return undefined;

  switch (menu) {
    case Menu.VIEW_TITLE:
    case Menu.EDITOR_TITLE:
      return Group.NAVIGATION;
    case Menu.VIEW_ITEM_CONTEXT:
      return Group.INLINE;
    default:
      return undefined;
  }
}

/**
 * Add order number to a group name if not specified.
 *
 * See https://code.visualstudio.com/api/references/contribution-points#Sorting-inside-groups
 */
function addGroupOrder(group: string | undefined, counter: number) {
  return group?.includes("@") ? group : (group ?? "") + "@" + String(counter);
}

function assertCommandPrefix(metadata: Metadata) {
  assertNotNull(metadata.commandPrefix, "Must define commandPrefix command metadata");
  return metadata.commandPrefix;
}

function assertCommentControllerId(metadata: Metadata) {
  assertNotNull(metadata.commentControlledId, "Must define commentControllerId command metadata");
  return metadata.commentControlledId;
}

function assertViewId(metadata: Metadata) {
  assertNotNull(metadata.viewId, "Must define viewId command metadata");
  return metadata.viewId;
}

function assertDecorator(expectedName: string, decoratorName: string | undefined) {
  assert(
    decoratorName === expectedName,
    `Method was decorated with ${decoratorName}, expected ${expectedName}`,
  );
}

function commonCommand(
  command: Pick<Command, "title" | "icon" | "category" | "enablement">,
  metadata: Metadata | undefined,
) {
  return {
    category: command.category ?? metadata?.category,
    ...pick(command, "title", "icon", "enablement"),
  };
}

function wrapStaticMethod(method: Function, constructor: Function) {
  return method.bind(constructor) as AnyFunction;
}

function wrapInstanceMethod(method: Function) {
  assert(method.length == 0, "Instance method must have no arguments");
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return (item: any) => method.call(item);
}

function commandName(metadata: Metadata, methodName: string) {
  const words: string[] = [assertCommandPrefix(metadata)];
  const suffix = metadata.commandSuffix;
  if (suffix) words.push(suffix);
  words.push(methodName);
  return words.join(".");
}

function addCommand<C>(command: C, decoratorName: string, staticMethod: boolean) {
  return (target: any, methodName: string, descriptor: PropertyDescriptor) => {
    // target will be constructor for static methods and prototype for non-static
    if (staticMethod)
      assert(
        target instanceof Function,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        `${target.constructor.name}.${methodName} must be static`,
      );
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    else assert(!(target instanceof Function), `${target.name}.${methodName} must not be static`);

    const method = descriptor.value as Function & {
      [COMMAND]?: typeof command;
      [DECORATOR_NAME]?: string;
    };
    assertInstanceOf(method, Function);
    method[COMMAND] = command;
    method[DECORATOR_NAME] = decoratorName;
  };
}

function makeCommands<C>(
  metadata: Metadata | undefined,
  staticMethod: boolean,
  makeFn: (args: MakeCommandArgs<C>) => Command,
) {
  return (target: any) => {
    const constructor = target as Function & {
      [METADATA]?: Metadata;
      prototype: Function;
      [COUNTER]?: number;
      [methodName: string]: Function & { [COMMAND]?: Command };
    };
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const baseConstructor = Object.getPrototypeOf(constructor.prototype)?.constructor;
    metadata = { ...(baseConstructor ? getMetadata(baseConstructor) : undefined), ...metadata };
    constructor[METADATA] = metadata;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const methodObj = staticMethod ? constructor : constructor.prototype;
    let numMethods = 0;
    const className = constructor.name;
    for (const methodName of Object.getOwnPropertyNames(methodObj)) {
      const descriptor = Object.getOwnPropertyDescriptor(methodObj, methodName)!;
      const method = descriptor.value as
        | undefined
        | (Function & { [COMMAND]?: Command; [DECORATOR_NAME]?: string });
      if (!method) continue;
      const decCommand = method[COMMAND];
      const decoratorName = method[DECORATOR_NAME];
      if (!decCommand) continue;

      assert(typeof method === "function", "Not a method");

      /**
       * This counts accross class hierarchies, to make sure that subclass's commands will be
       * ordered after superclass's
       */
      let counter = constructor[COUNTER];
      if (counter === undefined) counter = 0;
      else counter++;
      constructor[COUNTER] = counter;

      try {
        defineCommands(
          makeFn({
            command: decCommand as C,
            metadata,
            constructor,
            className,
            methodName,
            method,
            counter,
            decoratorName,
          }),
        );
      } catch (err) {
        const qualName = `${className}.${methodName}`;
        throw CommandsError.wrap(err, `Can not define command for ${qualName}`);
      }
      numMethods++;
    }
    assert(numMethods > 0, `No commands defined in ${className}`);
  };
}

function makeViewItemCommand({
  command,
  metadata,
  className,
  method,
  methodName,
  counter,
  decoratorName,
}: MakeCommandArgs<ViewItemCommandInfo>): Command {
  const menuWhen = When.and(
    When.view.equals(assertViewId(metadata)),
    metadata.viewItemId ? When.viewItem.equals(metadata.viewItemId) : When.True,
    metadata.when ?? When.True,
  );
  assertDecorator(ViewItemCommand.name, decoratorName);
  return {
    ...commonCommand(command, metadata),
    command:
      command.command ??
      [
        assertCommandPrefix(metadata),
        metadata.viewItemId ?? lowerCaseFirstLetter(className),
        methodName,
      ].join("."),
    callback: wrapInstanceMethod(method),
    commandPallete: false,
    menus: {
      [Menu.VIEW_ITEM_CONTEXT]: {
        group: addGroupOrder(
          command.group ?? (command.icon !== undefined ? Group.INLINE : "menu"),
          counter,
        ),
        when: When.and(menuWhen, command.when ?? When.True),
      },
    },
  };
}

function makeCommentCommand({
  command,
  metadata,
  method,
  methodName,
  counter,
  decoratorName,
}: MakeCommandArgs<CommentCommandInfo>): Command {
  assertDecorator(CommentCommand.name, decoratorName);
  return {
    ...commonCommand(command, metadata),
    command: command.command ?? [assertCommandPrefix(metadata), "comment", methodName].join("."),
    callback: wrapInstanceMethod(method),
    commandPallete: false,
    menus: {
      [command.menu]: {
        group: addGroupOrder(
          command.group ?? (command.icon !== undefined ? "inline" : undefined),
          counter,
        ),
        when: When.and(
          When.commentController.equals(assertCommentControllerId(metadata)),
          command.when ?? When.True,
        ),
      },
    },
  };
}

function makeGlobalCommand({
  command,
  metadata,
  constructor,
  method,
  methodName,
  decoratorName,
}: MakeCommandArgs<GlobalCommandInfo>): Command {
  assertDecorator(GlobalCommand.name, decoratorName);
  return {
    ...commonCommand(command, metadata),
    ...pick(command, "commandPallete", "menus"),
    command: command.command ?? commandName(metadata, methodName),
    callback: wrapStaticMethod(method, constructor),
  };
}

function makeViewCommand({
  command,
  constructor,
  metadata,
  methodName,
  method,
  counter,
  decoratorName,
}: MakeCommandArgs<DecoratedViewCommand>): Command {
  assertDecorator(ViewCommand.name, decoratorName);
  const group = command.group ?? (command.icon ? "navigation" : "_default");
  const when = When.and(When.view.equals(assertViewId(metadata)), command.when ?? When.True);
  return {
    ...commonCommand(command, metadata),
    command: command.command ?? commandName(metadata, methodName),
    commandPallete: command.commandPallete ?? metadata.commandPallete ?? false,
    menus: {
      [Menu.VIEW_TITLE]: {
        group: addGroupOrder(group, counter),
        when: when,
      },
    },
    callback: wrapStaticMethod(method, constructor),
  };
}

function makeCommentThreadCommand({
  command,
  metadata,
  methodName,
  method,
  counter,
  decoratorName,
}: MakeCommandArgs<CommentThreadCommandInfo>): Command {
  assertDecorator(CommentThreadCommand.name, decoratorName);
  const menus = {
    [command.menu ?? (command.icon ? Menu.COMMENT_THREAD_TITLE : Menu.COMMENT_THREAD_CONTEXT)]: {
      // if group is given and has '@' in it then just use it
      // otherwise append method counter
      group: addGroupOrder(command.group, counter),
      when: When.and(
        When.commentController.equals(assertCommentControllerId(metadata)),
        command.when ?? When.True,
        metadata.when ?? When.True,
      ),
    },
  };

  return {
    ...commonCommand(command, metadata),
    command:
      command.command ?? [assertCommandPrefix(metadata), "commentThread", methodName].join("."),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument
    callback: (item) => method.call(commentThreadGetBackReference(item)),
    commandPallete: false,
    menus,
  };
}
