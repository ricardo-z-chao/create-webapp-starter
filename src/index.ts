import { cancel, isCancel } from '@clack/prompts';
import type { CommonOptions } from '@clack/prompts';
import { createQuestion } from './prompts';
import type { Question } from './prompts';
import { getLanguage } from './utils/locales';

async function init() {
  const first: Question<CommonOptions> = createQuestion();
  for (let cur: Question<CommonOptions> | null = first; cur != null; cur = cur.next) {
    let answer = await cur.prompt();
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
