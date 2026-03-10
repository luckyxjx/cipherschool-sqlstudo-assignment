import { useState } from 'react';
import { executeQuery, requestHint } from '../services/api';
import { DifficultyBadge } from '../ui/DifficultyBadge';
import { QueryEditor } from '../ui/QueryEditor';
import { ResultsTable } from '../ui/ResultsTable';
import { SampleDataViewer } from '../ui/SampleDataViewer';

const getStarterSql = (assignment, progress) =>
  progress?.sqlQuery ||
  `-- Write your query for ${assignment.title}\nSELECT *\nFROM ${assignment.sampleTables[0]?.tableName}\nLIMIT 10`;

export const AssignmentAttemptPage = ({ assignment, initialProgress, onBack }) => {
  const [sql, setSql] = useState(() => getStarterSql(assignment, initialProgress));
  const [queryState, setQueryState] = useState({
    loading: false,
    error: '',
    columns: [],
    rows: [],
    rowCount: 0,
    durationMs: null,
    isCorrect: false
  });
  const [hintState, setHintState] = useState({
    loading: false,
    text: ''
  });

  const runQuery = async () => {
    try {
      setQueryState((state) => ({ ...state, loading: true, error: '' }));
      const result = await executeQuery(assignment._id, sql);
      setQueryState({
        loading: false,
        error: '',
        columns: result.columns,
        rows: result.rows,
        rowCount: result.rowCount,
        durationMs: result.durationMs,
        isCorrect: Boolean(result.isCorrect)
      });
    } catch (error) {
      setQueryState((state) => ({
        ...state,
        loading: false,
        error: error.message,
        columns: [],
        rows: [],
        isCorrect: false
      }));
    }
  };

  const loadHint = async () => {
    try {
      setHintState({ loading: true, text: '' });
      const result = await requestHint(assignment._id, sql);
      setHintState({ loading: false, text: result.hint });
    } catch (error) {
      setHintState({ loading: false, text: error.message });
    }
  };

  return (
    <main className="page page--attempt">
      <header className="workspace-header">
        <button className="button button--ghost" onClick={onBack} type="button">
          Back
        </button>
        <div className="workspace-header__content">
          <p className="workspace-header__eyebrow">Assignment</p>
          <h1 className="workspace-header__title">{assignment.title}</h1>
          <DifficultyBadge difficulty={assignment.difficulty} />
        </div>
      </header>

      <section className="workspace-grid">
        <article className="panel panel--question">
          <div className="question-brief">
            <div className="question-brief__main">
              <h2 className="panel__title">Question</h2>
              <p className="panel__body">{assignment.question}</p>
            </div>
            <div className="question-brief__requirements">
              <h3 className="question-brief__label">Requirements</h3>
              <ul className="requirement-list">
                {assignment.requirements.map((item) => (
                  <li className="requirement-list__item" key={item}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>

        <div className="workspace-columns">
          <article className="panel panel--sample">
            <div className="panel__header">
              <h2 className="panel__title">Sample Data</h2>
              <p className="panel__meta">Check the columns and sample rows before running SQL.</p>
            </div>
            <SampleDataViewer tables={assignment.sampleTables} />
          </article>

          <div className="workspace-main">
            <article className="panel panel--editor">
              <div className="panel__header">
                <h2 className="panel__title">SQL Editor</h2>
                <div className="editor-actions">
                  <button className="button button--secondary" onClick={loadHint} type="button">
                    {hintState.loading ? 'Loading hint...' : 'Get hint'}
                  </button>
                  <button className="button button--primary" onClick={runQuery} type="button">
                    {queryState.loading ? 'Running...' : 'Run query'}
                  </button>
                </div>
              </div>
              <QueryEditor sql={sql} onChange={setSql} />
              <div className="hint-box">
                <h3 className="hint-box__title">Hint</h3>
                <p className="hint-box__content">{hintState.text || 'No hint requested yet.'}</p>
              </div>
            </article>

            <article className="panel panel--results">
              <div className="panel__header">
                <h2 className="panel__title">Results</h2>
                <p className="panel__meta">
                  {queryState.durationMs !== null
                    ? `${queryState.rowCount} rows in ${queryState.durationMs} ms`
                    : 'Run your query to see results.'}
                </p>
              </div>
              {queryState.durationMs !== null && !queryState.error && (
                <div className={`result-status ${queryState.isCorrect ? 'result-status--correct' : 'result-status--pending'}`}>
                  {queryState.isCorrect ? 'Result matches the expected output.' : 'Query ran, but the result is still different.'}
                </div>
              )}
              {queryState.error ? (
                <div className="result-error">{queryState.error}</div>
              ) : (
                <ResultsTable columns={queryState.columns} rows={queryState.rows} />
              )}
            </article>
          </div>
        </div>
      </section>
    </main>
  );
};
