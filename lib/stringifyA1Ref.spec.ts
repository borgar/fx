import { describe, test, expect } from 'vitest';
import { stringifyA1Ref, stringifyA1RefXlsx } from './stringifyA1Ref.ts';

describe('stringifyA1Ref', () => {
  const rangeA1 = { top: 0, bottom: 0, left: 0, right: 0 };

  test('basic stringification', () => {
    expect(stringifyA1Ref({ range: rangeA1 })).toBe('A1');
    expect(stringifyA1Ref({ context: [ 'Sheet1' ], range: rangeA1 })).toBe('Sheet1!A1');
    expect(stringifyA1Ref({ context: [ 'Sheet 1' ], range: rangeA1 })).toBe("'Sheet 1'!A1");
    expect(stringifyA1Ref({ context: [ 'MyFile.xlsx', 'Sheet1' ], range: rangeA1 })).toBe('[MyFile.xlsx]Sheet1!A1');
    expect(stringifyA1Ref({ context: [ 'My File.xlsx', 'Sheet1' ], range: rangeA1 })).toBe("'[My File.xlsx]Sheet1'!A1");
    expect(stringifyA1Ref({ context: [ 'MyFile.xlsx' ], range: rangeA1 })).toBe('MyFile.xlsx!A1');
    expect(stringifyA1Ref({ context: [ 'My File.xlsx' ], range: rangeA1 })).toBe("'My File.xlsx'!A1");
  });

  test('digit-leading sheet names are quoted', () => {
    expect(stringifyA1Ref({ context: [ '1040' ], range: rangeA1 })).toBe("'1040'!A1");
    expect(stringifyA1Ref({ context: [ '1', '1040' ], range: rangeA1 })).toBe("'[1]1040'!A1");
    expect(stringifyA1Ref({ context: [ '2024Budget' ], range: rangeA1 })).toBe("'2024Budget'!A1");
  });

  test('digit-leading prefixes are quoted for named references', () => {
    expect(stringifyA1Ref({ context: [ '1040' ], name: 'foo' })).toBe("'1040'!foo");
    expect(stringifyA1Ref({ context: [ '2024Budget' ], name: 'foo' })).toBe("'2024Budget'!foo");
    expect(stringifyA1Ref({ context: [ '1', '1040' ], name: 'foo' })).toBe("'[1]1040'!foo");
  });

  test('an external link index is not quoted', () => {
    expect(stringifyA1Ref({ context: [ '1', 'Sheet1' ], range: rangeA1 })).toBe('[1]Sheet1!A1');
    expect(stringifyA1Ref({ context: [ '12', 'Sheet1' ], range: rangeA1 })).toBe('[12]Sheet1!A1');
    expect(stringifyA1Ref({ context: [ '1', 'Sheet1' ], name: 'foo' })).toBe('[1]Sheet1!foo');
    // the exemption is the bracketed index only
    expect(stringifyA1Ref({ context: [ '1' ], range: rangeA1 })).toBe("'1'!A1");
    expect(stringifyA1Ref({ context: [ '1', 'Sheet 1' ], range: rangeA1 })).toBe("'[1]Sheet 1'!A1");
    expect(stringifyA1Ref({ context: [ '1040.xlsx', 'Sheet1' ], range: rangeA1 })).toBe("'[1040.xlsx]Sheet1'!A1");
  });

  test('named ranges', () => {
    expect(stringifyA1Ref({ name: 'foo' })).toBe('foo');
    expect(stringifyA1Ref({ context: [ 'Sheet1' ], name: 'foo' })).toBe('Sheet1!foo');
    expect(stringifyA1Ref({ context: [ 'Sheet 1' ], name: 'foo' })).toBe("'Sheet 1'!foo");
    expect(stringifyA1Ref({ context: [ 'MyFile.xlsx', 'Sheet1' ], name: 'foo' })).toBe('[MyFile.xlsx]Sheet1!foo');
    expect(stringifyA1Ref({ context: [ 'My File.xlsx', 'Sheet1' ], name: 'foo' })).toBe("'[My File.xlsx]Sheet1'!foo");
    expect(stringifyA1Ref({ context: [ 'MyFile.xlsx' ], name: 'foo' })).toBe('MyFile.xlsx!foo');
    expect(stringifyA1Ref({ context: [ 'My File.xlsx' ], name: 'foo' })).toBe("'My File.xlsx'!foo");
  });

  test('ignore workbookName/sheetName in non-XLSX mode', () => {
    // @ts-expect-error -- testing invalid input
    expect(stringifyA1Ref({ workbookName: 'MyFile.xlsx', sheetName: 'Sheet1', range: rangeA1 })).toBe('A1');
    // @ts-expect-error -- testing invalid input
    expect(stringifyA1Ref({ workbookName: 'MyFile.xlsx', sheetName: 'Sheet1', name: 'foo' })).toBe('foo');
  });

  test('should quote prefixes that look like A1 ranges', () => {
    expect(stringifyA1Ref({ context: [ 'Ab12' ], range: rangeA1 })).toBe("'Ab12'!A1");
    expect(stringifyA1Ref({ context: [ 'Sch1' ], range: rangeA1 })).toBe("'Sch1'!A1");
    expect(stringifyA1Ref({ context: [ 'Foo12345' ], range: rangeA1 })).toBe("'Foo12345'!A1");
  });

  test('should quote prefixes that read as booleans', () => {
    expect(stringifyA1Ref({ context: [ 'TRUE' ], range: rangeA1 })).toBe("'TRUE'!A1");
    expect(stringifyA1Ref({ context: [ 'False' ], range: rangeA1 })).toBe("'False'!A1");
    expect(stringifyA1Ref({ context: [ 'False:Jan' ], range: rangeA1 })).toBe("'False:Jan'!A1");
    expect(stringifyA1Ref({ context: [ 'Jan:true' ], range: rangeA1 })).toBe("'Jan:true'!A1");
    expect(stringifyA1Ref({ context: [ 'Truer' ], range: rangeA1 })).toBe('Truer!A1');
  });

  test('quotes characters above U+00AF that Excel refuses unquoted', () => {
    expect(stringifyA1Ref({ context: [ 'My\u00bbSheet' ], range: rangeA1 })).toBe("'My\u00bbSheet'!A1");
    expect(stringifyA1Ref({ context: [ 'My\u02efSheet' ], range: rangeA1 })).toBe("'My\u02efSheet'!A1");
    expect(stringifyA1Ref({ context: [ 'My\ufff8Sheet' ], range: rangeA1 })).toBe("'My\ufff8Sheet'!A1");
    expect(stringifyA1Ref({ context: [ 'Jan:My\u00bbSheet' ], range: rangeA1 })).toBe("'Jan:My\u00bbSheet'!A1");
    expect(stringifyA1Ref({ context: [ 'My\u00baSheet' ], range: rangeA1 })).toBe('My\u00baSheet!A1');
    expect(stringifyA1Ref({ context: [ 'My\u00bcSheet' ], range: rangeA1 })).toBe('My\u00bcSheet!A1');
    expect(stringifyA1Ref({ context: [ 'My\u02eeSheet' ], range: rangeA1 })).toBe('My\u02eeSheet!A1');
    expect(stringifyA1Ref({ context: [ 'My\ufff9Sheet' ], range: rangeA1 })).toBe('My\ufff9Sheet!A1');
    expect(stringifyA1Ref({ context: [ 'My\u{1f600}Sheet' ], range: rangeA1 })).toBe('My\u{1f600}Sheet!A1');
    expect(stringifyA1Ref({ context: [ 'My\u{1f600}Sheet' ], range: rangeA1 })).toBe('My\u{1f600}Sheet!A1');
    expect(stringifyA1Ref({ context: [ 'シート1' ], range: rangeA1 })).toBe('シート1!A1');
    expect(stringifyA1Ref({ context: [ '工作表1' ], range: rangeA1 })).toBe('工作表1!A1');
    expect(stringifyA1Ref({ context: [ 'แผ่นที่.๑๓' ], range: rangeA1 })).toBe('แผ่นที่.๑๓!A1');
  });

  test('quotes characters that Excel for Windows refuses unquoted', () => {
    expect(stringifyA1Ref({ context: [ 's_\u037f' ], range: rangeA1 })).toBe("'s_\u037f'!A1");
    expect(stringifyA1Ref({ context: [ 's_\u0524' ], range: rangeA1 })).toBe("'s_\u0524'!A1");
    expect(stringifyA1Ref({ context: [ 'b_\u037f.xlsx', 'Sheet1' ], range: rangeA1 })).toBe("'[b_\u037f.xlsx]Sheet1'!A1");
  });

  test('quotes characters that Excel for Windows refuses unquoted only at the start of a sheet name', () => {
    expect(stringifyA1Ref({ context: [ '\u0300s' ], range: rangeA1 })).toBe("'\u0300s'!A1");
    expect(stringifyA1Ref({ context: [ 's\u0300' ], range: rangeA1 })).toBe('s\u0300!A1');
    expect(stringifyA1Ref({ context: [ 'Jan:\u0300s' ], range: rangeA1 })).toBe("'Jan:\u0300s'!A1");
    expect(stringifyA1Ref({ context: [ 'Book.xlsx', '\u0300s' ], range: rangeA1 })).toBe("'[Book.xlsx]\u0300s'!A1");
    expect(stringifyA1Ref({ context: [ '\u0300b.xlsx', 'Sheet1' ], range: rangeA1 })).toBe('[\u0300b.xlsx]Sheet1!A1');
  });

  test('3D references are quoted per endpoint', () => {
    expect(stringifyA1Ref({ context: [ 'Jan:Dec' ], range: rangeA1 })).toBe('Jan:Dec!A1');
    expect(stringifyA1Ref({ context: [ 'Sheet 1:Sheet 2' ], range: rangeA1 })).toBe("'Sheet 1:Sheet 2'!A1");
    expect(stringifyA1Ref({ context: [ 'Sheet1:Sheet 2' ], range: rangeA1 })).toBe("'Sheet1:Sheet 2'!A1");
    expect(stringifyA1Ref({ context: [ 'Sheet 1:Sheet2' ], range: rangeA1 })).toBe("'Sheet 1:Sheet2'!A1");
    expect(stringifyA1Ref({ context: [ '1:5' ], range: rangeA1 })).toBe("'1:5'!A1");
    expect(stringifyA1Ref({ context: [ 'A1:B2' ], range: rangeA1 })).toBe("'A1:B2'!A1");
    expect(stringifyA1Ref({ context: [ 'A:C' ], range: rangeA1 })).toBe("'A:C'!A1");
    expect(stringifyA1Ref({ context: [ 'B:C' ], range: rangeA1 })).toBe("'B:C'!A1");
    expect(stringifyA1Ref({ context: [ 'C:D' ], range: rangeA1 })).toBe("'C:D'!A1");
    expect(stringifyA1Ref({ context: [ 'A:B' ], range: rangeA1 })).toBe('A:B!A1');
    expect(stringifyA1Ref({ context: [ 'AA:AB' ], range: rangeA1 })).toBe('AA:AB!A1');
    expect(stringifyA1Ref({ context: [ 'A:AB' ], range: rangeA1 })).toBe('A:AB!A1');
    expect(stringifyA1Ref({ context: [ 'Book.xlsx', 'Sheet1:Sheet2' ], range: rangeA1 })).toBe('[Book.xlsx]Sheet1:Sheet2!A1');
    expect(stringifyA1Ref({ context: [ 'Book.xlsx', 'Sheet1' ], range: rangeA1 })).toBe('[Book.xlsx]Sheet1!A1');
    expect(stringifyA1Ref({ context: [ 'Book.xlsx', 'S1:S3' ], range: rangeA1 })).toBe("'[Book.xlsx]S1:S3'!A1");
    expect(stringifyA1Ref({ context: [ 'Book.xlsx', 'S1:S3' ], range: rangeA1 })).toBe("'[Book.xlsx]S1:S3'!A1");
  });

  test('only the sheet scope is split on ":"', () => {
    expect(stringifyA1Ref({ context: [ 'D:\\Reports\\Sales.xlsx' ], name: 'namedrange' })).toBe("'D:\\Reports\\Sales.xlsx'!namedrange");
    expect(stringifyA1RefXlsx({ workbookName: 'D:\\Reports\\Sales.xlsx', name: 'namedrange' })).toBe("'[D:\\Reports\\Sales.xlsx]'!namedrange");
    expect(stringifyA1Ref({ context: [ '/Users/username/Spreadsheets/Alpha:Delta' ], name: 'foo' })).toBe("'/Users/username/Spreadsheets/Alpha:Delta'!foo");
    expect(stringifyA1RefXlsx({ workbookName: '/Users/username/Spreadsheets/Alpha:Delta', name: 'foo' })).toBe("'[/Users/username/Spreadsheets/Alpha:Delta]'!foo");
    expect(stringifyA1Ref({ context: [ 'Sales:Marketing' ], name: 'foo' })).toBe("'Sales:Marketing'!foo");
    expect(stringifyA1RefXlsx({ workbookName: 'Sales:Marketing', name: 'foo' })).toBe("'[Sales:Marketing]'!foo");
    expect(stringifyA1Ref({ context: [ 'a:b', 'Book.xlsx', 'Sheet1' ], range: rangeA1 })).toBe("'a:b[Book.xlsx]Sheet1'!A1");
  });
});

describe('stringifyA1Ref in XLSX mode', () => {
  const rangeA1 = { top: 0, bottom: 0, left: 0, right: 0 };

  test('basic stringification', () => {
    expect(stringifyA1RefXlsx({ range: rangeA1 })).toBe('A1');
    expect(stringifyA1RefXlsx({ sheetName: 'Sheet1', range: rangeA1 })).toBe('Sheet1!A1');
    expect(stringifyA1RefXlsx({ sheetName: 'Sheet 1', range: rangeA1 })).toBe("'Sheet 1'!A1");
    expect(stringifyA1RefXlsx({ workbookName: 'MyFile.xlsx', sheetName: 'Sheet1', range: rangeA1 })).toBe('[MyFile.xlsx]Sheet1!A1');
    expect(stringifyA1RefXlsx({ workbookName: 'My File.xlsx', sheetName: 'Sheet1', range: rangeA1 })).toBe("'[My File.xlsx]Sheet1'!A1");
    expect(stringifyA1RefXlsx({ workbookName: 'MyFile.xlsx', range: rangeA1 })).toBe('[MyFile.xlsx]!A1');
    expect(stringifyA1RefXlsx({ workbookName: 'My File.xlsx', range: rangeA1 })).toBe("'[My File.xlsx]'!A1");
  });

  test('named ranges', () => {
    expect(stringifyA1RefXlsx({ name: 'foo' })).toBe('foo');
    expect(stringifyA1RefXlsx({ sheetName: 'Sheet1', name: 'foo' })).toBe('Sheet1!foo');
    expect(stringifyA1RefXlsx({ sheetName: 'Sheet 1', name: 'foo' })).toBe("'Sheet 1'!foo");
    expect(stringifyA1RefXlsx({ workbookName: 'MyFile.xlsx', sheetName: 'Sheet1', name: 'foo' })).toBe('[MyFile.xlsx]Sheet1!foo');
    expect(stringifyA1RefXlsx({ workbookName: 'My File.xlsx', sheetName: 'Sheet1', name: 'foo' })).toBe("'[My File.xlsx]Sheet1'!foo");
    expect(stringifyA1RefXlsx({ workbookName: 'MyFile.xlsx', name: 'foo' })).toBe('[MyFile.xlsx]!foo');
    expect(stringifyA1RefXlsx({ workbookName: 'My File.xlsx', name: 'foo' })).toBe("'[My File.xlsx]'!foo");
  });

  test('ignore context in XLSX mode', () => {
    // @ts-expect-error -- testing invalid input
    expect(stringifyA1RefXlsx({ context: [ 'MyFile.xlsx', 'Sheet1' ], range: rangeA1 })).toBe('A1');
    // @ts-expect-error -- testing invalid input
    expect(stringifyA1RefXlsx({ context: [ 'MyFile.xlsx', 'Sheet1' ], name: 'foo' })).toBe('foo');
  });

  test('should quote prefixes that look like ranges', () => {
    expect(stringifyA1RefXlsx({ sheetName: 'C', range: rangeA1 })).toBe("'C'!A1");
    expect(stringifyA1RefXlsx({ sheetName: 'R', range: rangeA1 })).toBe("'R'!A1");
    expect(stringifyA1RefXlsx({ sheetName: 'RC', range: rangeA1 })).toBe("'RC'!A1");
    expect(stringifyA1RefXlsx({ sheetName: 'Ab12', range: rangeA1 })).toBe("'Ab12'!A1");
    expect(stringifyA1RefXlsx({ sheetName: 'Sch1', range: rangeA1 })).toBe("'Sch1'!A1");
    expect(stringifyA1RefXlsx({ sheetName: 'Foo12345', range: rangeA1 })).toBe("'Foo12345'!A1");
    expect(stringifyA1RefXlsx({ workbookName: 'Ab12', range: rangeA1 })).toBe("'[Ab12]'!A1");
    expect(stringifyA1RefXlsx({ workbookName: 'Sch1', range: rangeA1 })).toBe("'[Sch1]'!A1");
    expect(stringifyA1RefXlsx({ workbookName: 'Foo12345', range: rangeA1 })).toBe("'[Foo12345]'!A1");
  });

  test('digit-leading sheet and workbook names are quoted', () => {
    expect(stringifyA1RefXlsx({ sheetName: '1040', range: rangeA1 })).toBe("'1040'!A1");
    expect(stringifyA1RefXlsx({ sheetName: '2024Budget', range: rangeA1 })).toBe("'2024Budget'!A1");
    expect(stringifyA1RefXlsx({ workbookName: '1040.xlsx', range: rangeA1 })).toBe("'[1040.xlsx]'!A1");
    expect(stringifyA1RefXlsx({ workbookName: '1040.xlsx', sheetName: 'Sheet1', range: rangeA1 })).toBe("'[1040.xlsx]Sheet1'!A1");
    expect(stringifyA1RefXlsx({ workbookName: '1040.xlsx', name: 'foo' })).toBe("'[1040.xlsx]'!foo");
    expect(stringifyA1RefXlsx({ sheetName: '1040', name: 'foo' })).toBe("'1040'!foo");
  });

  test('quotes characters that Excel for Windows refuses unquoted', () => {
    expect(stringifyA1RefXlsx({ sheetName: 's_\u037f', range: rangeA1 })).toBe("'s_\u037f'!A1");
    expect(stringifyA1RefXlsx({ sheetName: '\u0300s', range: rangeA1 })).toBe("'\u0300s'!A1");
    expect(stringifyA1RefXlsx({ sheetName: 's\u0300', range: rangeA1 })).toBe('s\u0300!A1');
    expect(stringifyA1RefXlsx({ workbookName: '\u0300b.xlsx', sheetName: 'Sheet1', range: rangeA1 })).toBe('[\u0300b.xlsx]Sheet1!A1');
  });

  test('an external link index is not quoted', () => {
    expect(stringifyA1RefXlsx({ workbookName: '1', sheetName: 'Sheet1', range: rangeA1 })).toBe('[1]Sheet1!A1');
    expect(stringifyA1RefXlsx({ workbookName: '12', sheetName: 'Sheet1', range: rangeA1 })).toBe('[12]Sheet1!A1');
    expect(stringifyA1RefXlsx({ workbookName: '1', range: rangeA1 })).toBe('[1]!A1');
    expect(stringifyA1RefXlsx({ workbookName: '1', sheetName: 'Sheet1', name: 'foo' })).toBe('[1]Sheet1!foo');
    expect(stringifyA1RefXlsx({ workbookName: '1', name: 'foo' })).toBe('[1]!foo');
    // the exemption is the bracketed index only
    expect(stringifyA1RefXlsx({ workbookName: '1', sheetName: '1040', range: rangeA1 })).toBe("'[1]1040'!A1");
    expect(stringifyA1RefXlsx({ workbookName: '1', sheetName: 'Sheet 1', range: rangeA1 })).toBe("'[1]Sheet 1'!A1");
  });
});

describe('stringifyA1Ref with forceQuotes', () => {
  const rangeA1 = { top: 0, bottom: 0, left: 0, right: 0 };

  test('quotes prefixes that would not otherwise be quoted', () => {
    expect(stringifyA1Ref({ context: [ 'Sheet1' ], range: rangeA1 }, true)).toBe("'Sheet1'!A1");
    expect(stringifyA1Ref({ context: [ 'Sheet1' ], name: 'foo' }, true)).toBe("'Sheet1'!foo");
    expect(stringifyA1Ref({ context: [ 'MyFile.xlsx', 'Sheet1' ], range: rangeA1 }, true)).toBe("'[MyFile.xlsx]Sheet1'!A1");
    expect(stringifyA1Ref({ context: [ 'Jan:Dec' ], range: rangeA1 }, true)).toBe("'Jan:Dec'!A1");
  });

  test('prefixes that are quoted anyway are unaffected', () => {
    expect(stringifyA1Ref({ context: [ 'Sheet 1' ], range: rangeA1 }, true)).toBe("'Sheet 1'!A1");
    expect(stringifyA1Ref({ context: [ "O'Neil" ], range: rangeA1 }, true)).toBe("'O''Neil'!A1");
  });

  test('defaults to quoting only when needed', () => {
    expect(stringifyA1Ref({ context: [ 'Sheet1' ], range: rangeA1 })).toBe('Sheet1!A1');
    expect(stringifyA1Ref({ context: [ 'Sheet1' ], range: rangeA1 }, false)).toBe('Sheet1!A1');
  });

  test('an empty prefix stays empty', () => {
    expect(stringifyA1Ref({ range: rangeA1 }, true)).toBe('A1');
    expect(stringifyA1Ref({ context: [], range: rangeA1 }, true)).toBe('A1');
    expect(stringifyA1Ref({ name: 'foo' }, true)).toBe('foo');
  });
});

describe('stringifyA1Ref with forceQuotes in XLSX mode', () => {
  const rangeA1 = { top: 0, bottom: 0, left: 0, right: 0 };

  test('quotes prefixes that would not otherwise be quoted', () => {
    expect(stringifyA1RefXlsx({ sheetName: 'Sheet1', range: rangeA1 }, true)).toBe("'Sheet1'!A1");
    expect(stringifyA1RefXlsx({ sheetName: 'Sheet1', name: 'foo' }, true)).toBe("'Sheet1'!foo");
    expect(stringifyA1RefXlsx({ workbookName: 'MyFile.xlsx', sheetName: 'Sheet1', range: rangeA1 }, true)).toBe("'[MyFile.xlsx]Sheet1'!A1");
    expect(stringifyA1RefXlsx({ workbookName: 'MyFile.xlsx', range: rangeA1 }, true)).toBe("'[MyFile.xlsx]'!A1");
  });

  test('prefixes that are quoted anyway are unaffected', () => {
    expect(stringifyA1RefXlsx({ sheetName: 'Sheet 1', range: rangeA1 }, true)).toBe("'Sheet 1'!A1");
  });

  test('defaults to quoting only when needed', () => {
    expect(stringifyA1RefXlsx({ sheetName: 'Sheet1', range: rangeA1 })).toBe('Sheet1!A1');
    expect(stringifyA1RefXlsx({ sheetName: 'Sheet1', range: rangeA1 }, false)).toBe('Sheet1!A1');
  });

  test('an empty prefix stays empty', () => {
    expect(stringifyA1RefXlsx({ range: rangeA1 }, true)).toBe('A1');
    expect(stringifyA1RefXlsx({ workbookName: '', sheetName: '', range: rangeA1 }, true)).toBe('A1');
    expect(stringifyA1RefXlsx({ name: 'foo' }, true)).toBe('foo');
  });
});
