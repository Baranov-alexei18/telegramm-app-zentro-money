import { afterEach, describe, expect, it, vi } from 'vitest';

import { downloadJsonFile } from './download-json-file';

describe('downloadJsonFile', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('должен отдавать json-файл на скачивание', () => {
    const click = vi.fn();
    const remove = vi.fn();
    const revokeObjectURL = vi.fn();
    const link = { href: '', download: '', click, remove };

    vi.stubGlobal('document', {
      createElement: () => link,
      body: { appendChild: vi.fn() },
    });
    vi.stubGlobal('URL', {
      createObjectURL: () => 'blob:export',
      revokeObjectURL,
    });

    downloadJsonFile('семья-операции.json', { room: 'Семья' });

    expect(link.download).toBe('семья-операции.json');
    expect(link.href).toBe('blob:export');
    expect(click).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:export');
  });
});
