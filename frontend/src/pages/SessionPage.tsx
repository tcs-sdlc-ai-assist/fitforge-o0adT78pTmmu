import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { WorkoutPlan, Session, SetLogCreate, Exercise } from '../types';
import { Card, Button, Alert, LoadingSpinner, EmptyState } from '../components/common';
import { useToast } from '../components/common';
import { getPlans } from '../api/plans';
import { getExercises } from '../api/exercises';
import { startSession, logSet, completeSession } from '../api/sessions';
import { SetLogger } from '../components/sessions/SetLogger';
import { RestTimer } from '../components/sessions/RestTimer';

const calculate1RM = (weight: number, reps: number): number => {
  if (reps <= 0 || weight <= 0) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
};

const SessionPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [showRestTimer, setShowRestTimer] = useState(false);
  const [loggingSetExercise, setLoggingSetExercise] = useState<string | null>(null);

  const {
    data: plansData,
    isLoading: plansLoading,
    isError: plansError,
  } = useQuery({
    queryKey: ['plans'],
    queryFn: () => getPlans({ page: 1, page_size: 100 }),
  });

  const {
    data: exercisesData,
    isLoading: exercisesLoading,
  } = useQuery({
    queryKey: ['exercises'],
    queryFn: () => getExercises({ page: 1, page_size: 200 }),
  });

  const exerciseMap = useMemo(() => {
    const map = new Map<string, Exercise>();
    if (exercisesData?.items) {
      for (const ex of exercisesData.items) {
        map.set(ex.id, ex);
      }
    }
    return map;
  }, [exercisesData]);

  const startMutation = useMutation({
    mutationFn: startSession,
    onSuccess: (session) => {
      setActiveSession(session);
      addToast('Session started!', 'success');
    },
    onError: () => {
      addToast('Failed to start session. Please try again.', 'error');
    },
  });

  const logSetMutation = useMutation({
    mutationFn: (data: SetLogCreate) => {
      if (!activeSession) throw new Error('No active session');
      return logSet(activeSession.id, data);
    },
    onSuccess: (updatedSession) => {
      setActiveSession(updatedSession);
      setShowRestTimer(true);
      setLoggingSetExercise(null);
    },
    onError: () => {
      setLoggingSetExercise(null);
      addToast('Failed to log set. Please try again.', 'error');
    },
  });

  const completeMutation = useMutation({
    mutationFn: () => {
      if (!activeSession) throw new Error('No active session');
      return completeSession(activeSession.id);
    },
    onSuccess: () => {
      addToast('Session completed! Great workout!', 'success');
      setActiveSession(null);
      setSelectedPlanId('');
      setShowRestTimer(false);
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
    onError: () => {
      addToast('Failed to complete session. Please try again.', 'error');
    },
  });

  const handleStartSession = () => {
    if (!selectedPlanId) return;
    startMutation.mutate({ plan_id: selectedPlanId });
  };

  const handleLogSet = (exerciseId: string, data: SetLogCreate) => {
    setLoggingSetExercise(exerciseId);
    logSetMutation.mutate(data);
  };

  const handleCompleteSession = () => {
    completeMutation.mutate();
  };

  const selectedPlan = useMemo(() => {
    if (!activeSession || !plansData?.items) return null;
    return plansData.items.find((p) => p.id === activeSession.plan_id) ?? null;
  }, [activeSession, plansData]);

  const totalVolume = activeSession?.total_volume ?? 0;
  const estimated1RM = activeSession?.estimated_1rm ?? 0;

  const localBest1RM = useMemo(() => {
    if (!activeSession?.sets.length) return 0;
    return Math.max(
      ...activeSession.sets.map((s) => calculate1RM(s.weight, s.reps))
    );
  }, [activeSession]);

  const display1RM = estimated1RM > 0 ? estimated1RM : localBest1RM;

  if (plansLoading || exercisesLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (plansError) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Alert variant="error" title="Error loading plans">
          Could not load your workout plans. Please refresh the page and try again.
        </Alert>
      </div>
    );
  }

  const plans = plansData?.items ?? [];

  if (!activeSession) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Start Workout Session</h1>

        {plans.length === 0 ? (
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
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
            }
            title="No Workout Plans"
            description="Create a workout plan first to start a session."
          />
        ) : (
          <Card>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="plan-select"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Select a Workout Plan
                  <span className="text-error ml-1">*</span>
                </label>
                <select
                  id="plan-select"
                  value={selectedPlanId}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                    setSelectedPlanId(e.target.value)
                  }
                  aria-required="true"
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 transition-colors focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">-- Choose a plan --</option>
                  {plans.map((plan: WorkoutPlan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                variant="primary"
                onClick={handleStartSession}
                isLoading={startMutation.isPending}
                disabled={!selectedPlanId}
              >
                <svg
                  className="h-5 w-5 mr-2"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  />
                </svg>
                Start Session
              </Button>
            </div>
          </Card>
        )}
      </div>
    );
  }

  const todayExercises =
    selectedPlan?.days.flatMap((day) => day.exercises) ?? [];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Active Session</h1>
          {selectedPlan && (
            <p className="text-sm text-gray-500 mt-1">{selectedPlan.name}</p>
          )}
        </div>
        <Button
          variant="primary"
          onClick={handleCompleteSession}
          isLoading={completeMutation.isPending}
        >
          <svg
            className="h-5 w-5 mr-2"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          Complete Session
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <div className="text-center">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Total Volume
            </p>
            <p className="mt-1 text-2xl font-bold text-primary-600">
              {totalVolume.toLocaleString()} <span className="text-sm font-normal text-gray-500">kg</span>
            </p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Est. 1RM
            </p>
            <p className="mt-1 text-2xl font-bold text-secondary-600">
              {display1RM > 0 ? display1RM : '—'}{' '}
              {display1RM > 0 && (
                <span className="text-sm font-normal text-gray-500">kg</span>
              )}
            </p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Sets Logged
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {activeSession.sets.length}
            </p>
          </div>
        </Card>
      </div>

      {showRestTimer && (
        <Card className="mb-6">
          <div className="flex flex-col items-center">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Rest Timer</h2>
            <RestTimer
              duration={90}
              onComplete={() => setShowRestTimer(false)}
            />
            <button
              type="button"
              onClick={() => setShowRestTimer(false)}
              className="mt-3 text-sm text-gray-500 hover:text-gray-700 underline transition-colors"
            >
              Skip rest
            </button>
          </div>
        </Card>
      )}

      <div className="space-y-6">
        {todayExercises.length === 0 ? (
          <EmptyState
            title="No Exercises"
            description="This plan has no exercises configured."
          />
        ) : (
          todayExercises.map((planExercise, idx) => {
            const exercise = exerciseMap.get(planExercise.exercise_id);
            const exerciseName = exercise?.name ?? `Exercise ${idx + 1}`;
            const exerciseMuscle = exercise?.muscle_group ?? '';

            const loggedSetsForExercise = activeSession.sets.filter(
              (s) =>
                s.set_number >= idx * planExercise.sets + 1 &&
                s.set_number <= (idx + 1) * planExercise.sets
            );

            const setNumbers = Array.from(
              { length: planExercise.sets },
              (_, i) => idx * planExercise.sets + i + 1
            );

            return (
              <Card
                key={`${planExercise.exercise_id}-${idx}`}
                header={
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-gray-900">
                        {exerciseName}
                      </h3>
                      {exerciseMuscle && (
                        <p className="text-xs text-gray-500">{exerciseMuscle}</p>
                      )}
                    </div>
                    <div className="text-right text-xs text-gray-500">
                      <p>Target: {planExercise.sets} × {planExercise.reps} reps</p>
                      <p>@ {planExercise.target_weight} kg</p>
                    </div>
                  </div>
                }
              >
                <div className="space-y-3">
                  {setNumbers.map((setNum) => {
                    const alreadyLogged = loggedSetsForExercise.some(
                      (s) => s.set_number === setNum
                    );

                    if (alreadyLogged) {
                      const logged = activeSession.sets.find(
                        (s) => s.set_number === setNum
                      );
                      return (
                        <div
                          key={setNum}
                          className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3"
                        >
                          <span className="text-sm font-medium text-gray-700">
                            Set {setNum - idx * planExercise.sets}
                          </span>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>{logged?.weight ?? 0} kg</span>
                            <span>{logged?.reps ?? 0} reps</span>
                            <svg
                              className="h-5 w-5 text-green-500"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                              aria-hidden="true"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <SetLogger
                        key={setNum}
                        setNumber={setNum - idx * planExercise.sets}
                        onLog={(data) =>
                          handleLogSet(planExercise.exercise_id, {
                            ...data,
                            set_number: setNum,
                          })
                        }
                        isLoading={
                          logSetMutation.isPending &&
                          loggingSetExercise === planExercise.exercise_id
                        }
                      />
                    );
                  })}
                </div>
              </Card>
            );
          })
        )}
      </div>

      <div className="mt-8 flex justify-center">
        <Button
          variant="primary"
          size="lg"
          onClick={handleCompleteSession}
          isLoading={completeMutation.isPending}
        >
          <svg
            className="h-5 w-5 mr-2"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          Complete Session
        </Button>
      </div>
    </div>
  );
};

export default SessionPage;
