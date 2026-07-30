export default function Table({
  columns,
  data,
  loading,
  emptyMessage = 'No records found.',
  keyField = 'id',
  skeletonRows = 5,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 font-medium">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading &&
            [...Array(skeletonRows)].map((_, i) => (
              <tr key={`skeleton-${i}`} className="border-b border-gray-100 last:border-b-0">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-gray-100" />
                  </td>
                ))}
              </tr>
            ))}

          {!loading && data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-gray-400">
                {emptyMessage}
              </td>
            </tr>
          )}

          {!loading &&
            data.map((row, idx) => (
              <tr
                key={row[keyField] ?? idx}
                className={`border-b border-gray-100 last:border-b-0 hover:bg-gray-50 ${
                  idx % 2 === 1 ? 'bg-gray-50/50' : ''
                }`}
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-gray-700">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
