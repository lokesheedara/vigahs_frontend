// test/fixtures/branches.ts
import type { Branch } from '@/src/types/domain';

export const BRANCHES: Branch[] = [
  {
    id: 'branch-1',
    name: 'Bengaluru HQ',
    address: '1 MG Road, Bengaluru',
    currency: 'SGD',
    is_active: true,
    created_at: '2026-01-01T10:00:00+05:30',
  },
  {
    id: 'branch-2',
    name: 'Mysuru Depot',
    address: '5 Sayyaji Rao Rd, Mysuru',
    currency: 'SGD',
    is_active: true,
    created_at: '2026-01-01T10:00:00+05:30',
  },
];
