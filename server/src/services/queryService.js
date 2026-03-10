import { pgPool } from '../config/db.js';
import { env } from '../config/env.js';
import { normalizeSql, validateSql } from '../utils/sqlSafety.js';

const quoteIdentifier = (value) => `"${String(value).replace(/"/g, '""')}"`;

export const executeAssignmentQuery = async ({ sql, workspaceSchema }) => {
  const validationError = validateSql(sql);
  const normalizedSql = normalizeSql(sql);

  if (validationError) {
    return {
      ok: false,
      error: validationError,
      columns: [],
      rows: []
    };
  }

  const client = await pgPool.connect();
  const startedAt = Date.now();

  try {
    await client.query('BEGIN');
    await client.query('SET LOCAL default_transaction_read_only = on');
    await client.query(`SET LOCAL statement_timeout = ${env.queryTimeoutMs}`);
    await client.query(`SET LOCAL search_path TO ${quoteIdentifier(workspaceSchema)}`);

    const result = await client.query(normalizedSql);
    await client.query('ROLLBACK');

    return {
      ok: true,
      columns: result.fields.map((field) => field.name),
      rows: result.rows,
      rowCount: result.rowCount,
      durationMs: Date.now() - startedAt,
      error: null
    };
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // Ignore rollback errors after failed execution.
    }

    return {
      ok: false,
      error: error.message || 'Query execution failed.',
      columns: [],
      rows: [],
      durationMs: Date.now() - startedAt
    };
  } finally {
    client.release();
  }
};
