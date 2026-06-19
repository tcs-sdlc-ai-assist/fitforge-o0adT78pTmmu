import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { WorkoutPlan } from '../../types';
import { Modal, Button, FormField } from '../common';
import { useToast } from '../common';
import { getPlans } from '../../api/plans';
import { assignPlan } from '../../api/coach';

interface AssignPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientId: string;
}

export const AssignPlanModal: React.FC<AssignPlanModalProps> = ({
  isOpen,
  onClose,
  clientId,
}) => {
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [error, setError] = useState('');
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const {
    data: plansData,
    isLoading: plansLoading,
  } = useQuery({
    queryKey: ['plans'],
    queryFn: () => getPlans(),
    enabled: isOpen,
  });

  const assignMutation = useMutation({
    mutationFn: assignPlan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coach-clients'] });
      addToast('Plan assigned successfully', 'success');
      handleClose();
    },
    onError: () => {
      addToast('Failed to assign plan. Please try again.', 'error');
    },
  });

  const handleClose = () => {
    setSelectedPlanId('');
    setError('');
    onClose();
  };

  const handleConfirm = () => {
    if (!selectedPlanId) {
      setError('Please select a plan');
      return;
    }
    setError('');
    assignMutation.mutate({ client_id: clientId, plan_id: selectedPlanId });
  };

  const plans: WorkoutPlan[] = plansData?.items ?? [];

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Assign Plan to Client">
      <div className="space-y-4">
        <div className="mb-4">
          <label
            htmlFor="field-plan-select"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Select Plan
            <span className="text-error ml-1">*</span>
          </label>
          {plansLoading ? (
            <div className="flex items-center gap-2 text-sm text-gray-500 py-2">
              <svg
                className="animate-spin h-4 w-4 text-primary-600"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Loading plans…
            </div>
          ) : (
            <select
              id="field-plan-select"
              value={selectedPlanId}
              onChange={(e) => {
                setSelectedPlanId(e.target.value);
                if (error) setError('');
              }}
              aria-required
              aria-invalid={!!error}
              aria-describedby={error ? 'plan-select-error' : undefined}
              className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 transition-colors focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">— Choose a plan —</option>
              {plans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name}
                </option>
              ))}
            </select>
          )}
          {error && (
            <p id="plan-select-error" role="alert" className="mt-1 text-sm text-error">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={assignMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleConfirm}
            isLoading={assignMutation.isPending}
            disabled={plansLoading}
          >
            Assign Plan
          </Button>
        </div>
      </div>
    </Modal>
  );
};
