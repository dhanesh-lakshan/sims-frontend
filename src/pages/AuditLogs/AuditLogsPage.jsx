import { useEffect, useState } from 'react';
import Table from '../../components/Table';
import Pagination from '../../components/Pagination';
import { getAuditLogs } from '../../api/auditLogApi';
import { useToast } from '../../hooks/useToast';
import { usePagination } from '../../hooks/usePagination';
import { formatDateTime } from '../../utils/formatters';

export default function AuditLogsPage() {
  const toast = useToast();
  const { page, size, setPage } = usePagination(15);

  const [logs, setLogs] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getAuditLogs({ page, size })
      .then(({ data }) => {
        const result = data.data || {};
        setLogs(result.content || []);
        setTotalPages(result.totalPages ?? 0);
        setTotalElements(result.totalElements ?? (result.content || []).length);
      })
      .catch(() => toast.error('Failed to load audit logs.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const columns = [
    { key: 'createdAt', header: 'When', render: (r) => formatDateTime(r.createdAt) },
    { key: 'performedBy', header: 'Performed By' },
    { key: 'action', header: 'Action' },
    { key: 'entityName', header: 'Entity' },
    { key: 'entityId', header: 'Entity ID' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Audit Logs</h1>
        <p className="text-sm text-gray-500">A record of actions performed across the system.</p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <Table columns={columns} data={logs} loading={loading} emptyMessage="No audit log entries found." />
        <Pagination page={page} totalPages={totalPages} totalElements={totalElements} onPageChange={setPage} />
      </div>
    </div>
  );
}
