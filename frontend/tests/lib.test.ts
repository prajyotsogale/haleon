import { describe, expect, it } from 'vitest';
import { formatChange, formatDateTime, formatMoney, formatShare, getInitials, maskAccountNumber } from '@/lib/format';
import { isValidAmount, relativeChange, sumAmounts } from '@/lib/money';

describe('money', () => {
  it.each(['1', '250.5', '250.50', '999999999999.99'])('accepts %s', (value) => {
    expect(isValidAmount(value)).toBe(true);
  });

  it.each(['', '0', '0.00', '-5', '1.234', '1e3', '1,000', 'abc'])('rejects "%s"', (value) => {
    expect(isValidAmount(value)).toBe(false);
  });

  it('adds without floating-point drift', () => {
    expect(sumAmounts([0.1, 0.2])).toBe(0.3);
  });

  it('has no relative change without a previous amount', () => {
    expect(relativeChange(100, 0)).toBeNull();
    expect(relativeChange(75, 100)).toBe(-0.25);
  });
});

describe('formatting', () => {
  it('groups rupees the Indian way', () => {
    expect(formatMoney(658274.08, 'INR')).toBe('₹6,58,274.08');
  });

  it('signs changes but not shares', () => {
    expect(formatChange(0.253)).toBe('+25.3%');
    expect(formatChange(-0.21)).toBe('-21%');
    expect(formatShare(0.248)).toBe('25%');
    expect(formatShare(0.003)).toBe('<1%');
  });

  it('shows the year only when it is not the current one', () => {
    expect(formatDateTime('2020-12-24T11:57:00Z')).toMatch(/24 Dec 2020, 5:27/);
    expect(formatDateTime(new Date().toISOString())).not.toContain(String(new Date().getFullYear()));
  });

  it('masks account numbers and shortens names', () => {
    expect(maskAccountNumber('600000004568')).toBe('•••• 4568');
    expect(getInitials('Kettle & Bean')).toBe('KB');
  });
});
