import path from 'node:path';
import assert from 'node:assert/strict';
import { HandlerId, type FeatureHandler } from './handler';
import type { PromptResult } from './prompts';
import { findPackageRoot } from './utils/paths';
import { mkdir } from 'node:fs/promises';

export class HandlerContext {
  private readonly _promptsResult: PromptResult;

  private readonly _root: string;

  private readonly _targetDir: string;

  private readonly _handlers = new Map<HandlerId, FeatureHandler>();

  private _activeHandlerIds = new Set<HandlerId>();

  constructor(promptsResult: PromptResult, baseDir: string = process.cwd()) {
    this._promptsResult = promptsResult;
    this._root = findPackageRoot();
    this._targetDir = path.resolve(baseDir, promptsResult.projectName);
  }

  register(handler: FeatureHandler): this {
    if (this._handlers.has(handler.id)) {
      throw new Error(`Duplicate handler id: ${handler.id}`);
    }
    this._handlers.set(handler.id, handler);
    return this;
  }

  private getActiveHandler<T extends FeatureHandler>(id: HandlerId): T {
    if (!this._activeHandlerIds.has(id)) {
      throw new Error(`not found handler '${id}'`);
    }
    return this._handlers.get(id) as T;
  }

  async execPreTask(task?: () => void | Promise<void>) {
    console.log('start pre task...');
    await mkdir(this._targetDir, { recursive: true });
    await task?.();
  }

  async execPostTask(task?: () => void | Promise<void>) {
    console.log('start post task...');
    await task?.();
  }

  /**
   * @note This function will execute all the handlers in the following order:
   *       preTask -> all preHandler -> all handler -> all postHandler -> postTask
   * @param preTask predecessor task
   * @param postTask postposition task
   */
  async run(preTask?: () => void | Promise<void>, postTask?: () => void | Promise<void>): Promise<void> {
    this._activeHandlerIds.clear();
    this._handlers
      .values()
      .filter((e) => e.shouldRun(this))
      .map((e) => e.id)
      .forEach((e) => this._activeHandlerIds.add(e));

    // validate conflicts & dependences
    for (const id of this._activeHandlerIds) {
      const handler = this.getActiveHandler(id);
      for (const conflict of handler.conflicts) {
        assert.ok(
          !this._activeHandlerIds.has(conflict),
          `Handler conflict detected: "${id}" cannot be enabled together with "${conflict}".`,
        );
      }
      for (const dependence of handler.dependsOn) {
        assert.ok(
          this._handlers.has(dependence),
          `Handler "${id}" depends on "${dependence}", which is not registered.`,
        );
        assert.ok(
          this._activeHandlerIds.has(dependence),
          `Handler "${id}" depends on "${dependence}", which is not enabled.`,
        );
      }
    }

    type Vertex = { inDegree: number; edge: Set<HandlerId> };

    const graph = new Map<HandlerId, Vertex>(
      this._activeHandlerIds.values().map((e) => [e, { inDegree: 0, edge: new Set<HandlerId>() }]),
    );
    const addEdge = (from: HandlerId, to: HandlerId): void => {
      const vertex = graph.get(from) as Vertex;
      if (!vertex.edge.has(to)) {
        vertex.edge.add(to);
        (graph.get(to) as Vertex).inDegree += 1;
      }
    };

    // build graph
    for (const handlerId of this._activeHandlerIds) {
      const handler = this.getActiveHandler(handlerId);
      for (const dep of handler.dependsOn) {
        addEdge(dep, handlerId);
      }
      for (const after of handler.after) {
        if (this._activeHandlerIds.has(after)) {
          addEdge(handlerId, after);
        }
      }
      for (const before of handler.before) {
        if (this._activeHandlerIds.has(before)) {
          addEdge(before, handlerId);
        }
      }
    }

    // topoSort
    const queue: HandlerId[] = [];
    const sortedHandlers: FeatureHandler[][] = [];
    for (const [handlerId, vertex] of graph) {
      if (vertex.inDegree == 0) {
        queue.push(handlerId);
      }
    }
    while (queue.length > 0) {
      const handlers: FeatureHandler[] = [];
      const degreeZeroVertexs = queue.splice(0);
      const next: HandlerId[] = [];
      degreeZeroVertexs.forEach((e) => {
        handlers.push(this.getActiveHandler(e));
        graph.get(e)?.edge.forEach((e) => {
          const vertex = graph.get(e) as Vertex;
          vertex.inDegree--;
          if (vertex.inDegree == 0) {
            next.push(e);
          }
        });
      });
      sortedHandlers.push(handlers);
      queue.push(...next);
    }
    if (sortedHandlers.flat().length !== this._activeHandlerIds.size) {
      const unresolved = [...graph.entries()]
        .filter(([, vertex]) => vertex.inDegree > 0)
        .map(([handlerId]) => handlerId);
      assert.fail(`Circular dependency detected among handlers: ${unresolved.join(', ')}.`);
    }

    const executor = async (sorted: FeatureHandler[][], apply: (handler: FeatureHandler) => Promise<void>) => {
      for (const handlers of sorted) {
        await Promise.all(handlers.map(apply));
      }
    };

    // predecessor task
    await this.execPreTask(preTask);
    // preHandler
    await executor(sortedHandlers, (handler) => handler.preHandle(this));
    // handler
    await executor(sortedHandlers, (handler) => handler.handle(this));
    // postHandler
    await executor(sortedHandlers, (handler) => handler.postHandle(this));
    // postposition task
    await this.execPostTask(postTask);
  }

  get promptsResult(): PromptResult {
    return this._promptsResult;
  }

  get targetDir(): string {
    return this._targetDir;
  }

  public get root(): string {
    return this._root;
  }
}

export function createHandlerContext(promptsResult: PromptResult, baseDir?: string): HandlerContext {
  return new HandlerContext(promptsResult, baseDir);
}
