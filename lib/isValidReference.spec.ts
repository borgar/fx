import { describe, expect, test } from 'vitest';
import { isValidReference, isValidReferenceXlsx } from './isValidReference.ts';

describe('isValidReference', () => {
  test('accepts A1 cell, range, beam, and 3D references', () => {
    expect(isValidReference('A1')).toBe(true);
    expect(isValidReference('$A$1:$B$2')).toBe(true);
    expect(isValidReference('A1.:.B2')).toBe(true);
    expect(isValidReference('A:B')).toBe(true);
    expect(isValidReference('1:10')).toBe(true);
    expect(isValidReference('Sheet1!A1')).toBe(true);
    expect(isValidReference("'Sheet 1'!A1:B2")).toBe(true);
    expect(isValidReference('[Book1.xlsx]Sheet1!A1')).toBe(true);
    expect(isValidReference('Jan:Dec!A1')).toBe(true);
    expect(isValidReference("='[Workbook.xlsx]Sheet1'!A1")).toBe(true);
  });

  test('accepts named and structured references by default', () => {
    expect(isValidReference('my_name')).toBe(true);
    expect(isValidReference('Sheet1!my_name')).toBe(true);
    expect(isValidReference('Table1[Column1]')).toBe(true);
    expect(isValidReference('Table1[[#Totals],[Column2]]')).toBe(true);
    expect(isValidReference('[@Foo]')).toBe(true);
  });

  test('respects allowNamed: false', () => {
    expect(isValidReference('my_name', { allowNamed: false })).toBe(false);
    expect(isValidReference('Sheet1!my_name', { allowNamed: false })).toBe(false);
    expect(isValidReference('XFE1048577', { allowNamed: false })).toBe(false);
    expect(isValidReference('Sheet1!A1', { allowNamed: false })).toBe(true);
    expect(isValidReference('Table1[Column1]', { allowNamed: false })).toBe(true);
  });

  test('respects allowTernary option', () => {
    expect(isValidReference('A1:A')).toBe(false);
    expect(isValidReference('B3:2')).toBe(false);
    expect(isValidReference('A1:A', { allowTernary: true })).toBe(true);
    expect(isValidReference('B3:2', { allowTernary: true })).toBe(true);
  });

  test('respects r1c1 option', () => {
    expect(isValidReference('R1C1')).toBe(false);
    expect(isValidReference('R[-1]C[2]')).toBe(false);
    expect(isValidReference('R1C1', { r1c1: true })).toBe(true);
    expect(isValidReference('Sheet1!R[-1]C[2]:R5C5', { r1c1: true })).toBe(true);
    expect(isValidReference('R[1048576]', { r1c1: true })).toBe(false);
    expect(isValidReference('R:C', { r1c1: true })).toBe(false);
  });

  test('rejects expressions, literals, and malformed references', () => {
    expect(isValidReference('')).toBe(false);
    expect(isValidReference('=')).toBe(false);
    expect(isValidReference(' A1 ')).toBe(false);
    expect(isValidReference('TRUE')).toBe(false);
    expect(isValidReference('FALSE')).toBe(false);
    expect(isValidReference('Sheet1!TRUE')).toBe(false);
    expect(isValidReference('123')).toBe(false);
    expect(isValidReference('"Sheet1!A1"')).toBe(false);
    expect(isValidReference('A1+B2')).toBe(false);
    expect(isValidReference('SUM(A1:B2)')).toBe(false);
    expect(isValidReference('Sheet1!A1:Sheet2!B2')).toBe(false);
    expect(isValidReference('a:b:c!A1')).toBe(false);
    expect(isValidReference('foo:[1]bar!A1')).toBe(false);
    // @ts-expect-error testing non-string input
    expect(isValidReference(123)).toBe(false);
  });

  test('distinguishes regular and XLSX modes for workbook-only prefixes', () => {
    expect(isValidReference('[Book1.xlsx]!A1')).toBe(false);
    expect(isValidReferenceXlsx('[Book1.xlsx]!A1')).toBe(true);
    expect(isValidReference('[1]!name')).toBe(false);
    expect(isValidReferenceXlsx('[1]!name')).toBe(true);
    expect(isValidReference("'Sheet1:Sheet2'!name")).toBe(true);
    expect(isValidReferenceXlsx("'Sheet1:Sheet2'!name")).toBe(false);
  });
});
