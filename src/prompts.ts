import type { SelectOptions, TextOptions, ConfirmOptions } from '@clack/prompts';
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

const language = getLanguage();

const questions: Questions = {
  [QuestionId.ProjectName]: {
    message: language[QuestionId.ProjectName].message,
    validate: (value) => {
      if (!value || value.trim().length < 1) return language[QuestionId.ProjectName].invalid;
      return undefined;
    },
  },
  [QuestionId.PackageManager]: {
    message: language[QuestionId.PackageManager].message,
    options: [
      { value: PackageManager.Npm, label: 'npm' },
      { value: PackageManager.Pnpm, label: 'pnpm' },
      { value: PackageManager.Yarn, label: 'yarn' },
    ],
    initialValue: PackageManager.Pnpm,
  },
  [QuestionId.Framework]: {
    message: language[QuestionId.Framework].message,
    options: [],
  },
  [QuestionId.Typescript]: {
    message: language[QuestionId.Typescript].message,
  },
  [QuestionId.TailwindCSS]: {
    message: language[QuestionId.TailwindCSS].message,
  },
  [QuestionId.Linter]: {
    message: language[QuestionId.Linter].message,
    options: [
      { value: Linter.Eslint, label: 'eslint' },
      { value: Linter.Oxlint, label: 'oxlint' },
    ],
  },
  [QuestionId.Stylelint]: {
    message: language[QuestionId.Stylelint].message,
  },
  [QuestionId.Formatter]: {
    message: language[QuestionId.Formatter].message,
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
