/**
 * @file Infrastructure for declaring and defining VScode commands using decorators
 */
import { Dataclass, type DataclassParams } from "@sergei-dyshel/typescript";
import { defaultCompare } from "@sergei-dyshel/typescript/array";
import {
  LoggableError,
  assert,
  assertInstanceOf,
  assertNotNull,
} from "@sergei-dyshel/typescript/error";
import { objectEntries, pick, sortObjectKeys } from "@sergei-dyshel/typescript/object";
import { lowerCaseFirstLetter, upperCaseFirstLetter } from "@sergei-dyshel/typescript/string";
import type { AnyFunction, ValueOf } from "@sergei-dyshel/typescript/types";
import { registerCommand } from "@sergei-dyshel/vscode/error-handling";
import type * as vscode from "vscode";
import { ExtensionContext } from "./extension-context";
import { Icon, ResourceIcon } from "./icon";
import { When } from "./when";

// REFACTOR: move this file to library, add function to set prefix

/** Symbol to store class's static metdata needed for commands */
export const METADATA = Symbol("qcfg-js-vscode/commands/metadata");

/** Used for storing counter for ordering commands inside menu */
const COUNTER = Symbol("qcfg-js-vscode/commands/counter");

/** Used for storing command info */
const COMMAND = Symbol("qcfg-js-vscode/commands/command");

type Menu = ValueOf<typeof Menu>;

let globalCategory: string | undefined;

/**
 * Set default value for {@link Command.category}
 *
 * Must run before {@link generatePackageJson}.
 */
export function setCategory(category: string) {
  assert(!globalCategory, "Must set global category only once");
  globalCategory = category;
}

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

  COMMENT_TITLE: "comments/comment/title",
  COMMENT_CONTEXT: "comments/comment/context",
  COMMENT_THREAD_CONTEXT: "comments/commentThread/context",
  COMMENT_THREAD_TITLE: "comments/commentThread/title",
  COMMENT_THREAD_TITLE_CONTEXT: "comments/commentThread/title/context",
  COMMENT_THREAD_COMMENT_CONTEXT: "comments/commentThread/comment/context",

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
  COMMENT_THREAD_ADDITIONAL_ACTIONS: "comments/commentThread/additionalActions",
  LINE_NUMBER_CONTEXT: "editor/lineNumber/context",
  MULTI_EDITOR_RESOURCE_TITLE: "multiDiffEditor/resource/title",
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

export interface BaseCommand {
  command: string;
  title: string;
  icon?: Icon | ResourceIcon;
}

interface Command extends BaseCommand {
  /**
   * Category string by which the command is grouped in the UI.
   *
   * Prepended to title for command pallete but not in menus. Overrides global category set with
   * {@link setCategory}.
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

// REFACTOR: remove this and instead store counter inside class
export function OrderedGroup(group = "") {
  let cnt = 0;
  return () => `${group}@${cnt++}`;
}

class CommandsMetadataError extends LoggableError {}

export function getMetadata(constructor: any): Metadata {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
  const metadata = constructor[METADATA];
  if (!metadata) return Metadata.empty;
  assertInstanceOf(
    metadata,
    Metadata,
    "Command metadata must be instance of CommandMetadata class",
  );
  return metadata;
}

export class Metadata extends Dataclass {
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
   *
   * May be defined for all ${@link Basic} classes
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

  static empty = Metadata.create({});

  getCommandPrefix() {
    assertNotNull(this.commandPrefix, "Must define commandPrefix command metadata");
    return this.commandPrefix;
  }

  getCommentControllerId() {
    assertNotNull(this.commentControlledId, "Must define commentControllerId command metadata");
    return this.commentControlledId;
  }

  getViewId() {
    assertNotNull(this.viewId, "Must define viewId command metadata");
    return this.viewId;
  }
}

export function makeMetadata(metadata: DataclassParams<Metadata>) {
  return Metadata.create(metadata);
}

/** Inherit metadata from another class. */
export function inheritMetadata(
  base: Function & { prototype: any },
  metadata?: DataclassParams<Metadata>,
) {
  const baseMetadata = getMetadata(base);
  return makeMetadata({ ...baseMetadata, ...metadata });
}

function wrapDecorator(
  decoratorName: string,
  decorator: (args: {
    constructor: any;
    className: string;
    method: Function;
    methodName: string;
    counter: number;
    callback: (item: any) => any;
  }) => void,
) {
  return (prototype: any, property: string, descriptor: PropertyDescriptor) => {
    assert(
      typeof descriptor.value === "function",
      `${decoratorName} can only be applied to methods methods`,
    );
    const func = descriptor.value as Function;
    assert(func.length == 0, `'${decoratorName}' can only be applied to methods without arguments`);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const constructor = prototype.constructor as { name: string; [COUNTER]?: number };

    let counter = constructor[COUNTER];
    if (counter === undefined) counter = 0;
    else counter++;
    constructor[COUNTER] = counter;

    const className: string = constructor.name;
    const methodName = property;
    try {
      decorator({
        constructor,
        className,
        methodName,
        method: descriptor.value as Function,
        counter,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        callback: (item: any) => (descriptor.value as Function).call(item),
      });
    } catch (err) {
      throw CommandsMetadataError.wrap(err, `Can not define command on ${className}.${methodName}`);
    }
  };
}

export function ViewItemCommand({
  command,
  title,
  icon,
  group,
  when,
}: Omit<BaseCommand, "title" | "command"> & {
  command?: string;
  title?: string;
  group?: string;
  when?: When.Clause;
}) {
  const decoratorName = ViewItemCommand.name;
  return wrapDecorator(decoratorName, (args) => {
    const metadata = getMetadata(args.constructor);

    const menuWhen = When.and(
      When.view.equals(metadata.getViewId()),
      metadata.viewItemId ? When.viewItem.equals(metadata.viewItemId) : When.True,
      metadata.when ?? When.True,
    );
    defineCommands({
      command:
        command ??
        [
          metadata.getCommandPrefix(),
          metadata.viewItemId ?? lowerCaseFirstLetter(args.className),
          args.methodName,
        ].join("."),
      title: title ?? upperCaseFirstLetter(args.methodName),
      icon,
      callback: args.callback,
      commandPallete: false,
      menus: {
        [Menu.VIEW_ITEM_CONTEXT]: {
          group: addGroupOrder(group ?? (icon !== undefined ? Group.INLINE : "menu"), args.counter),
          when: When.and(menuWhen, when ?? When.True),
        },
      },
    });
  });
}

export function CommentCommand({
  command,
  title,
  icon,
  group,
  menu,
  when,
}: Omit<BaseCommand, "command"> & {
  command?: string;
  group?: string;
  menu:
    | typeof Menu.COMMENT_TITLE
    | typeof Menu.COMMENT_CONTEXT
    | typeof Menu.COMMENT_THREAD_COMMENT_CONTEXT;
  when?: When.Clause;
}) {
  return wrapDecorator(CommentCommand.name, (args) => {
    const metadata = getMetadata(args.constructor);
    defineCommands({
      command: command ?? [metadata.getCommandPrefix(), "comment", args.methodName].join("."),
      title,
      icon,
      callback: args.callback,
      commandPallete: false,
      menus: {
        [menu]: {
          group: addGroupOrder(group ?? (icon !== undefined ? "inline" : undefined), args.counter),
          when: When.and(
            When.commentController.equals(metadata.getCommentControllerId()),
            when ?? When.True,
          ),
        },
      },
    });
  });
}

type DecoratingCommand = Omit<Command, "callback" | "command"> & { command?: string };

export abstract class Basic {
  /**
   * Main decorator API, to be overriden for other kinds of commands
   *
   * The command type should be the same as in {@link Basic.processCommand}
   */
  static command(command: DecoratingCommand) {
    return Basic.addCommand(command);
  }

  /**
   * Convert command added in {@link Basic.command} to proper type.
   *
   * Should be overriden for different kinds of commands.
   */
  protected processCommand(command: any, _counter: number): DecoratingCommand {
    return command as DecoratingCommand;
  }

  protected static addCommand(command: DecoratingCommand | DecoratedViewCommand) {
    return (prototype: any, methodName: string, _: PropertyDescriptor) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const method = prototype[methodName] as Function & { [COMMAND]?: typeof command };
      assertInstanceOf(method, Function);
      method[COMMAND] = command;
    };
  }

  /** For logging, error messages etc. */
  protected get className() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return (this as any).constructor.name as string;
  }

  protected commandName(methodName: string) {
    const metadata = getMetadata(this.constructor);
    const words: string[] = [metadata.getCommandPrefix()];
    const suffix = metadata.commandSuffix;
    if (suffix) words.push(suffix);
    words.push(methodName);
    return words.join(".");
  }

  constructor() {
    let counter = 0;
    const prototype = Object.getPrototypeOf(this) as Record<
      string,
      Function & { [COMMAND]?: Command }
    >;
    for (const methodName of Object.getOwnPropertyNames(prototype)) {
      const method = prototype[methodName];
      const metadata = method[COMMAND];
      if (!metadata) continue;
      const qualName = `${this.className}.${methodName}`;
      assert(typeof method === "function", `Expected ${qualName} to be function`);

      const command = this.processCommand(metadata, counter++);
      const callback = method.bind(this) as () => any;

      try {
        defineCommands({
          ...command,
          command: command.command ?? this.commandName(methodName),
          callback,
        });
      } catch (err) {
        throw CommandsMetadataError.wrap(
          err,
          `Can not define command for ${this.constructor.name}.${methodName}`,
        );
      }
    }
  }
}

type DecoratedViewCommand = Omit<DecoratingCommand, "menus"> & {
  group?: string;
  when?: When.Clause;
};

export class View extends Basic {
  static override command(command: DecoratedViewCommand) {
    return Basic.addCommand(command);
  }

  protected override processCommand(command: DecoratedViewCommand, counter: number) {
    const metadata = getMetadata(this.constructor);
    const group = command.group ?? (command.icon ? "navigation" : "_default");
    const when = When.and(When.view.equals(metadata.getViewId()), command.when ?? When.True);
    return {
      ...command,
      commandPallete: command.commandPallete ?? metadata.commandPallete ?? false,
      menus: {
        [Menu.VIEW_TITLE]: {
          group: addGroupOrder(group, counter),
          when: when,
        },
      },
    };
  }
}

const allCommands: Command[] = [];

function defineCommands(...commands: Command[]) {
  allCommands.push(...commands);
}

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
 *
 * All configuration (e.g. {@link setCategory} must happen before it's called.
 */
export function generatePackageJson() {
  allCommands.sort((c1, c2) => defaultCompare(c1.command, c2.command));
  const commands = allCommands.map((command) => ({
    category: command.category ?? globalCategory,
    ...pick(command, "command", "title"),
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

const COMMENT_THREAD_BACK_REFERENCE = Symbol(
  "qcfg-js-vscode/commands/comment-thread-back-reference",
);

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

export function CommentThreadCommand({
  command,
  icon,
  title,
  when,
  menu,
  group,
}: Omit<BaseCommand, "command"> & {
  command?: string;
  menu?:
    | typeof Menu.COMMENT_THREAD_ADDITIONAL_ACTIONS
    | typeof Menu.COMMENT_THREAD_TITLE
    | typeof Menu.COMMENT_THREAD_CONTEXT
    | typeof Menu.COMMENT_THREAD_TITLE_CONTEXT;
  group?: string;
  when?: When.Clause;
}) {
  return wrapDecorator(CommentThreadCommand.name, (args) => {
    const metadata = getMetadata(args.constructor);

    const menus = {
      [menu ?? (icon ? Menu.COMMENT_THREAD_TITLE : Menu.COMMENT_THREAD_CONTEXT)]: {
        // if group is given and has '@' in it then just use it
        // otherwise append method counter
        group: addGroupOrder(group, args.counter),
        when: When.and(
          When.commentController.equals(metadata.getCommentControllerId()),
          when ?? When.True,
          metadata.when ?? When.True,
        ),
      },
    };

    defineCommands({
      command: command ?? [metadata.getCommandPrefix(), "commentThread", args.methodName].join("."),
      title,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument
      callback: (item) => args.method.call(commentThreadGetBackReference(item)),
      commandPallete: false,
      icon,
      menus,
    });
  });
}
