import { cancel, confirm, isCancel, select, text } from '@clack/prompts';
import type { ConfirmOptions, SelectOptions, TextOptions } from '@clack/prompts';
import { Confirm, createQuestion, Select, Text } from './prompts';
import type { Formatter, Framework, Linter, PackageManager, Question } from './prompts';
import { getLanguage } from './utils/locales';

async function init() {
  const first = createQuestion();
  for (let cur: Question | null = first; cur != null; cur = cur.next) {
    let answer;
    if (cur instanceof Text) {
      answer = await text(cur.options as TextOptions);
    } else if (cur instanceof Confirm) {
      answer = await confirm(cur.options as ConfirmOptions);
    } else if (cur instanceof Select) {
      answer = await select(cur.options as SelectOptions<PackageManager | Framework | Formatter | Linter>);
    }
    if (isCancel(answer)) {
      cancel(getLanguage().cancel.message);
      process.exit(0);
    }
  }
}

init().catch((e) => {
  console.error(e);
  process.exit(1);
});
