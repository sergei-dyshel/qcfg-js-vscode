import { InstanceLogger, type Logger, ModuleLogger } from "@sergei-dyshel/node/logging";
import { DisposableContainer } from "@sergei-dyshel/typescript";
import { arrayFindDuplicates, mapAsync, normalizeArray } from "@sergei-dyshel/typescript/array";
import { enumUtil } from "@sergei-dyshel/typescript/enum";
import {
  assert,
  AssertionError,
  assertNotNull,
  LoggableError,
} from "@sergei-dyshel/typescript/error";
import { objectGetOrSetProperty, omitUndefinedValues } from "@sergei-dyshel/typescript/object";
import type { Arrayable, Awaitable, WithRequired } from "@sergei-dyshel/typescript/types";
import {
  type CancellationToken,
  type Command,
  type DataTransfer,
  DataTransferItem,
  EventEmitter,
  type FileDecoration,
  type MarkdownString,
  type TreeCheckboxChangeEvent,
  type TreeDataProvider,
  type TreeDragAndDropController,
  TreeItem,
  TreeItemCheckboxState,
  TreeItemCollapsibleState,
  type TreeView,
  type TreeViewOptions,
  type TreeViewSelectionChangeEvent,
  type Uri,
  window,
} from "vscode";
import { libraryLogger } from "./common";
import { listen, reportErrorsAndRethrow, reportErrorsNoRethrow } from "./error-handling";
import { Commands } from "./namespaces/commands";
import { URI } from "./uri";

const logger = new ModuleLogger({ parent: libraryLogger });

/**
 * Interface that every tree item must implement
 *
 * For better type safety can be parametrized by node type (but not required).
 */
export interface TreeNode {
  /** Same as {@link TreeDataProvider.getChildren} */
  getChildren?(): Awaitable<TreeNode[]> | undefined;
  /**
   * Same as {@link TreeDataProvider.getTreeItem}
   *
   * If {@link TreeItem.checkboxState} is not provided, {@link TreeNode.getChecked} will be called
   * too.
   */
  getTreeItem(): Awaitable<TreeItem>;
  /** Called when node is selected */
  onSelected?(): void;

  /**
   * Provide checkbox state when note (TreeItem) is created/updated.
   *
   * NOTE: Only called if {@link TreeItem.checkboxState} is not defined by
   * {@link TreeNode.getTreeItem getTreeItem}.
   */
  getChecked?(): Awaitable<boolean>;
  /** Called when user changes checkbox state (but not on programmatic changes). */
  onChecked?(checked: boolean): void;

  /** Called when node starts dragging, returns whether node can be dragged */
  onDrag?(): boolean;
  /**
   * Called when dropping another node from same tree
   *
   * NOTE: dropping other items is not supported
   */
  onDrop?(source: TreeNode): void | Promise<void>;
  /** @returns Object where keys are decoration names provided in {@link Tree.createView} */
  getDecorations?(): Tree.Decorations | undefined;
  /**
   * When parent node provides {@link TreeItem.resourceUri}, construct this node's resourceUri by
   * appending these segments to path.
   *
   * NOTE: when the node's own {@link TreeItem.resourceUri} is set, the segments are appended to it;
   * otherwise they are appended to the parent node's resourceUri (which must then be defined).
   */
  // REFACTOR: make this a property
  getUriPathSegments?(): Arrayable<string>;
  /**
   * Provide tooltip/command later when ${@link Tree.getTreeItem} returned tree item without them.
   *
   * See {@link TreeDataProvider.resolveTreeItem} for further explanation.
   */
  resolveTreeItem?(): Awaitable<{
    tooltip?: string | MarkdownString;
    command?: Command;
  }>;

  onExpanded?(): void;
  onCollapsed?(): void;
}

interface StaticTreeNodeParams {
  treeItem: TreeItem;
  children?: TreeNode[];
  pathSegments?: Arrayable<string>;
  decorations?: Tree.Decorations;
}

/**
 * Convenience class to quickly define TreeNode that never changes by providing all callback's
 * results as parameters.
 *
 * NODE: for node with checkboxes use {@link StaticCheckBoxTreeNode}
 */
export class StaticTreeNode implements TreeNode {
  readonly treeItem: TreeItem;
  readonly children?: TreeNode[];
  readonly pathSegments?: Arrayable<string>;

  getChecked?: TreeNode["getChecked"];
  getChildren?: TreeNode["getChildren"];
  getDecorations?: TreeNode["getDecorations"];

  constructor(params: StaticTreeNodeParams) {
    this.treeItem = params.treeItem;
    this.pathSegments = params.pathSegments;
    if (params.children) {
      this.children = params.children;
      this.getChildren = function (this: StaticTreeNode) {
        return this.children;
      };
    }
    if (params.decorations) {
      this.getDecorations = function (this: StaticTreeNode) {
        return params.decorations;
      };
    }
  }

  getTreeItem() {
    return this.treeItem;
  }

  getUriPathSegments() {
    return this.pathSegments;
  }
}

/**
 * Like {@link StaticTreeNode} but with checkbox.
 */
export class StaticCheckBoxTreeNode extends StaticTreeNode {
  onChecked: TreeNode["onChecked"];

  constructor(params: StaticTreeNodeParams & { checked: boolean } & Pick<TreeNode, "onChecked">) {
    super(params);
    this.checked = params.checked;
    this.onChecked = params.onChecked;
  }

  /**
   * Property to use for programmatically changing checkbox state.
   *
   * {@link StaticCheckBoxTreeNode.onChecked} callback is not called.
   */
  get checked() {
    return this.treeItem.checkboxState === TreeItemCheckboxState.Checked;
  }

  set checked(state: boolean) {
    this.treeItem.checkboxState = state
      ? TreeItemCheckboxState.Checked
      : TreeItemCheckboxState.Unchecked;
  }
}

// REFACTOR: move to Tree
export function newTreeItem(
  params: (WithRequired<TreeItem, "label"> | WithRequired<TreeItem, "resourceUri">) & {
    /** Shortcut for setting {@link TreeItem.collapsibleState} */
    expanded?: boolean;
  },
) {
  const treeItem = params.label ? new TreeItem(params.label) : new TreeItem(params.resourceUri!);
  treeItem.id = params.id;
  treeItem.resourceUri = params.resourceUri;
  treeItem.command = params.command;
  treeItem.iconPath = params.iconPath;
  treeItem.checkboxState = params.checkboxState;
  treeItem.tooltip = params.tooltip;
  treeItem.description = params.description;
  treeItem.contextValue = params.contextValue;
  treeItem.collapsibleState =
    params.expanded !== undefined
      ? params.expanded
        ? TreeItemCollapsibleState.Expanded
        : TreeItemCollapsibleState.Collapsed
      : params.collapsibleState;
  return treeItem;
}

/**
 * Group of checkbox tree nodes where only one of them can be checked at the same time.
 */
export class RadioBoxGroup<T extends TreeNode> {
  readonly nodes: T[] = [];

  private checked_: T;

  /**
   * @param checked Initially checked node, by default first one.
   */
  constructor(nodes: T[], checked?: T) {
    assert(nodes.length > 0, "RadioBoxGroup created with no nodes");
    this.checked_ = checked ?? nodes[0];
    assert(nodes.includes(this.checked_), "Default checked nodoe is not in the list");
    for (const node of nodes) this.add(node);
  }

  get checked() {
    return this.checked_;
  }

  set checked(node: T) {
    assert(this.nodes.includes(node), "Trying to check node that is not in the list");
    if (this.checked === node) return;
    const prev = this.checked;
    this.checked_ = node;

    // update will call getChecked which will provide updated value
    Tree.dataChanged(prev);
    Tree.dataChanged(node);
  }

  /**
   * Called when currently checked item changes.
   *
   * To be overriden in subclasses.
   */
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  onChecked(_node: T) {}

  private add(node: T) {
    this.nodes.push(node);
    assert(node.onChecked === undefined, "Should not define onChecked callback on RadioBoxNode");
    assert(node.getChecked === undefined, "Should not define getChecked callback on RadioBoxNode");

    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const group = this;
    node.getChecked = function (this: T) {
      return group.checked == this;
    };
    node.onChecked = function (this: T, checked: boolean) {
      if (this === group.checked) {
        // if user tried to uncheck currently checked node, check it back by emitting changed event
        if (!checked) Tree.dataChanged(this);
      } else {
        group.checked = this;
        group.onChecked(this);
      }
    };
  }
}

/**
 * Integration of {@link TreeNode} with VScode's APIs ({@link TreeDataProvider} and
 * ${@link TreeDragAndDropController}).
 *
 * @template T Optional type which can be union of all node types used in the tree. NOTE: since
 *   TreeNode is not templated, there is no type-checking for that.}
 */
export class Tree<T extends TreeNode = TreeNode>
  extends DisposableContainer
  implements TreeDataProvider<T>, TreeDragAndDropController<T>
{
  logger!: Logger;

  /** Initialized with {@link Tree.createView } */
  treeView!: TreeView<T>;
  viewId!: string;

  // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
  private readonly onChangeEmitter = new EventEmitter<T | T[] | undefined | void>();
  private data: T[] = [];
  private promise?: Promise<T[]>;

  private readonly decorationChangeEmitter = new EventEmitter<Uri | Uri[] | undefined>();

  /** Remember collapsible stats of each node by its id (see {@link treeItemId)}) */
  private readonly collapsibleState = new Map<string, TreeItemCollapsibleState>();

  /**
   * Resource URIs of all nodes that ever existed in the tree.
   *
   * Can be used by URI-based providers to quickly check if URI belongs to the tree .
   *
   * NOTE: URIs are never removed from this set, only added to.
   */
  private readonly allUris = new Set<string>();

  async getData(): Promise<T[]> {
    if (this.promise) return await this.promise;
    return this.data;
  }

  private getDataSync(): T[] {
    if (this.promise) return [];
    return this.data;
  }

  createView(
    viewId: string,
    options?: Pick<TreeViewOptions<void>, "manageCheckboxStateManually" | "showCollapseAll"> & {
      allowDragAndDrop?: boolean;
      /**
       * List of decoration names that are returned by nodes' {@link TreeNode.getDecorations} method.
       *
       * Names must be unique across the whole view, including all types of nodes shown in it —
       * duplicates are an assertion error. Two node types decorating the same aspect therefore need
       * distinct names, e.g. `reviewStatus` on one and `revisionStatus` on the other.
       *
       * NOTE: Order does matter, for example decoration that sets the color must be listed the last
       */
      decorationNames?: readonly string[];
    },
  ) {
    this.viewId = viewId;
    this.logger = new InstanceLogger(viewId, { parent: logger });
    this.treeView = window.createTreeView<T>(viewId, {
      ...options,
      treeDataProvider: this,
      dragAndDropController: options?.allowDragAndDrop ? this : undefined,
    });
    // BUG: make event listeners disposable
    this.treeView.onDidChangeSelection(
      reportErrorsNoRethrow((event: TreeViewSelectionChangeEvent<T>) =>
        this.onDidChangeSelection(event),
      ),
    );
    this.treeView.onDidChangeCheckboxState(
      reportErrorsNoRethrow((event: TreeCheckboxChangeEvent<T>) =>
        this.onDidChangeCheckboxState(event),
      ),
    );
    listen(this.treeView.onDidCollapseElement, (event) =>
      this.updateCollapsibleState(event.element, TreeItemCollapsibleState.Collapsed),
    );
    listen(this.treeView.onDidExpandElement, (event) =>
      this.updateCollapsibleState(event.element, TreeItemCollapsibleState.Expanded),
    );
    this.registerDisposable(this.treeView);
    if (options?.decorationNames) {
      const dups = arrayFindDuplicates(options.decorationNames);
      assert(dups.length === 0, `Duplicate decoration names: ${dups.join(", ")}`);
      this.registerDisposable(
        ...options.decorationNames.map((name) =>
          window.registerFileDecorationProvider({
            onDidChangeFileDecorations: this.decorationChangeEmitter.event,
            provideFileDecoration: reportErrorsAndRethrow((uri: Uri, _token: CancellationToken) => {
              /**
               * Decoration providers are global, i.e. each provider gets called for each URI. Use
               * cached set of URIs for quick filtering.
               */
              if (!this.allUris.has(uri.toString())) return;

              const node = this.findNodeByUri(uri);
              if (!node) return;

              const metadata = this.getMetadata(node);
              if (!metadata.decorations && node.getDecorations) {
                metadata.decorations = node.getDecorations() ?? {};
                for (const name in metadata.decorations)
                  assert(
                    options.decorationNames!.includes(name),
                    `Unknown decoration name ${name}`,
                    node,
                  );
              }
              if (metadata.decorations) return metadata.decorations[name];
              return;
            }),
          }),
        ),
      );
    }
    return this;
  }

  // OPTIMIZE: : go over all Tree.setData uses and add recursive = false where possible
  setData(data: T[], recursive?: boolean): void;
  setData(data: Promise<T[]>, recursive?: boolean): Promise<void>;
  async setData(data: Awaitable<T[]>, recursive = true) {
    this.data.forEach((node) => this.clearMetadata(node, recursive));
    this.onChangeEmitter.fire(undefined);
    if (data instanceof Promise) {
      this.promise = data;
      try {
        this.data = await data;
      } finally {
        this.promise = undefined;
      }
    } else {
      this.data = data;
    }
  }

  async expandAll(levels?: number) {
    await mapAsync(this.data, async (node) =>
      this.treeView.reveal(node, { expand: levels ?? true }),
    );
  }

  // OPTIMIZE: go over all Tree.dataChanged uese and add recursive = false where possible
  dataChanged(node?: T | T[], recursive = true) {
    const nodes = node ? (Array.isArray(node) ? node : [node]) : this.data;
    for (const node of nodes) this.clearMetadata(node, recursive);
    this.onChangeEmitter.fire(node);
  }

  /**
   * Refresh a node from anywhere without holding its `Tree` — the tree is looked up from the node's
   * metadata. Safe to call before the node has ever been rendered: it silently does nothing.
   * Contrast {@link Tree.updateDecorations}, which asserts in that case.
   */
  static dataChanged(node: TreeNode) {
    const metadata = this.getExistingMetadataSafe(node);
    // not metadata means tree did not try to access the node yet, it's safe to skip
    if (!metadata) return;
    metadata.tree.dataChanged(node);
  }

  /**
   * Refresh a node's decorations from anywhere without holding its `Tree` — the tree is looked up
   * from the node's metadata. Asserts if the node has never been rendered (no metadata yet); call
   * only on a node the tree has already shown. Contrast {@link Tree.dataChanged}, which is a no-op
   * in that case.
   */
  static updateDecorations(node: TreeNode, propogateToParent = false) {
    this.getTree(node).updateDecorations(node, propogateToParent);
  }

  updateDecorations(node: T, propogateToParent = false) {
    const metadata = this.getMetadata(node);
    metadata.decorations = undefined;
    if (metadata.treeItem?.resourceUri) {
      this.decorationChangeEmitter.fire(metadata.treeItem.resourceUri);
    }
    if (propogateToParent && metadata.parent)
      this.updateDecorations(metadata.parent, propogateToParent);
  }

  private updateCollapsibleState(node: T, state: TreeItemCollapsibleState) {
    const treeItem = this.getMetadata(node).treeItem;
    assertNotNull(treeItem, "No metadata.treeItem for expanded/collapsed node", node);
    const id = treeItemId(treeItem);
    if (!id) return;
    const prevState = this.collapsibleState.get(id);
    assertNotNull(prevState, "No saved collapsible state for node", node);
    const expectedState =
      state === TreeItemCollapsibleState.Collapsed
        ? TreeItemCollapsibleState.Expanded
        : TreeItemCollapsibleState.Collapsed;
    if (prevState !== expectedState)
      logger.error(
        `Wrong previuos collapsible state on expand/collapse: expected ${collapsibleStateStr(expectedState)}, got ${collapsibleStateStr(prevState)}`,
        node,
        treeItem,
      );

    this.collapsibleState.set(id, state);

    if (state === TreeItemCollapsibleState.Expanded) {
      if (node.onExpanded) node.onExpanded();
    } else {
      if (node.onCollapsed) node.onCollapsed();
    }
  }

  *iterateNodes(root?: T): IterableIterator<T> {
    if (!root) {
      for (const root of this.getDataSync()) for (const node of this.iterateNodes(root)) yield node;
      return;
    }
    yield root;
    for (const child of this.getMetadata(root).children ?? [])
      for (const node of this.iterateNodes(child)) yield node;
  }

  findFirstNode(condition: (_: T) => boolean, root?: T) {
    for (const node of this.iterateNodes(root)) if (condition(node)) return node;
    return undefined;
  }

  /**
   * Get {@link Tree} of node, recorded in in its metadata.
   *
   * Prefer to use Tree object directly (from code context) instead of this function.
   */
  static getTree<T extends TreeNode>(node: T) {
    return this.getExistingMetadata(node).tree;
  }

  private clearMetadata(node: T, recursive: boolean) {
    const metadata = this.getMetadata(node);
    if (recursive && metadata.children)
      metadata.children.forEach((child) => this.clearMetadata(child, recursive));
    metadata.treeItem = undefined;
    metadata.children = undefined;
    metadata.decorations = undefined;
  }

  private getMetadata(node: T) {
    // the idiomatic way here is to use WeakMap
    // but embedding metadata in the node makes debugging easier
    return objectGetOrSetProperty(node, "__tree", () => new TreeNodeMetadata<T>(this));
  }

  private static getExistingMetadataSafe<T extends TreeNode>(node: T) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return (node as any).__tree as TreeNodeMetadata<T> | undefined;
  }

  private static getExistingMetadata<T extends TreeNode>(node: T) {
    const metadata = this.getExistingMetadataSafe(node);
    assertNotNull(metadata, "Node does not have metadata yet", node);
    return metadata;
  }

  /**
   * Should be used for debugging only.
   */
  static getViewItemMetadata(node: any) {
    return this.getExistingMetadataSafe(node);
  }

  private onDidChangeSelection(event: TreeViewSelectionChangeEvent<T>) {
    for (const selected of event.selection) if (selected.onSelected) selected.onSelected();
  }

  private onDidChangeCheckboxState(event: TreeCheckboxChangeEvent<T>) {
    for (const [node, state] of event.items) {
      node.onChecked?.(state === TreeItemCheckboxState.Checked);
    }
  }

  getResourceUri(node: T) {
    return this.getMetadata(node).treeItem?.resourceUri;
  }

  private findNodeByUri(uri: Uri) {
    return this.findFirstNode((node) => {
      const resourceUri = this.getMetadata(node).treeItem?.resourceUri;
      return resourceUri ? URI.equals(uri, resourceUri) : false;
    });
  }

  /**
   * Get {@link TreeItemCollapsibleState} of node.
   *
   * This state is tracked according to initial {@link TreeItem.collapsibleState} and
   * expanded/collapsed events.
   *
   * When node is not yet processed by {@link TreeDataProvider.getTreeItem} or we can not infer
   * unique ID, return `undefined`.
   */
  getCollapsibleState(node: T) {
    const treeItem = this.getMetadata(node).treeItem;
    if (!treeItem) return undefined;
    const id = treeItemId(treeItem);
    if (!id) return undefined;
    return this.collapsibleState.get(id);
  }

  /**
   * Log a trace line for a {@link TreeDataProvider} method called on the node.
   */
  private traceCall(
    node: T,
    method: keyof TreeDataProvider<T>,
    treeItem: TreeItem | undefined,
    cached?: boolean,
  ) {
    const cachedStr = cached === undefined ? "" : ` cached=${String(cached)}`;
    const msg = `${node.constructor.name}.${method}${cachedStr}`;
    if (!treeItem) {
      this.logger.trace(msg);
      return;
    }
    const label = typeof treeItem.label === "string" ? treeItem.label : treeItem.label?.label;
    this.logger.trace(
      msg,
      omitUndefinedValues({
        label,
        id: treeItem.id,
        resourceUri: treeItem.resourceUri?.toString(),
      }),
    );
  }

  /*
   * TreeDataProvider impl
   */

  // REFACTOR: go over all getTreeItem implementations and remove explicit caching
  getTreeItem(node: T) {
    return reportErrorsAndRethrow(
      async () => {
        const metadata = this.getMetadata(node);
        if (metadata.treeItem) {
          this.traceCall(node, "getTreeItem", metadata.treeItem, true /* cached */);
          return Promise.resolve(metadata.treeItem);
        }
        const treeItem = await node.getTreeItem();
        this.traceCall(node, "getTreeItem", treeItem, false /* cached */);
        // this will overwrite checkboxState if it was provided by getTreeItem
        if (node.getChecked)
          treeItem.checkboxState = (await node.getChecked())
            ? TreeItemCheckboxState.Checked
            : TreeItemCheckboxState.Unchecked;
        // if available, copy static property viewItemId from node class so that
        // commands defined with decorator would work (the "when" clause)
        if (!treeItem.contextValue) {
          // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- narrowing BaseMetadata to ViewItemMetadata
          const metadata = Commands.getMetadata(
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            (node as any)?.constructor,
          ) as Commands.ViewItemMetadata | undefined;
          if (metadata?.viewItemId) {
            assert(
              treeItem.contextValue === undefined,
              "Can not override `contextValue` when `viewItemId` is defined by tree view item class",
              treeItem,
            );
            treeItem.contextValue = metadata.viewItemId;
          }
        }

        const parentTreeItem = metadata.parent
          ? await this.getTreeItem(metadata.parent)
          : undefined;
        const pathSegments = normalizeArray(node.getUriPathSegments?.());
        if (pathSegments.length > 0) {
          if (treeItem.resourceUri) {
            treeItem.resourceUri = URI.appendPath(treeItem.resourceUri, ...pathSegments);
          } else {
            if (!metadata.parent) {
              throw new AssertionError(
                `Node only defines path segments but has no parent`,
                metadata,
                node,
              );
            }
            const parentUri = parentTreeItem?.resourceUri;
            if (!parentUri)
              throw new LoggableError(
                `Node only defines path segments but parent node does not provide resourceUri`,
                { data: [node] },
              );
            const resourceId = URI.appendPath(parentUri, ...pathSegments);
            treeItem.resourceUri = resourceId;
          }
        }

        metadata.treeItem = treeItem;

        if (treeItem.resourceUri) {
          this.allUris.add(treeItem.resourceUri.toString());
        }

        const id = treeItemId(treeItem);
        if (id) {
          const prevState = this.collapsibleState.get(id);
          /**
           * If the node was previously a leaf (based on collapsible state, not actual children),
           * then new collapsible may be valid. But if it already was non-leaf, then we can not mark
           * it as a leaf just because of collapsible state - its actual state may depend on
           * expand/collapse actions.
           *
           * The open question is: what if actually becomes a leaf, which state should we update?
           */
          if (isLeaf(prevState)) {
            this.collapsibleState.set(
              id,
              treeItem.collapsibleState ?? TreeItemCollapsibleState.None,
            );
          }
        }

        if (node.getDecorations) {
          const uri = treeItem.resourceUri;
          assertNotNull(
            uri,
            `Can not have getDecorations defined on node which doesn't provide resourceUri`,
            node,
          );
          /**
           * If node is not reachable, then we probably cleared metadata on one of its parents, and
           * decoration provider won't be able to find it anyway, so ther is not point to emit
           * change
           */
          if (this.findNodeByUri(uri)) {
            this.decorationChangeEmitter.fire(uri);
          }
        }

        return treeItem;
      },
      {
        prefix: "getTreeItem failed: ",
      },
    )();
  }

  async getChildren(node?: T): Promise<T[] | undefined> {
    if (node) {
      const metadata = this.getMetadata(node);
      this.traceCall(
        node,
        "getChildren",
        metadata.treeItem,
        metadata.children !== undefined /* cached */,
      );
      if (metadata.children) return Promise.resolve(metadata.children);
    }

    return reportErrorsNoRethrow(
      async () => {
        if (node === undefined) {
          if (this.promise) {
            this.data = await this.promise;
          }
          this.logger.trace("<root>.getChildren");
          return this.data;
        }
        const metadata = this.getMetadata(node);
        const treeItem = metadata.treeItem;
        if (treeItem) {
          assert(
            !isLeaf(treeItem.collapsibleState),
            "TreeDataProvider.getChildren callsed a node",
            treeItem,
          );
        }

        metadata.children = ((await node.getChildren?.()) ?? []) as T[];
        for (const child of metadata.children) {
          const childMetadata = this.getMetadata(child);
          childMetadata.parent = node;
          /**
           * We fire decoration change in `getTreeItem` for too but if parent metadata is cleared we
           * won't be able to find the node until `getChildren` is resolved
           */
          if (childMetadata.treeItem?.resourceUri) {
            this.decorationChangeEmitter.fire(childMetadata.treeItem.resourceUri);
          }
        }
        return metadata.children;
      },
      { prefix: "getChildren failed: " },
    )();
  }

  getParent(node: T): T | undefined {
    const metadata = this.getMetadata(node);
    this.traceCall(node, "getParent", metadata.treeItem);
    return metadata.parent;
  }

  async resolveTreeItem(treeItem: TreeItem, node: T, _: CancellationToken) {
    if (!node.resolveTreeItem) return undefined;
    const resolved = await node.resolveTreeItem();
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (!resolved) return undefined;
    treeItem.tooltip = resolved.tooltip ?? treeItem.tooltip;
    treeItem.command = resolved.command ?? treeItem.command;
    return treeItem;
  }

  get onDidChangeTreeData() {
    return this.onChangeEmitter.event;
  }

  /** TreeDragAndDropController impl */

  private get mimeType() {
    return `application/vnd.code.tree.<${this.viewId.toLowerCase()}>`;
  }

  get dropMimeTypes() {
    return [this.mimeType];
  }

  get dragMimeTypes() {
    return [this.mimeType];
  }

  handleDrag(sources: readonly T[], dataTransfer: DataTransfer, _token: CancellationToken) {
    reportErrorsNoRethrow(() => {
      assert(sources.length === 1, "Multi-select not supported");
      const node = sources[0];
      if (!node.onDrag) return;
      if (!node.onDrag()) return;
      const md = this.getMetadata(node);
      assertNotNull(md.treeItem);
      assertNotNull(md.treeItem.resourceUri, "Dragged node has no resourceUri");
      this.logger.debug(`Dragging node`, sources[0], node);
      // DataTrasfer values must be JSON objects
      dataTransfer.set(
        this.mimeType,
        new DataTransferItem(md.treeItem.resourceUri.toString(true /* skipEncoding */)),
      );
    })();
  }

  async handleDrop(target: T | undefined, dataTransfer: DataTransfer, _token: CancellationToken) {
    return reportErrorsNoRethrow(async () => {
      const dtItem = dataTransfer.get(this.mimeType);
      assertNotNull(dtItem, `No DataTransferItem for tree's MIME type`);
      const sourceUri = dtItem.value as string;
      const source = this.findFirstNode(
        (node) =>
          this.getMetadata(node).treeItem?.resourceUri?.toString(true /* skipEncoding */) ===
          sourceUri,
      );
      assertNotNull(source, "Can not find dragged node with uri", sourceUri);
      if (!target) {
        this.logger.debug(`Tree view ${this.viewId}: dropping outside`, source);
        return;
      }
      // if (source.__type === 'uri') logger.debug(`Tree view ${this.viewId}: dropping onto`, source, target);
      if (target.onDrop) {
        await target.onDrop(source);
        return;
      }
      this.logger.debug(`onDrop not implemented`, target);
    })();
  }
}

export namespace Tree {
  /**
   * Instantiate this type with elements of array provided to {@link Tree.createView}
   *
   * Example:
   *
   *     const decorationNames = ["a", "b"] as const;
   *     tree.createView("id", { decorationNames });
   *     type Decorations = Tree.Decorations<(typeof decorationNames)[number]>;
   *     class Node implements TreeNode {
   *       getDecorations(): Decorations {
   *         return { a: new FileDecoration("A"), b: undefined };
   *       }
   *     }
   */
  export type Decorations<T extends string = string> = Record<T, FileDecoration | undefined>;
}

export class TreeNodeMetadata<T extends TreeNode = TreeNode> {
  constructor(readonly tree: Tree<T>) {}
  treeItem?: TreeItem;
  children?: T[];
  parent?: T;
  decorations?: Record<string, FileDecoration | undefined> | undefined;
}

/**
 * Get unique tree item ID that vscode uses to remember decorations, collapsible state etc.
 *
 * Unlike vscode we don't use {@link TreeItem.label} as its unlikely to be unique.
 */
function treeItemId(treeItem: TreeItem) {
  return treeItem.id ?? treeItem.resourceUri?.toString(true /* skipEncoding */);
}

function collapsibleStateStr(state: TreeItemCollapsibleState) {
  return enumUtil(TreeItemCollapsibleState).getKeyOrThrow(state);
}

function isLeaf(state?: TreeItemCollapsibleState) {
  return state === TreeItemCollapsibleState.None || state === undefined;
}
