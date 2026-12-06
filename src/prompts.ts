import type { SelectOptions, TextOptions, ConfirmOptions, CommonOptions } from '@clack/prompts';
import { confirm, select, text } from '@clack/prompts';
import { getLanguage } from './utils/locales';

export enum QuestionId {
  ProjectName = 'projectName',
  PackageManager = 'packageManager',
  Framework = 'framework',
  Typescript = 'typescript',
  TailwindCSS = 'tailwindcss',
  Linter = 'linter',
  Stylelint = 'stylelint',
  Formatter = 'formatter',
}

export enum PackageManager {
  Npm = 'npm',
  Pnpm = 'pnpm',
}

export enum Framework {
  None = 'none',
}

export enum Linter {
  Eslint = 'eslint',
  Oxlint = 'oxlint',
}

export enum Formatter {
  Prettier = 'prettier',
  Oxfmt = 'oxfmt',
}

export abstract class Question<T extends CommonOptions> {
  private _id: QuestionId;
  private _options: T;
  private _next: Question<CommonOptions> | null = null;

  constructor(id: QuestionId, options: T) {
    this._id = id;
    this._options = options;
  }

  abstract prompt(): Promise<unknown>;

  public get id(): QuestionId {
    return this._id;
  }

  public set id(value: QuestionId) {
    this._id = value;
  }

  public get options(): T {
    return this._options;
  }

  public set options(value: T) {
    this._options = value;
  }

  public get next(): Question<CommonOptions> | null {
    return this._next;
  }

  public set next(value: Question<CommonOptions> | null) {
    this._next = value;
  }

  public create(question: Question<CommonOptions>) {
    this._next = question;
    return question;
  }
}

class ProjectNameQuestion extends Question<TextOptions> {
  constructor(options: TextOptions) {
    super(QuestionId.ProjectName, options);
  }

  override prompt() {
    return text(this.options);
  }
}

class PackageManagerQuestion extends Question<SelectOptions<PackageManager>> {
  constructor(options: SelectOptions<PackageManager>) {
    super(QuestionId.PackageManager, options);
  }

  override prompt() {
    return select(this.options);
  }
}

class FrameworkQuestion extends Question<SelectOptions<Framework>> {
  constructor(options: SelectOptions<Framework>) {
    super(QuestionId.Framework, options);
  }

  override prompt() {
    return select(this.options);
  }
}

class TypescriptQuestion extends Question<ConfirmOptions> {
  constructor(options: ConfirmOptions) {
    super(QuestionId.Typescript, options);
  }

  override prompt() {
    return confirm(this.options);
  }
}

class TailwindCSSQuestion extends Question<ConfirmOptions> {
  constructor(options: ConfirmOptions) {
    super(QuestionId.TailwindCSS, options);
  }

  override prompt() {
    return confirm(this.options);
  }
}

class LinterQuestion extends Question<SelectOptions<Linter>> {
  constructor(options: SelectOptions<Linter>) {
    super(QuestionId.Linter, options);
  }

  override prompt() {
    return select(this.options);
  }
}

class StylelintQuestion extends Question<ConfirmOptions> {
  constructor(options: ConfirmOptions) {
    super(QuestionId.Stylelint, options);
  }

  override prompt() {
    return confirm(this.options);
  }
}

class FormatterQuestion extends Question<SelectOptions<Formatter>> {
  constructor(options: SelectOptions<Formatter>) {
    super(QuestionId.Formatter, options);
  }

  override prompt() {
    return select(this.options);
  }
}

const language = getLanguage();

export function createQuestion(): Question<CommonOptions> {
  const first = new ProjectNameQuestion({
    message: language[QuestionId.ProjectName].message,
    validate: (value) => {
      if (!value || value.trim().length < 1) return language[QuestionId.ProjectName].invalid;
      return undefined;
    },
  });

  first
    .create(
      new PackageManagerQuestion({
        message: language[QuestionId.PackageManager].message,
        options: [
          { value: PackageManager.Npm, label: 'npm' },
          { value: PackageManager.Pnpm, label: 'pnpm' },
        ],
        initialValue: PackageManager.Pnpm,
      }),
    )
    .create(
      new FrameworkQuestion({
        message: language[QuestionId.Framework].message,
        options: [{ value: Framework.None, label: 'none' }],
        initialValue: Framework.None,
      }),
    )
    .create(
      new TypescriptQuestion({
        message: language[QuestionId.Typescript].message,
      }),
    )
    .create(
      new TailwindCSSQuestion({
        message: language[QuestionId.TailwindCSS].message,
      }),
    )
    .create(
      new LinterQuestion({
        message: language[QuestionId.Linter].message,
        options: [
          { value: Linter.Eslint, label: 'eslint' },
          { value: Linter.Oxlint, label: 'oxlint' },
        ],
        initialValue: Linter.Oxlint,
      }),
    )
    .create(
      new StylelintQuestion({
        message: language[QuestionId.Stylelint].message,
      }),
    )
    .create(
      new FormatterQuestion({
        message: language[QuestionId.Formatter].message,
        options: [
          { value: Formatter.Prettier, label: 'prettier' },
          { value: Formatter.Oxfmt, label: 'oxfmt' },
        ],
        initialValue: Formatter.Oxfmt,
      }),
    );

  return first;
}

export type PromptResult = {
  [QuestionId.ProjectName]: string;
  [QuestionId.PackageManager]: PackageManager;
  [QuestionId.Framework]: Framework;
  [QuestionId.Typescript]: boolean;
  [QuestionId.TailwindCSS]: boolean;
  [QuestionId.Linter]: Linter;
  [QuestionId.Stylelint]: boolean;
  [QuestionId.Formatter]: Formatter;
};
