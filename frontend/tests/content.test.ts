import { describe, expect, it } from 'vitest';
import { getContent } from '@/data';
import { createContentReader } from '@/data/content-source';
import { customerSeed, employeeSeed } from '@/data/seeds';
import { visibleItems } from '@/lib/roles';

describe('content', () => {
  it('serves the bundled content', async () => {
    expect((await getContent('dashboard')).quickTransfer).toBe('Fast transfer');
  });

  it('rejects malformed content from another source', async () => {
    const read = createContentReader({ load: async () => ({ title: 42 }) });
    await expect(read('dashboard')).rejects.toThrow();
  });
});

describe('navigation', () => {
  it('shows the audit log to administrators only', async () => {
    const { staff } = await getContent('navigation');
    const hrefs = (roles: typeof customerSeed.roles) =>
      visibleItems(staff, { ...employeeSeed, roles }).map(({ href }) => href);
    expect(hrefs(['ROLE_EMPLOYEE'])).not.toContain('/admin/audit');
    expect(hrefs(['ROLE_ADMIN'])).toContain('/admin/audit');
    expect(hrefs(['ROLE_CUSTOMER'])).toEqual([]);
  });
});
