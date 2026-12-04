import type { SelectOptions, TextOptions, ConfirmOptions } from '@clack/prompts';

enum QuestionId {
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
  Yarn = 'yarn',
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

export abstract class Question {
  id: QuestionId;
  options: Questions[keyof Questions];
  next: Question | null;

  constructor(id: QuestionId) {
    this.id = id;
    this.options = questions[id];
    this.next = null;
  }

  setNext(next: Question): Question {
    this.next = next;
    return this.next;
  }
}

export class Select extends Question {}
export class Confirm extends Question {}
export class Text extends Question {}

export type Questions = {
  [QuestionId.ProjectName]: TextOptions;
  [QuestionId.PackageManager]: SelectOptions<PackageManager>;
  [QuestionId.Framework]: SelectOptions<Framework>;
  [QuestionId.Typescript]: ConfirmOptions;
  [QuestionId.TailwindCSS]: ConfirmOptions;
  [QuestionId.Linter]: SelectOptions<Linter>;
  [QuestionId.Stylelint]: ConfirmOptions;
  [QuestionId.Formatter]: SelectOptions<Formatter>;
};

const questions: Questions = {
  [QuestionId.ProjectName]: {
    message: '输入项目名称',
    validate: (value) => {
      if (!value || value.trim().length < 1) return '项目名不能为空';
      return undefined;
    },
  },
  [QuestionId.PackageManager]: {
    message: '选择包管理器',
    options: [
      { value: PackageManager.Npm, label: 'npm' },
      { value: PackageManager.Pnpm, label: 'pnpm' },
      { value: PackageManager.Yarn, label: 'yarn' },
    ],
    initialValue: PackageManager.Pnpm,
  },
  [QuestionId.Framework]: {
    message: '选择开发框架',
    options: [],
  },
  [QuestionId.Typescript]: {
    message: 'TypeScript 支持',
  },
  [QuestionId.TailwindCSS]: {
    message: 'Tailwind CSS 支持',
  },
  [QuestionId.Linter]: {
    message: '选择 linter 工具',
    options: [
      { value: Linter.Eslint, label: 'eslint' },
      { value: Linter.Oxlint, label: 'oxlint' },
    ],
  },
  [QuestionId.Stylelint]: {
    message: 'Stylelint 支持',
  },
  [QuestionId.Formatter]: {
    message: '选择格式化工具',
    options: [
      { value: Formatter.Prettier, label: 'prettier' },
      { value: Formatter.Oxfmt, label: 'oxfmt' },
    ],
  },
};

export function createQuestion(): Question {
  const first = new Text(QuestionId.ProjectName);

  first
    .setNext(new Select(QuestionId.PackageManager))
    .setNext(new Select(QuestionId.Framework))
    .setNext(new Confirm(QuestionId.Typescript))
    .setNext(new Confirm(QuestionId.TailwindCSS))
    .setNext(new Select(QuestionId.Linter))
    .setNext(new Confirm(QuestionId.Stylelint))
    .setNext(new Select(QuestionId.Formatter));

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
