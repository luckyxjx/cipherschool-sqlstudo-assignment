const normalizeScalar = (value) => {
  if (value === null || value === undefined) {
    return null;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === 'number') {
    return Number(value);
  }

  return String(value).trim();
};

const normalizeRow = (row) => {
  const normalizedEntries = Object.entries(row)
    .map(([key, value]) => [key, normalizeScalar(value)])
    .sort(([left], [right]) => left.localeCompare(right));

  return Object.fromEntries(normalizedEntries);
};

const normalizeRows = (rows) => rows.map(normalizeRow);

const stableSerialize = (value) => JSON.stringify(value);

const compareTable = (actualRows, expectedRows) => {
  const actual = normalizeRows(actualRows).map(stableSerialize).sort();
  const expected = normalizeRows(expectedRows).map(stableSerialize).sort();
  return JSON.stringify(actual) === JSON.stringify(expected);
};

const compareColumn = (actualRows, expectedColumn) => {
  const flattened = actualRows.flatMap((row) => Object.values(normalizeRow(row)));
  return JSON.stringify(flattened) === JSON.stringify(expectedColumn.map(normalizeScalar));
};

const compareSingleValue = (actualRows, expectedValue) => {
  if (!actualRows.length) {
    return false;
  }

  const firstRowValues = Object.values(normalizeRow(actualRows[0]));
  return firstRowValues.length === 1 && firstRowValues[0] === normalizeScalar(expectedValue);
};

const compareCount = (actualRows, expectedValue) => actualRows.length === Number(expectedValue);

export const evaluateExpectedOutput = ({ rows, expectedOutput }) => {
  if (!expectedOutput?.type) {
    return { isMatch: false, reason: 'No expected output configured.' };
  }

  switch (expectedOutput.type) {
    case 'table':
      return { isMatch: compareTable(rows, expectedOutput.value || []) };
    case 'row':
      return { isMatch: compareTable(rows, [expectedOutput.value || {}]) };
    case 'column':
      return { isMatch: compareColumn(rows, expectedOutput.value || []) };
    case 'single_value':
      return { isMatch: compareSingleValue(rows, expectedOutput.value) };
    case 'count':
      return { isMatch: compareCount(rows, expectedOutput.value) };
    default:
      return { isMatch: false, reason: `Unsupported expected output type: ${expectedOutput.type}` };
  }
};
