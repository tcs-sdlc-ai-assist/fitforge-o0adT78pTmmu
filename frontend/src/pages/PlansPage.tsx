import React, { useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { WorkoutPlan } from '../types';
import type { Column } from '../components/common';
import {
  DataTable,
  Button,
  Tabs,
  StatusBadge,
  LoadingSpinner,
  Alert,
} from '../components/common';
import { useToast } from '../components/common';
import { Icon } from '../components/icons';
import { Layout } from '../components/layout';
import { getPlans, getTemplates, duplicatePlan } from '../api/plans';

const PlansPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const {
    data: plansData,
    isLoading: plansLoading,
    isError: plansError,
    error: plansErrorObj,
    refetch: refetchPlans,
  } = useQuery({
    queryKey: ['plans'],
    queryFn: () => getPlans(),
  });

  const {
    data: templatesData,
    isLoading: templatesLoading,
    isError: templatesError,
    error: templatesErrorObj,
    refetch: refetchTemplates,
  } = useQuery({
    queryKey: ['templates'],
    queryFn: () => getTemplates(),
  });

  const duplicateMutation = useMutation({
    mutationFn: duplicatePlan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      addToast('Plan duplicated successfully!', 'success');
    },
    onError: (err: Error) => {
      addToast(err.message || 'Failed to duplicate plan', 'error');
    },
  });

  const handleDuplicate = useCallback(
    (id: string) => {
      duplicateMutation.mutate(id);
    },
    [duplicateMutation]
  );

  const formatDate = useCallback((dateStr: string): string => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  }, []);

  const myPlansColumns: Column<WorkoutPlan>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Name',
        sortable: true,
        render: (item: WorkoutPlan) => (
          <span className="font-medium text-gray-900">{item.name}</span>
        ),
      },
      {
        key: 'days',
        header: 'Days',
        sortable: false,
        render: (item: WorkoutPlan) => (
          <span className="text-sm text-gray-700">
            {item.days.length} day{item.days.length !== 1 ? 's' : ''}
          </span>
        ),
      },
      {
        key: 'is_template',
        header: 'Type',
        sortable: false,
        render: (item: WorkoutPlan) =>
          item.is_template ? (
            <StatusBadge status="Template" variant="info" />
          ) : (
            <StatusBadge status="Personal" variant="neutral" />
          ),
      },
      {
        key: 'created_at',
        header: 'Created',
        sortable: true,
        render: (item: WorkoutPlan) => (
          <span className="text-sm text-gray-500">
            {formatDate(item.created_at)}
          </span>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (item: WorkoutPlan) => (
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleDuplicate(item.id)}
              disabled={duplicateMutation.isPending}
            >
              <Icon name="clipboard" size={14} className="mr-1" />
              Duplicate
            </Button>
          </div>
        ),
      },
    ],
    [formatDate, handleDuplicate, duplicateMutation.isPending]
  );

  const templateColumns: Column<WorkoutPlan>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Name',
        sortable: true,
        render: (item: WorkoutPlan) => (
          <span className="font-medium text-gray-900">{item.name}</span>
        ),
      },
      {
        key: 'days',
        header: 'Days',
        sortable: false,
        render: (item: WorkoutPlan) => (
          <span className="text-sm text-gray-700">
            {item.days.length} day{item.days.length !== 1 ? 's' : ''}
          </span>
        ),
      },
      {
        key: 'created_at',
        header: 'Created',
        sortable: true,
        render: (item: WorkoutPlan) => (
          <span className="text-sm text-gray-500">
            {formatDate(item.created_at)}
          </span>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (item: WorkoutPlan) => (
          <Button
            variant="primary"
            size="sm"
            onClick={() => handleDuplicate(item.id)}
            disabled={duplicateMutation.isPending}
            isLoading={duplicateMutation.isPending}
          >
            <Icon name="clipboard" size={14} className="mr-1" />
            Use Template
          </Button>
        ),
      },
    ],
    [formatDate, handleDuplicate, duplicateMutation.isPending]
  );

  const plans = plansData?.items ?? [];
  const templates = templatesData?.items ?? [];

  const plansErrorMessage = plansError
    ? (plansErrorObj as Error)?.message || 'Failed to load plans'
    : undefined;

  const templatesErrorMessage = templatesError
    ? (templatesErrorObj as Error)?.message || 'Failed to load templates'
    : undefined;

  const myPlansContent = (
    <div className="space-y-4">
      <DataTable<WorkoutPlan>
        columns={myPlansColumns}
        data={plans}
        isLoading={plansLoading}
        pagination
        emptyMessage="No workout plans yet"
        errorMessage={plansErrorMessage}
        onRetry={() => refetchPlans()}
      />
    </div>
  );

  const templatesContent = (
    <div className="space-y-4">
      <DataTable<WorkoutPlan>
        columns={templateColumns}
        data={templates}
        isLoading={templatesLoading}
        pagination
        emptyMessage="No templates available"
        errorMessage={templatesErrorMessage}
        onRetry={() => refetchTemplates()}
      />
    </div>
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Workout Plans</h1>
            <p className="mt-1 text-sm text-gray-500">
              Create and manage your workout plans
            </p>
          </div>
          <Button variant="primary" onClick={() => navigate('/plans/new')}>
            <svg
              className="mr-2 h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            New Plan
          </Button>
        </div>

        <Tabs
          tabs={[
            {
              id: 'my-plans',
              label: 'My Plans',
              content: myPlansContent,
            },
            {
              id: 'templates',
              label: 'Browse Templates',
              content: templatesContent,
            },
          ]}
          defaultTab="my-plans"
        />
      </div>
    </Layout>
  );
};

export default PlansPage;
