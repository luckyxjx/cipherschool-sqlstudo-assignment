import OpenAI from 'openai';
import { env } from '../config/env.js';

const client = env.openAiApiKey
  ? new OpenAI({
      apiKey: env.openAiApiKey,
      baseURL: env.openAiBaseUrl
    })
  : null;

const systemPrompt = [
  'You are an SQL teacher helping students solve practice assignments.',
  'Give hints only. do not  provide the full answer query',
  'Do not output more than some short bullets.',
  'Focus on debugging strategy, relevant SQL concepts, and what to inspect next.',
  'If the student query is empty, suggest a starting approach, tables to inspect, and likely query to use.',
  'If the student is close, point out what seems missing without revealing the final statement.'
].join(' ');

export const generateHint = async ({ assignment, sql }) => {
  if (!client) {
    return {
      hint: 'LLM API key is not configured. Add `OPENAI_API_KEY` in the server environment to enable hints.'
    };
  }

  const prompt = [
    `Assignment title: ${assignment.title}`,
    `Difficulty: ${assignment.difficulty}`,
    `Question: ${assignment.question}`,
    `Requirements: ${assignment.requirements.join('; ')}`,
    `Tables: ${assignment.sampleTables
      .map((table) => `${table.tableName}(${table.columns.map((col) => `${col.columnName} ${col.dataType}`).join(', ')})`)
      .join('; ')}`,
    `Student SQL: ${sql || '[empty]'}`,
    'Respond with hints only. No full solution query.'
  ].join('\n');

  const completion = await client.chat.completions.create({
    model: env.openAiModel,
    temperature: 0.4,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ]
  });

  return {
    hint: completion.choices[0]?.message?.content?.trim() || 'No hint available.'
  };
};
