import enUS from '@asset/locales/en-US.json';
import zhCN from '@asset/locales/zh-CN.json';
import osLocale from 'os-locale';
import { describe, expect, it, vi } from 'vitest';
import { getLanguage } from '../src/utils/locales';

vi.mock('os-locale', () => ({
  default: vi.fn(),
}));

describe('getLanguage', () => {
  it('returns en-US translations when osLocale is en-US', () => {
    vi.mocked(osLocale).mockReturnValue('en-US');
    expect(getLanguage()).toEqual(enUS);
  });

  it('returns zh-CN translations when osLocale is zh-CN', () => {
    vi.mocked(osLocale).mockReturnValue('zh-CN');
    expect(getLanguage()).toEqual(zhCN);
  });

  it('falls back to en-US translations for unsupported locales', () => {
    vi.mocked(osLocale).mockReturnValue('fr-FR');
    expect(getLanguage()).toEqual(enUS);
  });
});
