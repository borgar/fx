import { parse, type OptsParse } from './parse.ts';
import { tokenize, tokenizeXlsx } from './tokenize.ts';

/**
 * Options for {@link isValidExpression}.
 */
export type OptsIsValidExpression = OptsParse & {
  /**
   * Enables the recognition of ternary ranges in the style of `A1:A` or `A1:1`.
   * These are supported by Google Sheets but not Excel. See: [References.md](./References.md).
   * @defaultValue false
   */
  allowTernary?: boolean,
  /**
   * Ranges are expected to be in the R1C1 style format rather than the more popular A1 style.
   * @defaultValue false
   */
  r1c1?: boolean
};

function checkValidExpression (
  formula: string,
  options: OptsIsValidExpression,
  xlsx: boolean
): boolean {
  if (typeof formula !== 'string' || !formula) {
    return false;
  }
  const tokOpts = {
    withLocation: false,
    allowTernary: options.allowTernary ?? false,
    r1c1: options.r1c1 ?? false
  };
  try {
    const tokens = xlsx
      ? tokenizeXlsx(formula, tokOpts)
      : tokenize(formula, tokOpts);
    parse(tokens, options);
    return true;
  }
  catch {
    return false;
  }
}

/**
 * Determines whether a formula or expression string is syntactically valid.
 *
 * ```js
 * isValidExpression('SUM(A1:B2,(A2*10))'); // => true
 * isValidExpression('SUM(A1:B2'); // => false
 * ```
 *
 * @see {@link OptsIsValidExpression}
 * @param formula An Excel formula or expression string to validate.
 * @param [options] Options controlling tokenizer and parser behavior.
 * @returns `true` if the expression parses without error, `false` otherwise.
 */
export function isValidExpression (
  formula: string,
  options: OptsIsValidExpression = {}
): boolean {
  return checkValidExpression(formula, options, false);
}

/**
 * Determines whether a formula or expression string is syntactically valid in XLSX mode.
 *
 * @see {@link OptsIsValidExpression}
 * @param formula An Excel formula or expression string to validate.
 * @param [options] Options controlling tokenizer and parser behavior.
 * @returns `true` if the XLSX-mode expression parses without error, `false` otherwise.
 */
export function isValidExpressionXlsx (
  formula: string,
  options: OptsIsValidExpression = {}
): boolean {
  return checkValidExpression(formula, options, true);
}
