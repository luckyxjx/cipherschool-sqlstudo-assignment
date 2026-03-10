export const ResultsTable = ({ columns, rows }) => {
  if (!columns.length) {
    return <div className="empty-state empty-state--panel">No result set yet.</div>;
  }

  return (
    <div className="result-table">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={`${rowIndex}-${JSON.stringify(row)}`}>
              {columns.map((column) => (
                <td key={`${rowIndex}-${column}`}>{String(row[column] ?? 'NULL')}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
