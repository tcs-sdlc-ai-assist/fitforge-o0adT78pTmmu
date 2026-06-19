import React, { useState, useMemo, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { CoachClientLink } from '../types';
import {
  Card,
  Button,
  StatusBadge,
  ConfirmDialog,
  Alert,
  LoadingSpinner,
  EmptyState,
} from '../components/common';
import { useToast } from '../components/common';
import { Layout } from '../components/layout';
import { Icon } from '../components/icons';
import { useAuth } from '../hooks/useAuth';
import { acceptLink, revokeLink } from '../api/coach';
import apiClient from '../api/client';

async function getMyLinks(): Promise<CoachClientLink[]> {
  const response = await apiClient.get<CoachClientLink[]>('/api/v1/coach/my-links');
  return response.data;
}

const statusVariantMap: Record<string, 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
  active: 'success',
  pending: 'warning',
  revoked: 'error',
};

const ClientLinkPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [revokeTarget, setRevokeTarget] = useState<CoachClientLink | null>(null);

  const {
    data: links,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['my-coach-links'],
    queryFn: getMyLinks,
  });

  const acceptMutation = useMutation({
    mutationFn: (linkId: string) => acceptLink({ link_id: linkId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-coach-links'] });
      addToast('Link request accepted', 'success');
    },
    onError: () => {
      addToast('Failed to accept link request. Please try again.', 'error');
    },
  });

  const revokeMutation = useMutation({
    mutationFn: revokeLink,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-coach-links'] });
      addToast('Coach link revoked', 'success');
      setRevokeTarget(null);
    },
    onError: () => {
      addToast('Failed to revoke link. Please try again.', 'error');
      setRevokeTarget(null);
    },
  });

  const handleReject = useCallback(
    (linkId: string) => {
      revokeMutation.mutate(linkId);
    },
    [revokeMutation],
  );

  const pendingLinks = useMemo(
    () => (links ?? []).filter((l) => l.status === 'pending'),
    [links],
  );

  const activeLinks = useMemo(
    () => (links ?? []).filter((l) => l.status === 'active'),
    [links],
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Coach Links</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your coach connections — accept pending requests or revoke active
            links.
          </p>
        </div>

        {isError && (
          <Alert variant="error" title="Failed to load links">
            Something went wrong while fetching your coach links.{' '}
            <button
              type="button"
              onClick={() => refetch()}
              className="font-medium underline hover:text-red-900 transition-colors"
            >
              Retry
            </button>
          </Alert>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <>
            <Card
              header={
                <div className="flex items-center gap-2">
                  <Icon name="bell" size={20} className="text-yellow-500" />
                  <h2 className="text-lg font-semibold text-gray-900">
                    Pending Requests
                  </h2>
                  {pendingLinks.length > 0 && (
                    <span className="ml-auto rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
                      {pendingLinks.length}
                    </span>
                  )}
                </div>
              }
            >
              {pendingLinks.length === 0 ? (
                <EmptyState
                  icon={
                    <svg
                      className="h-12 w-12 text-gray-300"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                      />
                    </svg>
                  }
                  title="No pending requests"
                  description="You don't have any pending coach link requests."
                />
              ) : (
                <ul className="divide-y divide-gray-200" role="list">
                  {pendingLinks.map((link) => (
                    <li
                      key={link.id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                          <Icon name="user" size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            Coach ID: {link.coach_id}
                          </p>
                          <p className="text-xs text-gray-500">
                            Requested{' '}
                            {new Date(link.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <StatusBadge
                          status="Pending"
                          variant={statusVariantMap[link.status]}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => acceptMutation.mutate(link.id)}
                          isLoading={acceptMutation.isPending}
                        >
                          <Icon name="check" size={16} className="mr-1" />
                          Accept
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleReject(link.id)}
                          isLoading={revokeMutation.isPending}
                        >
                          <Icon name="x" size={16} className="mr-1" />
                          Reject
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card
              header={
                <div className="flex items-center gap-2">
                  <Icon name="users" size={20} className="text-green-500" />
                  <h2 className="text-lg font-semibold text-gray-900">
                    Active Coaches
                  </h2>
                  {activeLinks.length > 0 && (
                    <span className="ml-auto rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                      {activeLinks.length}
                    </span>
                  )}
                </div>
              }
            >
              {activeLinks.length === 0 ? (
                <EmptyState
                  icon={
                    <svg
                      className="h-12 w-12 text-gray-300"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                  }
                  title="No active coaches"
                  description="You don't have any active coach connections yet."
                />
              ) : (
                <ul className="divide-y divide-gray-200" role="list">
                  {activeLinks.map((link) => (
                    <li
                      key={link.id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-700">
                          <Icon name="user" size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            Coach ID: {link.coach_id}
                          </p>
                          <p className="text-xs text-gray-500">
                            Linked since{' '}
                            {new Date(link.updated_at).toLocaleDateString()}
                          </p>
                        </div>
                        <StatusBadge
                          status="Active"
                          variant={statusVariantMap[link.status]}
                        />
                      </div>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setRevokeTarget(link)}
                      >
                        Revoke
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </>
        )}

        <ConfirmDialog
          isOpen={!!revokeTarget}
          onClose={() => setRevokeTarget(null)}
          onConfirm={() => {
            if (revokeTarget) {
              revokeMutation.mutate(revokeTarget.id);
            }
          }}
          title="Revoke Coach Link"
          message="Are you sure you want to revoke this coach connection? Your coach will no longer be able to view your data or assign plans."
          confirmLabel="Revoke"
          cancelLabel="Cancel"
          variant="danger"
        />
      </div>
    </Layout>
  );
};

export default ClientLinkPage;
