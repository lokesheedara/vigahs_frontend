import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from './client';
import { uploadPettyCashReceipt } from './petty-cash';

describe('uploadPettyCashReceipt', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('PUTs the file as multipart "file", letting the browser set the boundary', async () => {
    const put = vi.spyOn(apiClient, 'put').mockResolvedValue({ id: 'entry-1' });
    const file = new File([new Uint8Array([1, 2, 3])], 'bill.jpg', { type: 'image/jpeg' });

    await uploadPettyCashReceipt('entry-1', file);

    expect(put).toHaveBeenCalledTimes(1);
    const [url, body, config] = put.mock.calls[0];
    expect(url).toBe('/petty-cash/entry-1/receipt');
    expect(body).toBeInstanceOf(FormData);
    expect((body as FormData).get('file')).toBe(file);
    expect(config).toEqual({ headers: { 'Content-Type': null } });
  });
});
