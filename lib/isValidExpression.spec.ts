import { describe, expect, test } from 'vitest';
import { isValidExpression, isValidExpressionXlsx } from './isValidExpression.ts';

describe('isValidExpression', () => {
  test('accepts valid formulas and expressions', () => {
    expect(isValidExpression('SUM(A1:B2,(A2*10))')).toBe(true);
    expect(isValidExpression('=SUM(A1:B2,(A2*10))')).toBe(true);
    expect(isValidExpression('Sheet1!A1 + 42')).toBe(true);
    expect(isValidExpression('LET(a, 1, b, 2, a + b)')).toBe(true);
    expect(isValidExpression('LAMBDA(x, x * 2)(5)')).toBe(true);
    expect(isValidExpression('{1,2;3,4}')).toBe(true);
  });

  test('rejects syntactically invalid expressions', () => {
    expect(isValidExpression('')).toBe(false);
    expect(isValidExpression('=')).toBe(false);
    expect(isValidExpression('   ')).toBe(false);
    expect(isValidExpression('SUM(A1:B2')).toBe(false);
    expect(isValidExpression('SUM(1 2)')).toBe(false);
    expect(isValidExpression('1 + * 2')).toBe(false);
    expect(isValidExpression('="unterminated')).toBe(false);
    expect(isValidExpression('LET(a, 1)')).toBe(false);
    expect(isValidExpression('A1 @#$ B2')).toBe(false);
    // @ts-expect-error testing non-string input
    expect(isValidExpression(123)).toBe(false);
  });

  test('forwards tokenizer and parser options', () => {
    expect(isValidExpression('SUM(A1:1)')).toBe(false);
    expect(isValidExpression('SUM(A1:1)', { allowTernary: true })).toBe(true);

    expect(isValidExpression('SUM(R[-1]C:R[-5]C)')).toBe(false);
    expect(isValidExpression('SUM(R[-1]C:R[-5]C)', { r1c1: true })).toBe(true);

    expect(isValidExpression('{A1,B1}')).toBe(false);
    expect(isValidExpression('{A1,B1}', { permitArrayRanges: true })).toBe(true);

    expect(isValidExpression('A1:MYFUNC()')).toBe(false);
    expect(isValidExpression('A1:MYFUNC()', { looseRefCalls: true })).toBe(true);
  });

  test('distinguishes regular and XLSX modes', () => {
    expect(isValidExpression('=[1]!A1 + 1')).toBe(false);
    expect(isValidExpressionXlsx('=[1]!A1 + 1')).toBe(true);
  });
});
