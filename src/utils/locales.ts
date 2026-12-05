import type { QuestionId } from '../prompts';
import enUS from '@asset/locales/en-US.json';
import zhCN from '@asset/locales/zh-CN.json';
import osLocale from 'os-locale';

type Language = Record<QuestionId | 'cancel', { message: string; invalid?: string }>;

export function getLanguage(): Language {
  const locale = osLocale();
  switch (locale) {
    case 'en-US':
      return enUS;
    case 'zh-CN':
      return zhCN;
    default:
      return enUS;
  }
}
