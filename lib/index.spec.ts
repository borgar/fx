import { describe, expect, it } from 'vitest';
import {
  addA1RangeBounds,
  fixTokenRanges,
  fixFormulaRanges,
  fromCol,
  isError,
  isFunction,
  isFxPrefix,
  isLiteral,
  isOperator,
  isRange,
  isReference,
  isValidExpression,
  isValidReference,
  isWhitespace,
  mergeRefTokens,
  nodeTypes,
  parse,
  parseA1Ref,
  parseR1C1Ref,
  parseStructRef,
  stringifyA1Ref,
  stringifyR1C1Ref,
  stringifyStructRef,
  toCol,
  tokenize,
  tokenTypes,
  translateFormulaToA1,
  translateTokensToA1,
  translateFormulaToR1C1,
  translateTokensToR1C1
} from './index.ts';

// What happens when B2:A1 -> should work!
describe('fx main interface', () => {
  it('addA1RangeBounds exists', () => {
    expect(typeof addA1RangeBounds === 'function').toBeTruthy();
  });
  it('fixTokenRanges exists', () => {
    expect(typeof fixTokenRanges === 'function').toBeTruthy();
  });
  it('fixFormulaRanges exists', () => {
    expect(typeof fixFormulaRanges === 'function').toBeTruthy();
  });
  it('fromCol exists', () => {
    expect(typeof fromCol === 'function').toBeTruthy();
  });
  it('isError exists', () => {
    expect(typeof isError === 'function').toBeTruthy();
  });
  it('isFunction exists', () => {
    expect(typeof isFunction === 'function').toBeTruthy();
  });
  it('isFxPrefix exists', () => {
    expect(typeof isFxPrefix === 'function').toBeTruthy();
  });
  it('isLiteral exists', () => {
    expect(typeof isLiteral === 'function').toBeTruthy();
  });
  it('isOperator exists', () => {
    expect(typeof isOperator === 'function').toBeTruthy();
  });
  it('isRange exists', () => {
    expect(typeof isRange === 'function').toBeTruthy();
  });
  it('isReference exists', () => {
    expect(typeof isReference === 'function').toBeTruthy();
  });
  it('isValidExpression exists', () => {
    expect(typeof isValidExpression === 'function').toBeTruthy();
  });
  it('isValidReference exists', () => {
    expect(typeof isValidReference === 'function').toBeTruthy();
  });
  it('isWhitespace exists', () => {
    expect(typeof isWhitespace === 'function').toBeTruthy();
  });
  it('mergeRefTokens exists', () => {
    expect(typeof mergeRefTokens === 'function').toBeTruthy();
  });
  it('parse exists', () => {
    expect(typeof parse === 'function').toBeTruthy();
  });
  it('parseA1Ref exists', () => {
    expect(typeof parseA1Ref === 'function').toBeTruthy();
  });
  it('parseR1C1Ref exists', () => {
    expect(typeof parseR1C1Ref === 'function').toBeTruthy();
  });
  it('parseStructRef exists', () => {
    expect(typeof parseStructRef === 'function').toBeTruthy();
  });
  it('stringifyA1Ref exists', () => {
    expect(typeof stringifyA1Ref === 'function').toBeTruthy();
  });
  it('stringifyR1C1Ref exists', () => {
    expect(typeof stringifyR1C1Ref === 'function').toBeTruthy();
  });
  it('stringifyStructRef exists', () => {
    expect(typeof stringifyStructRef === 'function').toBeTruthy();
  });
  it('toCol exists', () => {
    expect(typeof toCol === 'function').toBeTruthy();
  });
  it('tokenize exists', () => {
    expect(typeof tokenize === 'function').toBeTruthy();
  });
  it('translateFormulaToA1 exists', () => {
    expect(typeof translateFormulaToA1 === 'function').toBeTruthy();
  });
  it('translateTokensToA1 exists', () => {
    expect(typeof translateTokensToA1 === 'function').toBeTruthy();
  });
  it('translateFormulaToR1C1 exists', () => {
    expect(typeof translateFormulaToR1C1 === 'function').toBeTruthy();
  });
  it('translateTokensToR1C1 exists', () => {
    expect(typeof translateTokensToR1C1 === 'function').toBeTruthy();
  });
  it('nodeTypes exists', () => {
    expect(typeof nodeTypes === 'object').toBeTruthy();
  });
  it('tokenTypes exists', () => {
    expect(typeof tokenTypes === 'object').toBeTruthy();
  });
});
