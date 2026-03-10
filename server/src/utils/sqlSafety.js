const WRITE_KEYWORDS = [
  'INSERT',
  'UPDATE',
  'DELETE',
  'DROP',
  'ALTER',
  'TRUNCATE',
  'CREATE',
  'GRANT',
  'REVOKE',
  'COPY',
  'MERGE',
  'CALL'
];

const ALLOWED_OPENERS = ['SELECT', 'WITH', 'EXPLAIN'];

export const normalizeSql = (rawSql) => `${rawSql || ''}`.trim().replace(/;+\s*$/, '');

export const validateSql = (rawSql) => {
  const originalSql = `${rawSql || ''}`.trim();
  const sql = normalizeSql(rawSql);

  if (!sql) {
    return 'Enter a SQL query before execution.';
  }

  if (sql.includes(';') || /;+\s*;/.test(originalSql)) {
    return 'Only a single statement is allowed. Remove semicolons and run one query at a time.';
  }

  const normalized = sql.replace(/\s+/g, ' ').toUpperCase();
  const opener = normalized.split(' ')[0];

  if (!ALLOWED_OPENERS.includes(opener)) {
    return 'Only read-only SQL statements are allowed: SELECT, WITH, or EXPLAIN.';
  }

  const matchedWriteKeyword = WRITE_KEYWORDS.find((keyword) =>
    new RegExp(`\\b${keyword}\\b`, 'i').test(normalized)
  );

  if (matchedWriteKeyword) {
    return `The query contains a restricted keyword: ${matchedWriteKeyword}.`;
  }

  return null;
};
