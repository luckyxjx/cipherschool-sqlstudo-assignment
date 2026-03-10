import fs from 'fs/promises';
import path from 'path';
import mongoose from 'mongoose';
import pg from 'pg';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';
import { Assignment } from '../models/Assignment.js';

const { Client } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATASET_PATH = path.resolve(__dirname, '../../../CipherSqlStudio-assignment.json');

const normalizeDifficulty = (value) => {
  const candidate = String(value || '').trim();
  if (['Easy', 'Medium', 'Hard'].includes(candidate)) {
    return candidate;
  }
  return 'Medium';
};

const slugify = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);

const inferBrief = (question) => `${question}`.slice(0, 96);

const inferRequirements = (tables) => {
  const tableNames = tables.map((table) => table.tableName).join(', ');
  return [
    `Use the available table${tables.length > 1 ? 's' : ''}: ${tableNames}`,
    'Return only the result required by the question',
    'Write a read-only SQL query'
  ];
};

const normalizeAssignment = (item, index) => ({
  title: item.title,
  brief: item.brief || inferBrief(item.question),
  description: item.brief || item.question,
  difficulty: normalizeDifficulty(item.difficulty || item.description),
  question: item.question,
  requirements: item.requirements?.length ? item.requirements : inferRequirements(item.sampleTables || []),
  workspaceSchema: item.workspaceSchema || `assignment_${index + 1}_${slugify(item.title)}`,
  sampleTables: item.sampleTables || [],
  expectedOutput: item.expectedOutput || { type: 'table', value: [] },
  createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
  updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date()
});

const quoteIdentifier = (value) => `"${String(value).replace(/"/g, '""')}"`;

const literalSql = (value) => {
  if (value === null || value === undefined) {
    return 'NULL';
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : 'NULL';
  }

  if (typeof value === 'boolean') {
    return value ? 'TRUE' : 'FALSE';
  }

  return `'${String(value).replace(/'/g, "''")}'`;
};

const createTableSql = (schemaName, table) => {
  const columnsSql = table.columns
    .map((column) => `${quoteIdentifier(column.columnName)} ${column.dataType}`)
    .join(', ');

  return `CREATE TABLE ${quoteIdentifier(schemaName)}.${quoteIdentifier(table.tableName)} (${columnsSql})`;
};

const insertRowsSql = (schemaName, table) => {
  if (!table.rows?.length) {
    return null;
  }

  const columnNames = table.columns.map((column) => quoteIdentifier(column.columnName)).join(', ');
  const valuesSql = table.rows
    .map((row) => {
      const rowValues = table.columns.map((column) => literalSql(row[column.columnName])).join(', ');
      return `(${rowValues})`;
    })
    .join(', ');

  return `INSERT INTO ${quoteIdentifier(schemaName)}.${quoteIdentifier(table.tableName)} (${columnNames}) VALUES ${valuesSql}`;
};

const loadAssignments = async () => {
  const raw = await fs.readFile(DATASET_PATH, 'utf8');
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed)) {
    throw new Error('Dataset must contain a top-level array of assignments.');
  }

  return parsed.map(normalizeAssignment);
};

const postgresSetup = async (assignments) => {
  const client = new Client({ connectionString: env.postgresUrl });
  await client.connect();

  for (const assignment of assignments) {
    await client.query(`DROP SCHEMA IF EXISTS ${quoteIdentifier(assignment.workspaceSchema)} CASCADE`);
    await client.query(`CREATE SCHEMA ${quoteIdentifier(assignment.workspaceSchema)}`);

    for (const table of assignment.sampleTables) {
      await client.query(createTableSql(assignment.workspaceSchema, table));
      const insertSql = insertRowsSql(assignment.workspaceSchema, table);
      if (insertSql) {
        await client.query(insertSql);
      }
    }
  }

  await client.end();
};

const run = async () => {
  try {
    const assignments = await loadAssignments();
    await mongoose.connect(env.mongoUri);
    await Assignment.deleteMany({});
    await Assignment.insertMany(assignments);
    await postgresSetup(assignments);
    console.log(`Seed complete: loaded ${assignments.length} assignments from ${path.basename(DATASET_PATH)}`);
  } catch (error) {
    console.error('Seed failed', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
};

run();
