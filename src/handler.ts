import { copyFile, writeFile } from 'node:fs/promises';
import type { HandlerContext } from './context';
import { QuestionId } from './prompts';
import { PackageJson } from './utils/packageJson';
import path from 'node:path';

export enum HandlerId {
  Base = 'base',
}

export abstract class FeatureHandler {
  protected abstract readonly _id: HandlerId;

  private readonly _dependsOn: readonly HandlerId[] = [];

  private readonly _after: readonly HandlerId[] = [];

  private readonly _before: readonly HandlerId[] = [];

  private readonly _conflicts: readonly HandlerId[] = [];

  shouldRun(_context: HandlerContext): boolean {
    return true;
  }

  abstract preHandle(_context: HandlerContext): Promise<void>;

  abstract handle(context: HandlerContext): Promise<void>;

  abstract postHandle(_context: HandlerContext): Promise<void>;

  get id(): HandlerId {
    return this._id;
  }

  get dependsOn(): readonly HandlerId[] {
    return this._dependsOn;
  }

  get after(): readonly HandlerId[] {
    return this._after;
  }

  get before(): readonly HandlerId[] {
    return this._before;
  }

  get conflicts(): readonly HandlerId[] {
    return this._conflicts;
  }
}

export class BaseHandler extends FeatureHandler {
  protected readonly _id: HandlerId = HandlerId.Base;

  private readonly _packageJson: PackageJson = new PackageJson();

  override async preHandle(_context: HandlerContext): Promise<void> {}

  override async handle(context: HandlerContext): Promise<void> {
    this._packageJson.name = context.promptsResult[QuestionId.ProjectName];
  }

  override async postHandle(_context: HandlerContext): Promise<void> {
    writeFile(path.join(_context.targetDir, 'package.json'), this._packageJson.stringify(), 'utf-8');
    copyFile(
      path.join(_context.root, 'asset/template/base/_editorconfig'),
      path.join(_context.targetDir, '.editorconfig'),
    );
    copyFile(
      path.join(_context.root, 'asset/template/base/_gitattributes'),
      path.join(_context.targetDir, '.gitattributes'),
    );
    copyFile(path.join(_context.root, 'asset/template/base/_gitignore'), path.join(_context.targetDir, '.gitignore'));
  }

  get packageJson(): PackageJson {
    return this._packageJson;
  }
}
