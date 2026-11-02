// test/fixtures/employees.ts
import type { Employee } from '@/src/types/domain';

export { BRANCHES } from './branches';

/** ISO date `days` after today (negative = past), in local time. */
export function isoFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** A bare employee (no register data); override what a test cares about. */
export function makeEmployee(overrides: Partial<Employee> = {}): Employee {
  return {
    id: 'emp-1',
    full_name: 'Test Worker',
    email: null,
    branch_id: 'branch-1',
    joining_date: '2024-01-15',
    is_active: true,
    created_at: '2024-01-15T09:00:00+08:00',
    nationality: null,
    handphone: null,
    arrival_date: null,
    date_of_birth: null,
    fin_no: null,
    work_permit_no: null,
    work_permit_expiry: null,
    passport_no: null,
    passport_expiry: null,
    cg_pass_date: null,
    security_bond_expiry: null,
    ssic_assessment_date: null,
    ssic_g_no: null,
    ssic_expiry: null,
    ssic_h_no: null,
    ssic_h_expiry: null,
    trainings: [],
    ...overrides,
  };
}

export const JINGGA = makeEmployee({
  id: 'emp-jingga',
  full_name: 'JINGGA BIN EYAI',
  nationality: 'MALAYSIAN',
  fin_no: 'F7801867N',
  work_permit_no: '4 00070733',
  passport_no: 'K35295053',
  trainings: ['WAH_S'],
});

export const ROJAN = makeEmployee({
  id: 'emp-rojan',
  full_name: 'HOSSAIN MD ROJAN',
  email: 'mdrojanhossain471@gmail.com',
  nationality: 'BANGLADESHI',
});

/** Work permit expires in 23 days (amber), passport long expired (red). */
export const ANKATHI = makeEmployee({
  id: 'emp-ankathi',
  full_name: 'ANKATHI THIRUPATHI',
  nationality: 'INDIAN',
  fin_no: 'G6940416U',
  work_permit_expiry: isoFromToday(23),
  passport_expiry: isoFromToday(-30),
  security_bond_expiry: isoFromToday(400),
  trainings: ['WAH', 'PGD', 'HSE_LEADERSHIP'],
});

export const ANANDHAN = makeEmployee({
  id: 'emp-anandhan',
  full_name: 'ANANDHAN KASINATHAN',
  handphone: '96445372',
  nationality: 'indian',
  work_permit_expiry: isoFromToday(500),
});

export const CREW: Employee[] = [JINGGA, ROJAN, ANKATHI, ANANDHAN];
