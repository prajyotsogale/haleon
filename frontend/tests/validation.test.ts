import { describe, expect, it } from 'vitest';
import type { ZodType } from 'zod';
import { emptyPerson, personSchema, safeNextPath } from '@/features/auth/authForms';
import { toSlices } from '@/features/dashboard/cashFlowSeries';
import { goalSchema } from '@/features/goals/goalForm';
import { periodError } from '@/features/statements/statementPeriod';
import { emptyTransfer, toTransferRequest, transferSchema } from '@/features/transfers/transferValues';

function invalidFields(schema: ZodType, value: unknown): string[] {
  const result = schema.safeParse(value);
  return result.success ? [] : [...new Set(result.error.issues.map(({ path }) => path.join('.')))].sort();
}

const person = {
  name: 'Asha Verma',
  email: 'asha@example.com',
  phoneNumber: '+919876543210',
  dob: '1990-02-03',
  password: 'correct4horse',
};

describe('registration form', () => {
  it('accepts valid details', () => {
    expect(invalidFields(personSchema, person)).toEqual([]);
  });

  it('requires every field', () => {
    expect(invalidFields(personSchema, emptyPerson)).toEqual(['dob', 'email', 'name', 'password', 'phoneNumber']);
  });

  it.each(['short1', 'onlyletters', '1234567890', `a1${'x'.repeat(71)}`])('rejects the password "%s"', (password) => {
    expect(invalidFields(personSchema, { ...person, password })).toEqual(['password']);
  });
});

describe('redirect after signing in', () => {
  it('keeps paths inside the application', () => {
    expect(safeNextPath('/accounts/3?tab=a')).toBe('/accounts/3?tab=a');
  });

  it.each([undefined, 'https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)'])(
    'rejects %s',
    (next) => {
      expect(safeNextPath(next)).toBeNull();
    },
  );
});

describe('transfer form', () => {
  const values = { ...emptyTransfer, sourceAccountId: '11', destination: 'beneficiary:21', amount: '250.50' };

  it('sends the typed amount unchanged', () => {
    expect(toTransferRequest(transferSchema.parse(values))).toEqual({
      sourceAccountId: 11,
      beneficiaryId: 21,
      amount: '250.50',
      category: 'GENERAL',
      description: undefined,
    });
  });

  it('rejects a transfer to the same account', () => {
    expect(invalidFields(transferSchema, { ...values, destination: 'account:11' })).toEqual(['destination']);
  });
});

describe('goal form', () => {
  it('does not allow more savings than the target', () => {
    const goal = { name: 'Trip', icon: 'TRAVEL', accountId: '1', targetAmount: '100', savedAmount: '101', targetDate: '' };
    expect(invalidFields(goalSchema, goal)).toEqual(['savedAmount']);
  });
});

describe('statement period', () => {
  it('allows up to 12 months in order', () => {
    expect(periodError({ from: '2026-01-01', to: '2026-12-31' })).toBeUndefined();
    expect(periodError({ from: '2025-01-01', to: '2026-12-31' })).toBeDefined();
    expect(periodError({ from: '2026-02-01', to: '2026-01-01' })).toBeDefined();
    expect(periodError({ from: '', to: '2026-01-01' })).toBeDefined();
  });
});

describe('spending breakdown', () => {
  it('folds the smallest categories into one slice', () => {
    const totals = [
      { category: 'FOOD', total: 50, previousTotal: 0 },
      { category: 'HEALTH', total: 30, previousTotal: 0 },
      { category: 'TRAVEL', total: 15, previousTotal: 0 },
      { category: 'CASH', total: 5, previousTotal: 0 },
    ] as const;
    expect(toSlices([...totals], 100, 2)).toEqual([
      { category: 'FOOD', total: 50, share: 0.5 },
      { category: 'HEALTH', total: 30, share: 0.3 },
      { category: 'OTHER', total: 20, share: 0.2 },
    ]);
  });
});
