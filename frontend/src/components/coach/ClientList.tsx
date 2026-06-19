import React, { useMemo } from 'react';
import type { Column } from '../common';
import { DataTable, StatusBadge, Button } from '../common';

interface ClientRecord {
  id: string;
  display_name: string;
  email: string;
  status: string;
  adherence_percentage?: number;
  [key: string]: unknown;
}

interface ClientListProps {
  clients: ClientRecord[];
  onAssignPlan: (clientId: string) => void;
  onViewAdherence: (clientId: string) => void;
  isLoading?: boolean;
}

const statusVariantMap: Record<string, 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
  active: 'success',
  pending: 'warning',
  revoked: 'error',
};

export const ClientList: React.FC<ClientListProps> = ({
  clients,
  onAssignPlan,
  onViewAdherence,
  isLoading = false,
}) => {
  const columns: Column<ClientRecord>[] = useMemo(
    () => [
      {
        key: 'display_name',
        header: 'Name',
        sortable: true,
        render: (item) => (
          <span className="font-medium text-gray-900">{item.display_name}</span>
        ),
      },
      {
        key: 'email',
        header: 'Email',
        sortable: true,
      },
      {
        key: 'status',
        header: 'Link Status',
        sortable: true,
        render: (item) => (
          <StatusBadge
            status={item.status}
            variant={statusVariantMap[item.status] ?? 'neutral'}
          />
        ),
      },
      {
        key: 'adherence_percentage',
        header: 'Adherence',
        sortable: true,
        render: (item) => {
          const pct = item.adherence_percentage;
          if (pct == null) return <span className="text-gray-400">—</span>;
          const color =
            pct >= 80
              ? 'text-green-700'
              : pct >= 50
                ? 'text-yellow-700'
                : 'text-red-700';
          return <span className={`font-medium ${color}`}>{pct}%</span>;
        },
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (item) => (
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => onAssignPlan(item.id)}
            >
              Assign Plan
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onViewAdherence(item.id)}
            >
              Adherence
            </Button>
          </div>
        ),
      },
    ],
    [onAssignPlan, onViewAdherence],
  );

  return (
    <DataTable<ClientRecord>
      columns={columns}
      data={clients}
      isLoading={isLoading}
      searchable
      pagination
      emptyMessage="No clients linked yet"
    />
  );
};
