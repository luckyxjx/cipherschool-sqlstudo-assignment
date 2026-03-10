import Editor from '@monaco-editor/react';

export const QueryEditor = ({ sql, onChange }) => (
  <div className="query-editor">
    <Editor
      defaultLanguage="sql"
      height="260px"
      value={sql}
      onChange={(value) => onChange(value || '')}
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        scrollBeyondLastLine: false,
        padding: { top: 16 },
        wordWrap: 'on'
      }}
      theme="vs-dark"
      loading={<textarea className="query-editor__fallback" value={sql} readOnly />}
    />
  </div>
);
