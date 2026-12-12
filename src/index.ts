import { cancel, isCancel } from '@clack/prompts';
import type { CommonOptions } from '@clack/prompts';
import { createHandlerContext } from './context';
import { createQuestion } from './prompts';
import type { PromptResult, Question, QuestionId } from './prompts';
import { getLanguage } from './utils/locales';
import { BaseHandler } from './handler';

async function init() {
  const first: Question<CommonOptions> = createQuestion();
  const promptResult = {} as PromptResult;
  for (let cur: Question<CommonOptions> | null = first; cur != null; cur = cur.next) {
    let answer = await cur.prompt();
    if (isCancel(answer)) {
      cancel(getLanguage().cancel.message);
      process.exit(0);
    }
    (promptResult as Record<QuestionId, unknown>)[cur.id] = answer;
  }
  await createHandlerContext(promptResult).register(new BaseHandler()).run();
}

init().catch((e) => {
  console.error(e);
  process.exit(1);
});
