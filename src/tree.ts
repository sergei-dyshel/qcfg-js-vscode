import { InstanceLogger, type Logger, ModuleLogger } from "@sergei-dyshel/node/logging";
import { DisposableContainer } from "@sergei-dyshel/typescript";
import { arrayFindDuplicates, normalizeArray } from "@sergei-dyshel/typescript/array";
import { enumUtil } from "@sergei-dyshel/typescript/enum";
import {
  assert,
  AssertionError,
  assertNotNull,
  formatError,
  LoggableError,
} from "@sergei-dyshel/typescript/error";
import { objectGetOrSetProperty, omitUndefinedValues } from "@sergei-dyshel/typescript/object";
import type { Arrayable, Awaitable, WithRequired } from "@sergei-dyshel/typescript/types";
import { setTimeout } from "node:timers";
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
import {
  handleError,
  listen,
  reportAsyncErrors,
  reportErrorsAndRethrow,
  reportErrorsNoRethrow,
} from "./error-handling";
import { BuiltinIcon } from "./icon";
import { Commands } from "./namespaces/commands";
import { URI } from "./uri";

const logger = new ModuleLogger({ parent: libraryLogger });

/** Time without {@link TreeDataProvider} calls or fired changes after which a tree is idle. */
const IDLE_TIMEOUT_MS = 500;

/**
 * Interface that every tree item must implement
 *
 * For better type safety {@link Tree} can be parametrized by node type (but not required).
 */
export interface TreeNode {
  /** Same as {@link TreeDataProvider.getChildren} */
  getChildren?(): Awaitable<TreeNode[]> | undefined;
  /**
   * Same as {@link TreeDataProvider.getTreeItem}
   *
   * When {@link TreeNode.getChecked} is defined, its result replaces {@link TreeItem.checkboxState}.
   */
  getTreeItem(): Awaitable<TreeItem>;
  /** Called when node is selected */
  onSelected?(): void;

  /**
   * Provide the checkbox state each time the tree item is created or updated.
   *
   * The result replaces the {@link TreeItem.checkboxState} that {@link TreeNode.getTreeItem} returns.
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
   * Provide tooltip/command later when {@link Tree.getTreeItem} returned tree item without them.
   *
   * See {@link TreeDataProvider.resolveTreeItem} for further explanation.
   */
  resolveTreeItem?(): Awaitable<{
    tooltip?: string | MarkdownString;
    command?: Command;
  }>;

  /** Called when node is expanded. */
  onExpanded?(): void;

  /** Called when node is collapsed. */
  onCollapsed?(): void;
}

/** Results of the callbacks of a {@link StaticTreeNode}. */
interface StaticTreeNodeParams {
  /** Result of {@link TreeNode.getTreeItem}. */
  treeItem: TreeItem;

  /** Result of {@link TreeNode.getChildren}, for a node that has children. */
  children?: TreeNode[];

  /** Result of {@link TreeNode.getUriPathSegments}. */
  pathSegments?: Arrayable<string>;

  /** Result of {@link TreeNode.getDecorations}. */
  decorations?: Tree.Decorations;
}

/**
 * Convenience class to quickly define TreeNode that never changes by providing all callback's
 * results as parameters.
 *
 * NOTE: for node with checkboxes use {@link StaticCheckBoxTreeNode}
 */
export class StaticTreeNode implements TreeNode {
  /** Tree item that {@link StaticTreeNode.getTreeItem} returns. */
  readonly treeItem: TreeItem;

  /** Children that {@link StaticTreeNode.getChildren} returns, for a node that has children. */
  readonly children?: TreeNode[];

  /** Path segments that {@link StaticTreeNode.getUriPathSegments} returns. */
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
// eslint-disable-next-line unicorn/consistent-compound-words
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
/**
 * Create a tree item from its fields, which include a label or a resource URI.
 */
export function newTreeItem(
  params: (
    WithRequired<Partial<TreeItem>, "label"> | WithRequired<Partial<TreeItem>, "resourceUri">
  ) & {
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
    params.expanded === undefined
      ? params.collapsibleState
      : params.expanded
        ? TreeItemCollapsibleState.Expanded
        : TreeItemCollapsibleState.Collapsed;
  return treeItem;
}

/**
 * Group of checkbox tree nodes where only one of them can be checked at the same time.
 */
export class RadioBoxGroup<T extends TreeNode> {
  /** Nodes of the group. */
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

  /** Checked node of the group, set without calling {@link RadioBoxGroup.onChecked}. */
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
   * Called when currently checked item changes (but not on programmatic changes).
   *
   * To be overriden in subclasses.
   */
  // eslint-disable-next-line @typescript-eslint/no-empty-function, class-methods-use-this -- subclasses override it
  onChecked(_node: T) {}

  /**
   * Add the node to the group, which takes over the node's checkbox callbacks.
   */
  private add(node: T) {
    this.nodes.push(node);
    assert(node.onChecked === undefined, "Should not define onChecked callback on RadioBoxNode");
    assert(node.getChecked === undefined, "Should not define getChecked callback on RadioBoxNode");

    // eslint-disable-next-line @typescript-eslint/no-this-alias, unicorn/no-this-assignment -- the inner functions also need their own `this`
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
 * {@link TreeDragAndDropController}).
 *
 * @template T Optional type which can be union of all node types used in the tree. NOTE: since
 *   TreeNode is not templated, there is no type-checking for that.
 */
export class Tree<T extends TreeNode = TreeNode>
  extends DisposableContainer
  implements TreeDataProvider<T>, TreeDragAndDropController<T>
{
  /** Logger of this view, whose records carry the view ID. */
  logger!: Logger;

  /** Initialized with {@link Tree.createView } */
  treeView!: TreeView<T>;

  /** ID of the view, given to {@link Tree.createView}. */
  viewId!: string;

  /**
   * Emitter of {@link Tree.onDidChangeTreeData}.
   *
   * NOTE: fire it only through {@link Tree.queueDataChange}.
   */
  // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
  private readonly onChangeEmitter = new EventEmitter<Arrayable<T> | void>();

  /** Root nodes of the tree. */
  private data: T[] = [];

  /** Promise of the root nodes given to {@link Tree.setData}, until it resolves. */
  private promise?: Promise<T[]>;

  /** Emitter of the change event of the tree's decoration providers. */
  private readonly decorationChangeEmitter = new EventEmitter<Uri | Uri[] | undefined>();

  /** Remember collapsible states of each node by its id (see {@link treeItemId}) */
  private readonly collapsibleState = new Map<string, TreeItemCollapsibleState>();

  /**
   * Resource URIs of all nodes that ever existed in the tree.
   *
   * Can be used by URI-based providers to quickly check if URI belongs to the tree .
   *
   * NOTE: URIs are never removed from this set, only added to.
   */
  private readonly allUris = new Set<string>();

  /** Generation of the newest data change, where data changes are numbered from 1 in order. */
  private generation = 0;

  /** Generation of the newest data change of the whole tree. */
  private rootChangeGeneration = 0;

  /** Whether VSCode has started fetching the root nodes, which it does once it creates the tree. */
  private rootFetched = false;

  /**
   * Number of calls of {@link Tree.getChildren} and {@link Tree.getTreeItem} not finished yet.
   *
   * It works as a reference count that keeps the tree busy. Every call restarts the idle timer when
   * it starts and when it finishes, and the timer does not make the tree idle while the count is
   * above zero, so the tree becomes idle only after the last pending call finishes. The timer alone
   * does not cover a call that takes longer than {@link IDLE_TIMEOUT_MS}, such as a
   * {@link Tree.getChildren} call waiting for a network request. The extension host fetches the
   * children of one batch of nodes one after another, so no other call starts or finishes
   * meanwhile, and the timer would make the tree idle in the middle of a fetch.
   */
  private numPendingCalls = 0;

  /** Whether the tree is idle: the idle timer has expired and no call is pending. */
  private isIdle = true;

  /** Data changes waiting for the tree to become idle, where `undefined` stands for the whole tree. */
  private readonly pendingDataChanges = new Set<T | undefined>();

  /** Timer that makes the tree idle once it expires with no provider call pending. */
  private idleTimer?: NodeJS.Timeout;

  /** Reveal waiting for the tree to become idle, the latest one requested. */
  private pendingReveal?: RevealRequest<T>;

  /**
   * Fire {@link Tree.onDidChangeTreeData} for the nodes, or the whole tree, when the tree is idle.
   *
   * Data changes queued while the tree is busy are fired as one event once it becomes idle (see
   * {@link Tree.isIdle}). Data changes queued while it is idle are fired as one event in a
   * microtask.
   *
   * A data change while VSCode is fetching the tree leaves some expanded nodes empty. VSCode serves
   * the refresh from the children it has just cached, and its batching of children requests then
   * resolves some nodes against the wrong batch.
   *
   * A data change before VSCode first fetches the root nodes is dropped: VSCode has no tree yet,
   * and it reads the current data when it creates one.
   *
   * DEP: reconsider the wait once https://github.com/microsoft/vscode/issues/347994 is fixed.
   */
  private queueDataChange(node: Arrayable<T>) {
    if (!this.rootFetched) {
      this.traceDataChange("Dropping data change before root nodes are fetched", node);
      return;
    }
    if (node === undefined) {
      // a refresh of the whole tree also refreshes every node in it
      this.pendingDataChanges.clear();
      this.pendingDataChanges.add(undefined);
    } else if (!this.pendingDataChanges.has(undefined)) {
      for (const changed of normalizeArray(node)) this.pendingDataChanges.add(changed);
    }
    if (this.isIdle) {
      /**
       * Fire once the running code has made all its data changes, so that one event carries them
       * all. Firing at once makes the tree busy, and the next data change of the same code would
       * wait for the refresh to finish. It also lets the callers finish updating the data after
       * queueing, e.g. `setData` assigns the new nodes.
       */
      queueMicrotask(() => {
        // a call that started meanwhile restarted the idle timer, which fires the changes instead
        if (this.isIdle) this.firePendingDataChanges();
      });
    } else {
      this.traceDataChange(
        `Delaying data change until idle (pendingCalls=${this.numPendingCalls})`,
        node,
      );
    }
  }

  /**
   * Fire {@link Tree.onDidChangeTreeData} for the pending data changes, and return whether it did.
   */
  private firePendingDataChanges() {
    if (this.pendingDataChanges.size === 0) return false;
    const changes = [...this.pendingDataChanges];
    this.pendingDataChanges.clear();
    const node = changes.includes(undefined) ? undefined : (changes as T[]);
    this.traceDataChange("Firing data change", node);
    this.onChangeEmitter.fire(node);
    // VSCode calls the provider for the refresh only after a round trip, so firing is activity too
    this.startIdleCountdown();
    return true;
  }

  /**
   * Mark the tree busy and start the idle countdown, or restart it if it is running.
   */
  private startIdleCountdown() {
    this.isIdle = false;
    if (this.idleTimer) this.idleTimer.refresh();
    else
      this.idleTimer = setTimeout(() => {
        if (this.numPendingCalls > 0) {
          // the call that finishes last restarts the countdown
          this.logger.trace(`Idle timeout with ${this.numPendingCalls} calls pending`);
          return;
        }
        this.isIdle = true;
        // a fired data change makes the tree busy, and the reveal waits for its refresh
        if (this.firePendingDataChanges() || !this.pendingReveal) return;
        const { node, options } = this.pendingReveal;
        this.pendingReveal = undefined;
        reportAsyncErrors(this.treeView.reveal(node, options));
      }, IDLE_TIMEOUT_MS);
  }

  /**
   * Run a {@link TreeDataProvider} call, keeping the tree busy until it finishes.
   *
   * IMPROVE: stop waiting for a call that does not finish within a time limit, since until then it
   * holds back every data change and reveal of the tree.
   */
  private async trackCall<R>(call: () => Promise<R>) {
    this.numPendingCalls++;
    this.startIdleCountdown();
    try {
      return await call();
    } finally {
      this.numPendingCalls--;
      this.startIdleCountdown();
    }
  }

  /**
   * Get the root nodes, waiting for the ones given to {@link Tree.setData} as a promise.
   */
  async getData(): Promise<T[]> {
    if (this.promise) return await this.promise;
    return this.data;
  }

  /**
   * Get the root nodes, or none while the ones given as a promise are pending.
   */
  private getDataSync(): T[] {
    if (this.promise) return [];
    return this.data;
  }

  /**
   * Create the view of the tree and register its decoration providers.
   */
  createView(
    viewId: string,
    options?: Pick<TreeViewOptions<void>, "manageCheckboxStateManually" | "showCollapseAll"> & {
      /** Whether the user can drag nodes and drop them onto other nodes of the tree. */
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
    listen(this.treeView.onDidExpandElement, (event) => {
      /**
       * An expand during a refresh of an ancestor can leave expanded descendants of the node
       * without children. Such a refresh may be running while the tree is busy, so refresh the node
       * once it is idle.
       *
       * DEP: drop the refresh once https://github.com/microsoft/vscode/issues/347997 is fixed.
       */
      if (!this.isIdle) {
        this.logger.trace(
          "Expanded while the tree is busy, refreshing the node when idle",
          this.nodeForLog(event.element),
        );
        this.queueDataChange(event.element);
      }
      this.updateCollapsibleState(event.element, TreeItemCollapsibleState.Expanded);
    });
    this.registerDisposable(this.treeView, {
      dispose: () => {
        /**
         * Drop the queued data changes and reveal, and the data changes made from now on until a
         * view created again fetches the root nodes, since the disposed view no longer listens to
         * them.
         */
        clearTimeout(this.idleTimer);
        // a cleared timer cannot be restarted, so the next call creates a new one
        this.idleTimer = undefined;
        this.pendingDataChanges.clear();
        this.pendingReveal = undefined;
        this.rootFetched = false;
      },
    });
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
              if (
                node.getDecorations &&
                (!metadata.decorations || !this.isFresh(node, metadata.decorationsGeneration))
              ) {
                metadata.decorations = node.getDecorations() ?? {};
                metadata.decorationsGeneration = this.generation;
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

  /** Replace the root nodes of the tree. */
  setData(data: T[]): void;

  /** Replace the root nodes of the tree with the ones the promise resolves to. */
  setData(data: Promise<T[]>): Promise<void>;
  async setData(data: Awaitable<T[]>) {
    this.dataChanged();
    if (data instanceof Promise) {
      this.promise = data;
      try {
        const nodes = await data;
        // a later `setData` call has replaced the pending promise, and its nodes win
        if (this.promise !== data) return;
        this.data = nodes;
      } finally {
        if (this.promise === data) this.promise = undefined;
      }
    } else {
      this.promise = undefined;
      this.data = data;
    }
  }

  /**
   * Reveal the node in the view once the tree is idle.
   *
   * A reveal requested while the tree is busy, or while data changes wait to be fired, runs once
   * the tree becomes idle, and a later such reveal replaces it. A data change of the whole tree
   * drops it. The promise of such a reveal resolves at once, and its failure is reported when the
   * reveal runs. A reveal that runs at once rejects when it fails. VSCode can also resolve a reveal
   * without revealing the node, e.g. when it does not find one of the node's ancestors.
   *
   * NOTE: do not call it from a handler of {@link TreeView.onDidChangeVisibility} or
   * {@link TreeView.onDidExpandElement}. These events arrive before VSCode starts the fetches they
   * cause, so the tree still looks idle and the reveal runs during those fetches.
   *
   * DEP: reconsider the wait once https://github.com/microsoft/vscode/issues/348295 is fixed.
   */
  reveal(node: T, options?: RevealOptions): Promise<void>;

  /** Open the view at once, focusing it if asked to, since VSCode reveals nothing without a node. */
  reveal(node: undefined, options?: Pick<RevealOptions, "focus">): Promise<void>;

  async reveal(node: T | undefined, options?: RevealOptions) {
    /**
     * IMPROVE: keep the tree busy while the reveal runs. A data change or another reveal in that
     * time runs during the fetches that the reveal starts, which is the overlap of
     * https://github.com/microsoft/vscode/issues/348295. The window is a few milliseconds, since
     * the fetches are answered from the cache.
     */
    // opening the view resolves no node, so it does not need to wait
    if (node === undefined || (this.isIdle && this.pendingDataChanges.size === 0)) {
      await this.treeView.reveal(node, options);
      return;
    }
    this.logger.trace(
      `Delaying reveal until idle (pendingCalls=${this.numPendingCalls})`,
      this.nodeForLog(node),
    );
    this.pendingReveal = { node, options };
  }

  /**
   * Refresh the nodes, or the whole tree, and treat the data cached for their subtrees as stale.
   *
   * NOTE: do not call it, or {@link Tree.setData}, from a method that provides the data of a node,
   * such as {@link TreeNode.getChildren}. The data change can make the data being provided stale,
   * and the refresh that it queues calls the method again, so the tree keeps refreshing.
   */
  dataChanged(node?: Arrayable<T>) {
    const generation = ++this.generation;
    if (node === undefined) {
      this.rootChangeGeneration = generation;
      // a refresh of the whole tree may remove the node to reveal
      this.pendingReveal = undefined;
    } else
      for (const changed of normalizeArray(node))
        this.getMetadata(changed).changeGeneration = generation;
    this.queueDataChange(node);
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

  /**
   * Refresh the decorations of the node, and of its ancestors too if asked to.
   */
  updateDecorations(node: T, propogateToParent = false) {
    const metadata = this.getMetadata(node);
    metadata.decorations = undefined;
    if (metadata.treeItem?.resourceUri) {
      this.decorationChangeEmitter.fire(metadata.treeItem.resourceUri);
    }
    if (propogateToParent && metadata.parent)
      this.updateDecorations(metadata.parent, propogateToParent);
  }

  /**
   * Record the collapsible state of the node after an expand or collapse, and call its handler.
   */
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
        treeItemForLog(treeItem),
      );

    this.collapsibleState.set(id, state);

    if (state === TreeItemCollapsibleState.Expanded) {
      if (node.onExpanded) node.onExpanded();
    } else {
      if (node.onCollapsed) node.onCollapsed();
    }
  }

  /**
   * Iterate over the node and its descendants, or the whole tree, through fresh cached children.
   */
  *iterateNodes(root?: T): IterableIterator<T> {
    if (!root) {
      for (const root of this.getDataSync())
        yield* this.iterateFreshNodes(root, this.rootChangeGeneration);
      return;
    }
    const parent = this.getMetadata(root).parent;
    yield* this.iterateFreshNodes(
      root,
      parent ? this.newestChangeGeneration(parent) : this.rootChangeGeneration,
    );
  }

  /**
   * Find the first node that meets the condition, in the whole tree or in the given node's subtree.
   */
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

  /**
   * Iterate over the node and its descendants reachable through fresh cached children.
   */
  private *iterateFreshNodes(node: T, ancestorsGeneration: number): IterableIterator<T> {
    yield node;
    const metadata = this.getMetadata(node);
    const generation = Math.max(ancestorsGeneration, metadata.changeGeneration);
    // children cached before a data change of the node or an ancestor are stale
    if (metadata.childrenGeneration === undefined || metadata.childrenGeneration < generation)
      return;
    for (const child of metadata.children ?? []) yield* this.iterateFreshNodes(child, generation);
  }

  /**
   * Get the generation of the newest data change of the node, an ancestor or the whole tree.
   */
  private newestChangeGeneration(node: T) {
    let generation = this.rootChangeGeneration;
    for (let current: T | undefined = node; current; current = this.getMetadata(current).parent)
      generation = Math.max(generation, this.getMetadata(current).changeGeneration);
    return generation;
  }

  /** Whether data cached for the node at the generation follows every data change covering it. */
  private isFresh(node: T, generation: number | undefined) {
    return generation !== undefined && generation >= this.newestChangeGeneration(node);
  }

  /** Get the metadata of the node, creating it on first access. */
  private getMetadata(node: T) {
    // the idiomatic way here is to use WeakMap
    // but embedding metadata in the node makes debugging easier
    return objectGetOrSetProperty(node, "__tree", () => new TreeNodeMetadata<T>(this));
  }

  /** Get the metadata of the node, if a tree has created it. */
  private static getExistingMetadataSafe<T extends TreeNode>(node: T) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return (node as any).__tree as TreeNodeMetadata<T> | undefined;
  }

  /**
   * Get the metadata of the node, asserting that a tree has created it.
   */
  private static getExistingMetadata<T extends TreeNode>(node: T) {
    const metadata = this.getExistingMetadataSafe(node);
    assertNotNull(metadata, "Node does not have metadata yet", node);
    return metadata;
  }

  /**
   * Get the metadata of the node, if a tree has created it.
   *
   * Should be used for debugging only.
   */
  static getViewItemMetadata(node: any) {
    return this.getExistingMetadataSafe(node);
  }

  /** Call the selection handler of every selected node. */
  private onDidChangeSelection(event: TreeViewSelectionChangeEvent<T>) {
    for (const selected of event.selection) if (selected.onSelected) selected.onSelected();
  }

  /**
   * Call the checkbox handler of every node whose checkbox the user changed.
   */
  private onDidChangeCheckboxState(event: TreeCheckboxChangeEvent<T>) {
    for (const [node, state] of event.items) {
      node.onChecked?.(state === TreeItemCheckboxState.Checked);
    }
  }

  /** Get the resource URI of the last tree item fetched for the node. */
  getResourceUri(node: T) {
    return this.getMetadata(node).treeItem?.resourceUri;
  }

  /**
   * Find the node of the tree whose resource URI equals the URI.
   */
  private findNodeByUri(uri: Uri) {
    return this.findFirstNode((node) => {
      const resourceUri = this.getMetadata(node).treeItem?.resourceUri;
      return !!resourceUri && URI.equals(uri, resourceUri);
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
    this.logger.trace(msg, treeItemForLog(treeItem));
  }

  /**
   * Log a trace line for a data change of the nodes, or of the whole tree as `<root>`.
   */
  private traceDataChange(message: string, node: Arrayable<T>) {
    this.logger.trace(
      `${message}:`,
      node === undefined
        ? "<root>"
        : normalizeArray(node).map((changed) => this.nodeForLog(changed)),
    );
  }

  /**
   * Identify the node in one argument of a log call, by its tree item or else by its class name.
   */
  private nodeForLog(node: T) {
    const treeItem = this.getMetadata(node).treeItem;
    return treeItem ? treeItemForLog(treeItem) : node.constructor.name;
  }

  /*
   * TreeDataProvider impl
   */

  getTreeItem(node: T) {
    return this.trackCall(() => this.fetchTreeItem(node));
  }

  // REFACTOR: go over all getTreeItem implementations and remove explicit caching
  /**
   * Build the tree item of the node, or return the one cached in its metadata.
   */
  private async fetchTreeItem(node: T) {
    try {
      const metadata = this.getMetadata(node);
      if (metadata.treeItem && this.isFresh(node, metadata.treeItemGeneration)) {
        this.traceCall(node, "getTreeItem", metadata.treeItem, true /* cached */);
        return metadata.treeItem;
      }
      /**
       * Record the generation before awaiting the node, not after. A data change made while the
       * node builds its tree item gets a newer generation, so the tree item stored below counts as
       * stale, although the node may have built it from the data before the change. The next call
       * then fetches it again instead of returning it from the cache. This call still returns it,
       * and the refresh queued by the data change asks again once the tree is idle. Recording the
       * generation after the await would mark that tree item as fresh, and the refresh would get it
       * from the cache.
       */
      const generation = this.generation;
      const treeItem = await node.getTreeItem();
      this.traceCall(node, "getTreeItem", treeItem, false /* cached */);
      // this will overwrite checkboxState if it was provided by getTreeItem
      if (node.getChecked)
        treeItem.checkboxState = (await node.getChecked())
          ? TreeItemCheckboxState.Checked
          : TreeItemCheckboxState.Unchecked;
      Tree.applyViewItemId(node, treeItem);

      const parentTreeItem = metadata.parent ? await this.getTreeItem(metadata.parent) : undefined;
      const pathSegments = normalizeArray(node.getUriPathSegments?.());
      const ownUri = Tree.composeResourceUri(
        treeItem,
        metadata,
        parentTreeItem,
        pathSegments,
        node,
      );

      if (node.getDecorations)
        assertNotNull(
          treeItem.resourceUri,
          `Can not have getDecorations defined on node which doesn't provide resourceUri`,
          node,
        );

      // nothing above this point may fail, so that a failed fetch leaves the cache as it was
      metadata.treeItem = treeItem;
      metadata.treeItemGeneration = generation;
      metadata.ownResourceUri = ownUri;

      if (treeItem.resourceUri) {
        this.allUris.add(treeItem.resourceUri.toString());
      }

      const id = treeItemId(treeItem);
      if (id) {
        const prevState = this.collapsibleState.get(id);
        /**
         * If the node was previously a leaf (based on collapsible state, not actual children), then
         * new collapsible may be valid. But if it already was non-leaf, then we can not mark it as
         * a leaf just because of collapsible state - its actual state may depend on expand/collapse
         * actions.
         *
         * The open question is: what if actually becomes a leaf, which state should we update?
         */
        if (isLeaf(prevState)) {
          this.collapsibleState.set(id, treeItem.collapsibleState ?? TreeItemCollapsibleState.None);
        }
      }

      /**
       * If node is not reachable, then the cached children of one of its parents are probably
       * stale, and decoration provider won't be able to find it anyway, so ther is not point to
       * emit change
       */
      if (node.getDecorations && treeItem.resourceUri && this.findNodeByUri(treeItem.resourceUri))
        this.decorationChangeEmitter.fire(treeItem.resourceUri);

      return treeItem;
    } catch (err) {
      /**
       * A rejection would leave every node that VSCode fetches in the same batch without children.
       *
       * DEP: reconsider the fallback once https://github.com/microsoft/vscode/issues/348296 is
       * fixed.
       */
      handleError(err, { msgPrefix: "getTreeItem failed: " });
      return failedTreeItem(err);
    }
  }

  /**
   * Set the {@link TreeItem.contextValue} to the view item ID of the node's class, when it has one.
   */
  private static applyViewItemId(node: TreeNode, treeItem: TreeItem) {
    // if available, copy static property viewItemId from node class so that
    // commands defined with decorator would work (the "when" clause)
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- narrowing BaseMetadata to ViewItemMetadata
    const viewItemMetadata = Commands.getMetadata(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      (node as any)?.constructor,
    ) as Commands.ViewItemMetadata | undefined;
    const viewItemId = viewItemMetadata?.viewItemId;
    if (!viewItemId) return;
    // the same value is allowed, e.g. set by a base class for its subclasses without a decorator
    assert(
      treeItem.contextValue === undefined || treeItem.contextValue === viewItemId,
      "Can not override `contextValue` when `viewItemId` is defined by tree view item class",
      treeItem,
    );
    treeItem.contextValue = viewItemId;
  }

  /**
   * Compose the tree item's resource URI from the path segments and return the node's own URI.
   */
  private static composeResourceUri<T extends TreeNode>(
    treeItem: TreeItem,
    metadata: TreeNodeMetadata<T>,
    parentTreeItem: TreeItem | undefined,
    pathSegments: string[],
    node: T,
  ) {
    /**
     * A node can return the same tree item on every call (e.g. a `StaticTreeNode`), and the
     * previous fetch then left the composed URI on it. Compose from the URI the node set itself.
     */
    const ownUri = treeItem === metadata.treeItem ? metadata.ownResourceUri : treeItem.resourceUri;
    if (pathSegments.length > 0) {
      if (ownUri) {
        treeItem.resourceUri = URI.appendPath(ownUri, ...pathSegments);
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
    } else if (treeItem.resourceUri !== ownUri) {
      // a reused tree item still holds the URI composed from the segments of a previous fetch
      treeItem.resourceUri = ownUri;
    }
    return ownUri;
  }

  getChildren(node?: T): Promise<T[] | undefined> {
    if (node === undefined) this.rootFetched = true;
    return this.trackCall(() => this.fetchChildren(node));
  }

  /**
   * Get the children of the node, or the root nodes, caching the children in the node's metadata.
   */
  private async fetchChildren(node?: T): Promise<T[] | undefined> {
    if (node) {
      const metadata = this.getMetadata(node);
      const cached = this.isFresh(node, metadata.childrenGeneration)
        ? metadata.children
        : undefined;
      this.traceCall(node, "getChildren", metadata.treeItem, cached !== undefined /* cached */);
      if (cached) return cached;
    }

    try {
      if (node === undefined) {
        this.logger.trace("<root>.getChildren");
        // `setData` assigns the nodes of a pending promise, so that an older promise cannot win
        return await this.getData();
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

      // recorded before the await, for the reason given in `fetchTreeItem`
      const generation = this.generation;
      const children = ((await node.getChildren?.()) ?? []) as T[];

      // nothing above this point may fail, so that a failed fetch leaves the cache as it was
      metadata.children = children;
      metadata.childrenGeneration = generation;
      for (const child of children) {
        const childMetadata = this.getMetadata(child);
        childMetadata.parent = node;
        /**
         * We fire decoration change in `getTreeItem` for too but if the parent's cached children
         * are stale we won't be able to find the node until `getChildren` is resolved
         */
        if (childMetadata.treeItem?.resourceUri) {
          this.decorationChangeEmitter.fire(childMetadata.treeItem.resourceUri);
        }
      }
      return children;
    } catch (err) {
      handleError(err, { msgPrefix: "getChildren failed: " });
      /**
       * The placeholder tells the failure apart from a node that VSCode left without children. The
       * root fails only when the promise given to {@link Tree.setData} rejects, and its caller gets
       * it.
       *
       * DEP: reconsider the placeholder once https://github.com/microsoft/vscode/issues/348296 is
       * fixed.
       */
      if (!node) return [];
      const placeholder = new StaticTreeNode({ treeItem: failedTreeItem(err) }) as unknown as T;
      this.getMetadata(placeholder).parent = node;
      return [placeholder];
    }
  }

  getParent(node: T): T | undefined {
    const metadata = this.getMetadata(node);
    this.traceCall(node, "getParent", metadata.treeItem);
    return metadata.parent;
  }

  async resolveTreeItem(treeItem: TreeItem, node: T, _: CancellationToken) {
    if (!node.resolveTreeItem) return undefined;
    try {
      const resolved = await node.resolveTreeItem();
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (!resolved) return undefined;
      treeItem.tooltip = resolved.tooltip ?? treeItem.tooltip;
      treeItem.command = resolved.command ?? treeItem.command;
    } catch (err) {
      // DEP: reconsider the catch once https://github.com/microsoft/vscode/issues/348296 is fixed
      handleError(err, { msgPrefix: "resolveTreeItem failed: " });
      /**
       * IMPROVE: keep a tooltip that the node provided up front, since the error then hides it.
       * VSCode keeps an existing tooltip anyway, so the error shows only when the node has none.
       */
      treeItem.tooltip = formatError(err, { showCause: true });
    }
    return treeItem;
  }

  /** Same as {@link TreeDataProvider.onDidChangeTreeData}, fired only when the tree is idle. */
  get onDidChangeTreeData() {
    return this.onChangeEmitter.event;
  }

  /** TreeDragAndDropController impl */

  /** MIME type of the drag and drop data of the tree's nodes. */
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
      if (!node.onDrag?.()) return;
      const md = this.getMetadata(node);
      assertNotNull(md.treeItem);
      assertNotNull(md.treeItem.resourceUri, "Dragged node has no resourceUri");
      this.logger.debug(`Dragging node`, treeItemForLog(md.treeItem));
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
        this.logger.debug(`Tree view ${this.viewId}: dropping outside`, this.nodeForLog(source));
        return;
      }
      // if (source.__type === 'uri') logger.debug(`Tree view ${this.viewId}: dropping onto`, source, target);
      if (target.onDrop) {
        await target.onDrop(source);
        return;
      }
      this.logger.debug(`onDrop not implemented`, this.nodeForLog(target));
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

/**
 * Data that a {@link Tree} keeps for one of its nodes, mostly the results of the node's callbacks.
 */
export class TreeNodeMetadata<T extends TreeNode = TreeNode> {
  constructor(readonly tree: Tree<T>) {}

  /** Generation of the newest data change of the node, see {@link Tree.dataChanged}. */
  changeGeneration = 0;

  /** Tree item last fetched for the node. */
  treeItem?: TreeItem;

  /** Generation at which the cached {@link TreeNodeMetadata.treeItem} was fetched. */
  treeItemGeneration?: number;

  /**
   * Resource URI that the node's tree item had before the path segments were appended to it.
   *
   * Recorded when the node returns a tree item object the tree has not seen before, since a node
   * may return the same object on every call.
   */
  ownResourceUri?: Uri;

  /** Children last fetched for the node. */
  children?: T[];

  /** Generation at which the cached {@link TreeNodeMetadata.children} were fetched. */
  childrenGeneration?: number;

  /** Parent of the node, recorded when the parent's children are fetched. */
  parent?: T;

  /** Decorations last computed for the node. */
  decorations?: Record<string, FileDecoration | undefined> | undefined;

  /** Generation at which the cached {@link TreeNodeMetadata.decorations} were computed. */
  decorationsGeneration?: number;
}

// PRIVATE

/** Options of {@link TreeView.reveal}. */
type RevealOptions = NonNullable<Parameters<TreeView<unknown>["reveal"]>[1]>;

/** Node to reveal, with the options of the reveal. */
interface RevealRequest<T> {
  node: T;
  options?: RevealOptions;
}

/**
 * Get unique tree item ID that vscode uses to remember decorations, collapsible state etc.
 *
 * Unlike vscode we don't use {@link TreeItem.label} as its unlikely to be unique.
 */
function treeItemId(treeItem: TreeItem) {
  return treeItem.id ?? treeItem.resourceUri?.toString(true /* skipEncoding */);
}

/**
 * Pick the fields that identify the tree item, to pass as one argument of a log call.
 */
function treeItemForLog(treeItem: TreeItem) {
  const label = typeof treeItem.label === "string" ? treeItem.label : treeItem.label?.label;
  return omitUndefinedValues({
    label,
    id: treeItem.id,
    resourceUri: treeItem.resourceUri?.toString(),
  });
}

/** Get the name of the collapsible state, for log messages. */
function collapsibleStateStr(state: TreeItemCollapsibleState) {
  return enumUtil(TreeItemCollapsibleState).getKeyOrThrow(state);
}

/** Check whether the collapsible state marks a leaf, counting an unset state as one. */
function isLeaf(state?: TreeItemCollapsibleState) {
  return state === TreeItemCollapsibleState.None || state === undefined;
}

/**
 * Create the warning tree item shown for a node whose data failed to load.
 *
 * It cannot be expanded and shows the error in its tooltip. It has no ID, so the extension host
 * derives its handle from its label, unique among its siblings.
 */
function failedTreeItem(err: unknown) {
  const failed = new TreeItem("Failed to load", TreeItemCollapsibleState.None);
  failed.iconPath = BuiltinIcon.WARNING.themeIcon;
  failed.tooltip = formatError(err, { showCause: true });
  return failed;
}
