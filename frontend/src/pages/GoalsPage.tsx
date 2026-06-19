import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/layout';
import { Card, Button, FormField, Alert, EmptyState, LoadingSpinner } from '../components/common';
import { useToast } from '../components/common/ToastProvider';
import { getGoal, setGoal } from '../api/goals';
import type { Goal, GoalCreate, MacroTargets } from '../types';

const GoalsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [targetWeight, setTargetWeight] = useState<string>('');
  const [calories, setCalories] = useState<string>('');
  const [protein, setProtein] = useState<string>('');
  const [carbs, setCarbs] = useState<string>('');
  const [fat, setFat] = useState<string>('');
  const [showForm, setShowForm] = useState(false);

  const {
    data: goal,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<Goal>({
    queryKey: ['goal'],
    queryFn: getGoal,
    retry: 1,
  });

  const mutation = useMutation({
    mutationFn: (data: GoalCreate) => setGoal(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goal'] });
      addToast('Goal saved successfully!', 'success');
      setShowForm(false);
    },
    onError: () => {
      addToast('Failed to save goal. Please try again.', 'error');
    },
  });

  useEffect(() => {
    if (goal) {
      setTargetWeight(goal.target_weight != null ? String(goal.target_weight) : '');
      setCalories(goal.macro_targets?.calories != null ? String(goal.macro_targets.calories) : '');
      setProtein(goal.macro_targets?.protein != null ? String(goal.macro_targets.protein) : '');
      setCarbs(goal.macro_targets?.carbs != null ? String(goal.macro_targets.carbs) : '');
      setFat(goal.macro_targets?.fat != null ? String(goal.macro_targets.fat) : '');
    }
  }, [goal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const macroTargets: MacroTargets = {};
    if (calories) macroTargets.calories = Number(calories);
    if (protein) macroTargets.protein = Number(protein);
    if (carbs) macroTargets.carbs = Number(carbs);
    if (fat) macroTargets.fat = Number(fat);

    const payload: GoalCreate = {};
    if (targetWeight) payload.target_weight = Number(targetWeight);
    if (Object.keys(macroTargets).length > 0) payload.macro_targets = macroTargets;

    mutation.mutate(payload);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-24">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  if (isError) {
    const errMsg =
      error instanceof Error ? error.message : 'Something went wrong loading your goal.';

    return (
      <Layout>
        <div className="max-w-2xl mx-auto py-8 px-4">
          <Alert variant="error" title="Failed to load goal">
            <p>{errMsg}</p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3"
              onClick={() => refetch()}
            >
              Retry
            </Button>
          </Alert>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto py-8 px-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Goals</h1>

        {!goal && !showForm && (
          <EmptyState
            icon={
              <svg
                className="h-12 w-12"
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
                  d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                />
              </svg>
            }
            title="Set Your First Goal"
            description="Define your target weight and daily macro targets to start tracking your progress."
            action={
              <Button onClick={() => setShowForm(true)}>Set Goal</Button>
            }
          />
        )}

        {goal && !showForm && (
          <Card
            header={
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Current Goal</h2>
                <Button variant="secondary" size="sm" onClick={() => setShowForm(true)}>
                  Edit
                </Button>
              </div>
            }
          >
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Target Weight</dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">
                  {goal.target_weight != null ? `${goal.target_weight} kg` : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Calories</dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">
                  {goal.macro_targets?.calories != null ? `${goal.macro_targets.calories} kcal` : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Protein</dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">
                  {goal.macro_targets?.protein != null ? `${goal.macro_targets.protein} g` : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Carbs</dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">
                  {goal.macro_targets?.carbs != null ? `${goal.macro_targets.carbs} g` : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Fat</dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">
                  {goal.macro_targets?.fat != null ? `${goal.macro_targets.fat} g` : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">
                  {new Date(goal.updated_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </dd>
              </div>
            </dl>
          </Card>
        )}

        {showForm && (
          <Card
            header={
              <h2 className="text-lg font-semibold text-gray-900">
                {goal ? 'Edit Goal' : 'Set Your Goal'}
              </h2>
            }
          >
            <form onSubmit={handleSubmit} className="space-y-1">
              <FormField
                label="Target Weight (kg)"
                name="target_weight"
                type="number"
                value={targetWeight}
                onChange={(e) => setTargetWeight(e.target.value)}
                placeholder="e.g. 75"
              />

              <h3 className="text-sm font-semibold text-gray-700 pt-2 pb-1">
                Daily Macro Targets
              </h3>

              <FormField
                label="Calories (kcal)"
                name="calories"
                type="number"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                placeholder="e.g. 2000"
              />

              <FormField
                label="Protein (g)"
                name="protein"
                type="number"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                placeholder="e.g. 150"
              />

              <FormField
                label="Carbs (g)"
                name="carbs"
                type="number"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                placeholder="e.g. 200"
              />

              <FormField
                label="Fat (g)"
                name="fat"
                type="number"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                placeholder="e.g. 65"
              />

              <div className="flex items-center gap-3 pt-4">
                <Button type="submit" isLoading={mutation.isPending}>
                  Save Goal
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowForm(false);
                    if (goal) {
                      setTargetWeight(goal.target_weight != null ? String(goal.target_weight) : '');
                      setCalories(goal.macro_targets?.calories != null ? String(goal.macro_targets.calories) : '');
                      setProtein(goal.macro_targets?.protein != null ? String(goal.macro_targets.protein) : '');
                      setCarbs(goal.macro_targets?.carbs != null ? String(goal.macro_targets.carbs) : '');
                      setFat(goal.macro_targets?.fat != null ? String(goal.macro_targets.fat) : '');
                    }
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default GoalsPage;
