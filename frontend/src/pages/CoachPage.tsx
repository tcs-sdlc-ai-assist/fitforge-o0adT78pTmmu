import React, { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AdherenceStats, LinkRequest } from '../types';
import { Card, Button, Modal, Alert, LoadingSpinner } from '../components/common';
import { useToast } from '../components/common';
import { Layout } from '../components/layout';
import { Icon } from '../components/icons';
import { useAuth } from '../hooks/useAuth';
import { getClients, getAdherence, initiateLink } from '../api/coach';
import { ClientList } from '../components/coach/ClientList';
import { AssignPlanModal } from '../components/coach/AssignPlanModal';
import { LinkRequestForm } from '../components/coach/LinkRequestForm';

const CoachPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [adherenceClientId, setAdherenceClientId] = useState<string | null>(null);

  const {
    data: clientsData,
    isLoading: clientsLoading,
    isError: clientsError,
    refetch: refetchClients,
  } = useQuery({
    queryKey: ['coach-clients'],
    queryFn: () => getClients(),
    enabled: user?.role === 'coach',
  });

  const {
    data: adherenceData,
    isLoading: adherenceLoading,
  } = useQuery({
    queryKey: ['coach-adherence', adherenceClientId],
    queryFn: () => getAdherence(adherenceClientId!),
    enabled: !!adherenceClientId,
  });

  const linkMutation = useMutation({
    mutationFn: initiateLink,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coach-clients'] });
      addToast('Link request sent successfully', 'success');
      setLinkModalOpen(false);
    },
    onError: () => {
      addToast('Failed to send link request. Please try again.', 'error');
    },
  });

  const handleAssignPlan = useCallback((clientId: string) => {
    setSelectedClientId(clientId);
    setAssignModalOpen(true);
  }, []);

  const handleViewAdherence = useCallback((clientId: string) => {
    setAdherenceClientId(clientId);
  }, []);

  const handleLinkSubmit = useCallback(
    (data: LinkRequest) => {
      linkMutation.mutate(data);
    },
    [linkMutation],
  );

  const clients = useMemo(() => {
    const items = clientsData?.items ?? [];
    return items.map((client: Record<string, unknown>) => ({
      ...client,
      id: client.id as string,
      display_name: (client.display_name as string) ?? 'Unknown',
      email: (client.email as string) ?? '',
      status: (client.status as string) ?? 'active',
      adherence_percentage: client.adherence_percentage as number | undefined,
    }));
  }, [clientsData]);

  if (user?.role !== 'coach') {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto py-12">
          <Alert variant="info" title="Coach Access Required">
            This page is for coaches only. If you are a client looking to manage your
            coach links, please visit the{' '}
            <a
              href="/client-links"
              className="font-medium underline hover:text-blue-900 transition-colors"
            >
              Client Link Page
            </a>
            .
          </Alert>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Coach Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your clients, assign plans, and track adherence.
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => setLinkModalOpen(true)}
          >
            <Icon name="plus" size={18} className="mr-2" />
            Link New Client
          </Button>
        </div>

        {clientsError && (
          <Alert variant="error" title="Failed to load clients">
            Something went wrong while fetching your client list.{' '}
            <button
              type="button"
              onClick={() => refetchClients()}
              className="font-medium underline hover:text-red-900 transition-colors"
            >
              Retry
            </button>
          </Alert>
        )}

        <Card
          header={
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Your Clients</h2>
              <span className="text-sm text-gray-500">
                {clients.length} client{clients.length !== 1 ? 's' : ''}
              </span>
            </div>
          }
        >
          <ClientList
            clients={clients}
            onAssignPlan={handleAssignPlan}
            onViewAdherence={handleViewAdherence}
            isLoading={clientsLoading}
          />
        </Card>

        {adherenceClientId && (
          <Card
            header={
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Adherence Details
                </h2>
                <button
                  type="button"
                  onClick={() => setAdherenceClientId(null)}
                  className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                  aria-label="Close adherence details"
                >
                  <Icon name="x" size={20} />
                </button>
              </div>
            }
          >
            {adherenceLoading ? (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner size="md" />
              </div>
            ) : adherenceData ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-lg bg-primary-50 p-4 text-center">
                  <p className="text-sm font-medium text-primary-700">Total Assigned</p>
                  <p className="mt-1 text-2xl font-bold text-primary-900">
                    {adherenceData.total_assigned}
                  </p>
                </div>
                <div className="rounded-lg bg-green-50 p-4 text-center">
                  <p className="text-sm font-medium text-green-700">Total Completed</p>
                  <p className="mt-1 text-2xl font-bold text-green-900">
                    {adherenceData.total_completed}
                  </p>
                </div>
                <div className="rounded-lg bg-secondary-50 p-4 text-center">
                  <p className="text-sm font-medium text-secondary-700">
                    Adherence Rate
                  </p>
                  <p className="mt-1 text-2xl font-bold text-secondary-900">
                    {adherenceData.adherence_percentage}%
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500 py-4 text-center">
                No adherence data available for this client.
              </p>
            )}
          </Card>
        )}

        <Modal
          isOpen={linkModalOpen}
          onClose={() => setLinkModalOpen(false)}
          title="Link New Client"
        >
          <LinkRequestForm
            onSubmit={handleLinkSubmit}
            isLoading={linkMutation.isPending}
            onCancel={() => setLinkModalOpen(false)}
          />
        </Modal>

        <AssignPlanModal
          isOpen={assignModalOpen}
          onClose={() => setAssignModalOpen(false)}
          clientId={selectedClientId}
        />
      </div>
    </Layout>
  );
};

export default CoachPage;
