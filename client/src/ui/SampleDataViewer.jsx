export const SampleDataViewer = ({ tables }) => (
  <div className="sample-viewer">
    {tables.map((table) => (
      <section className="sample-table" key={table.tableName}>
        <div className="sample-table__header">
          <h3 className="sample-table__title">{table.tableName}</h3>
          <p className="sample-table__schema">
            {table.columns.map((column) => `${column.columnName} ${column.dataType}`).join(' | ')}
          </p>
        </div>
        <div className="sample-table__scroll">
          <table>
            <thead>
              <tr>
                {table.columns.map((column) => (
                  <th key={column.columnName}>{column.columnName}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, index) => (
                <tr key={`${table.tableName}-${index}`}>
                  {table.columns.map((column) => (
                    <td key={`${table.tableName}-${index}-${column.columnName}`}>
                      {String(row[column.columnName] ?? 'NULL')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    ))}
  </div>
);
