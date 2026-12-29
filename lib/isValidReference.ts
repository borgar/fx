import { FX_PREFIX, REF_BEAM, REF_NAMED, REF_RANGE, REF_STRUCT, REF_TERNARY } from './constants.ts';
import { isValidName } from './isValidName.ts';
import { parseA1Ref, parseA1RefXlsx } from './parseA1Ref.ts';
import { parseR1C1Ref, parseR1C1RefXlsx } from './parseR1C1Ref.ts';
import { parseStructRef, parseStructRefXlsx } from './parseStructRef.ts';
import { tokenize, tokenizeXlsx } from './tokenize.ts';

const reBool = /^(?:true|false)$/i;

/**
 * Options for {@link isValidReference}.
 */
export type OptsIsValidReference = {
  /**
   * Enable recognizing names as valid references.
   * @defaultValue true
   */
  allowNamed?: boolean,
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

function checkValidReference (
  refString: string,
  options: OptsIsValidReference,
  xlsx: boolean
): boolean {
  if (typeof refString !== 'string' || !refString) {
    return false;
  }
  const {
    allowNamed = true,
    allowTernary = false,
    r1c1 = false
  } = options;

  const tokens = xlsx
    ? tokenizeXlsx(refString, { withLocation: false, mergeRefs: true, allowTernary, r1c1 })
    : tokenize(refString, { withLocation: false, mergeRefs: true, allowTernary, r1c1 });

  const tok = (tokens[0]?.type === FX_PREFIX && tokens.length === 2)
    ? tokens[1]
    : (tokens.length === 1 ? tokens[0] : undefined);

  if (!tok) {
    return false;
  }

  if (tok.type === REF_RANGE || tok.type === REF_BEAM || tok.type === REF_TERNARY) {
    const parseRangeRef = r1c1
      ? (xlsx ? parseR1C1RefXlsx : parseR1C1Ref)
      : (xlsx ? parseA1RefXlsx : parseA1Ref);
    const parsed = parseRangeRef(refString, { allowNamed: false, allowTernary });
    return Boolean(parsed && 'range' in parsed);
  }

  if (tok.type === REF_STRUCT) {
    const parsed = xlsx ? parseStructRefXlsx(refString) : parseStructRef(refString);
    if (!parsed) {
      return false;
    }
    if (parsed.table) {
      return !reBool.test(parsed.table) && (r1c1 || isValidName(parsed.table));
    }
    return true;
  }

  if (tok.type === REF_NAMED) {
    if (!allowNamed) {
      return false;
    }
    const parseNameRef = r1c1
      ? (xlsx ? parseR1C1RefXlsx : parseR1C1Ref)
      : (xlsx ? parseA1RefXlsx : parseA1Ref);
    const parsed = parseNameRef(refString, { allowNamed: true, allowTernary });
    if (!parsed || !('name' in parsed)) {
      return false;
    }
    return !reBool.test(parsed.name) && (r1c1 ? parsed.name.length <= 255 : isValidName(parsed.name));
  }

  return false;
}

/**
 * Determines whether a string is a valid reference (range, beam, named reference,
 * or structured reference).
 *
 * ```js
 * isValidReference('Sheet1!A1'); // => true
 * isValidReference('SUM(A1:B2)'); // => false
 * ```
 *
 * @see {@link OptsIsValidReference}
 * @param refString A string to check for reference validity.
 * @param [options] Options controlling reference recognition.
 * @returns `true` if the string is a valid reference, `false` otherwise.
 */
export function isValidReference (
  refString: string,
  options: OptsIsValidReference = {}
): boolean {
  return checkValidReference(refString, options, false);
}

/**
 * Determines whether a string is a valid reference in XLSX mode (range, beam,
 * named reference, or structured reference).
 *
 * @see {@link OptsIsValidReference}
 * @param refString A string to check for reference validity.
 * @param [options] Options controlling reference recognition.
 * @returns `true` if the string is a valid XLSX-mode reference, `false` otherwise.
 */
export function isValidReferenceXlsx (
  refString: string,
  options: OptsIsValidReference = {}
): boolean {
  return checkValidReference(refString, options, true);
}
