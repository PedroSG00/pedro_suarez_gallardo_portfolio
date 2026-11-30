import { describe, expect, test, vi } from 'vitest';
import { hasLocale } from 'next-intl';
import { locale as rootLocale } from 'next/root-params';

vi.mock('next-intl', () => ({
  hasLocale: vi.fn(() => true),
}));

vi.mock('next-intl/server', () => ({
  getRequestConfig: vi.fn((config) => config),
}));

vi.mock('next/root-params', () => ({
  locale: vi.fn(() => Promise.resolve('en')),
}));

vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('Not found');
  }),
}));

describe('request', () => {
  test('module loads without errors', async () => {
    const { default: getRequestConfig } = await import('./request');
    expect(getRequestConfig).toBeDefined();
  });

  test('loads messages from the route locale without reading the request locale', async () => {
    const { default: configFn } = await import('./request');
    vi.mocked(rootLocale).mockResolvedValueOnce('es');
    const result = await configFn({
      get requestLocale(): Promise<string | undefined> {
        throw new Error('Request locale must not be read for a localized route');
      },
    });
    expect(result.locale).toBe('es');
    expect(result.messages).toBeDefined();
  });

  test('honors an explicit locale override', async () => {
    const { default: configFn } = await import('./request');
    const result = await configFn({ locale: 'es', requestLocale: Promise.resolve('en') });
    expect(result.locale).toBe('es');
  });

  test('calls notFound for an unsupported route locale', async () => {
    vi.mocked(rootLocale).mockResolvedValueOnce('fr');
    vi.mocked(hasLocale).mockReturnValueOnce(false);
    const { default: configFn } = await import('./request');
    await expect(configFn({ requestLocale: Promise.resolve('en') })).rejects.toThrow('Not found');
  });
});
