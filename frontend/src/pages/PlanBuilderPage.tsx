import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { PlanDay, PlanExercise, Exercise } from '../types';
import { Card, Button, FormField, Alert, LoadingSpinner } from '../components/common';
import { useToast } from '../components/common';
import { Icon } from '../components/icons';
import { Layout } from '../components/layout';
import { createPlan } from '../api/plans';
import { getExercises } from '../api/exercises';
import { PlanDayEditor } from '../components/plans/PlanDayEditor';
import clsx from 'clsx';

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

const STEP_LABELS = ['Plan Details', 'Add Days & Exercises', 'Review & Save'];

interface PlanFormState {
  name: string;
  is_template: boolean;
  days: PlanDay[];
}

const PlanBuilderPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState<PlanFormState>({
    name: '',
    is_template: false,
    days: [],
  });

  const {
    data: exercisesData,
    isLoading: exercisesLoading,
    isError: exercisesError,
  } = useQuery({
    queryKey: ['exercises', { page_size: 200 }],
    queryFn: () => getExercises({ page_size: 200 }),
  });

  const exercises: Exercise[] = exercisesData?.items ?? [];

  const mutation = useMutation({
    mutationFn: createPlan,
    onSuccess: () => {
      addToast('Workout plan created successfully!', 'success');
      navigate('/plans');
    },
    onError: (err: Error) => {
      addToast(err.message || 'Failed to create plan', 'error');
    },
  });

  const selectedDays = useMemo(
    () => new Set(form.days.map((d) => d.day)),
    [form.days]
  );

  const handleNameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, name: e.target.value }));
      if (errors.name) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next.name;
          return next;
        });
      }
    },
    [errors.name]
  );

  const handleTemplateToggle = useCallback(() => {
    setForm((prev) => ({ ...prev, is_template: !prev.is_template }));
  }, []);

  const handleToggleDay = useCallback((day: string) => {
    setForm((prev) => {
      if (prev.days.some((d) => d.day === day)) {
        return { ...prev, days: prev.days.filter((d) => d.day !== day) };
      }
      return {
        ...prev,
        days: [
          ...prev.days,
          { day, exercises: [] },
        ],
      };
    });
  }, []);

  const handleDayChange = useCallback((index: number, updated: PlanDay) => {
    setForm((prev) => {
      const newDays = [...prev.days];
      newDays[index] = updated;
      return { ...prev, days: newDays };
    });
  }, []);

  const validateStep = useCallback(
    (currentStep: number): boolean => {
      const newErrors: Record<string, string> = {};

      if (currentStep === 0) {
        if (!form.name.trim()) {
          newErrors.name = 'Plan name is required';
        }
      }

      if (currentStep === 1) {
        if (form.days.length === 0) {
          newErrors.days = 'Select at least one day';
        }
        const hasEmptyDay = form.days.some((d) => d.exercises.length === 0);
        if (hasEmptyDay) {
          newErrors.exercises = 'Each day must have at least one exercise';
        }
        const hasEmptyExercise = form.days.some((d) =>
          d.exercises.some((ex) => !ex.exercise_id)
        );
        if (hasEmptyExercise) {
          newErrors.exercise_select = 'All exercises must be selected';
        }
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    },
    [form]
  );

  const handleNext = useCallback(() => {
    if (validateStep(step)) {
      setStep((prev) => Math.min(prev + 1, 2));
    }
  }, [step, validateStep]);

  const handleBack = useCallback(() => {
    setStep((prev) => Math.max(prev - 1, 0));
  }, []);

  const handleSave = useCallback(() => {
    if (!validateStep(1)) {
      setStep(1);
      return;
    }

    const sortedDays = [...form.days].sort((a, b) => {
      const order = DAYS_OF_WEEK as readonly string[];
      return order.indexOf(a.day) - order.indexOf(b.day);
    });

    mutation.mutate({
      name: form.name.trim(),
      days: sortedDays,
      is_template: form.is_template,
    });
  }, [form, mutation, validateStep]);

  const getExerciseName = useCallback(
    (exerciseId: string): string => {
      const found = exercises.find((e) => e.id === exerciseId);
      return found ? found.name : 'Unknown Exercise';
    },
    [exercises]
  );

  const totalExercises = useMemo(
    () => form.days.reduce((sum, d) => sum + d.exercises.length, 0),
    [form.days]
  );

  return (
    <Layout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="secondary" size="sm" onClick={() => navigate('/plans')}>
            <Icon name="arrow-left" size={16} className="mr-1" />
            Back to Plans
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Create Workout Plan</h1>
            <p className="mt-1 text-sm text-gray-500">
              Build your custom workout plan step by step
            </p>
          </div>
        </div>

        {/* Step indicator */}
        <nav aria-label="Plan builder steps">
          <ol className="flex items-center gap-2">
            {STEP_LABELS.map((label, index) => (
              <li key={label} className="flex items-center gap-2">
                <div
                  className={clsx(
                    'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors',
                    index < step
                      ? 'bg-primary-600 text-white'
                      : index === step
                        ? 'bg-primary-100 text-primary-700 ring-2 ring-primary-600'
                        : 'bg-gray-100 text-gray-400'
                  )}
                >
                  {index < step ? (
                    <Icon name="check" size={16} />
                  ) : (
                    index + 1
                  )}
                </div>
                <span
                  className={clsx(
                    'hidden text-sm font-medium sm:inline',
                    index === step ? 'text-primary-700' : 'text-gray-500'
                  )}
                >
                  {label}
                </span>
                {index < STEP_LABELS.length - 1 && (
                  <div
                    className={clsx(
                      'h-0.5 w-8 sm:w-12',
                      index < step ? 'bg-primary-600' : 'bg-gray-200'
                    )}
                  />
                )}
              </li>
            ))}
          </ol>
        </nav>

        {/* Step 1: Plan Details */}
        {step === 0 && (
          <Card header={<h2 className="text-lg font-semibold text-gray-900">Plan Details</h2>}>
            <div className="space-y-4">
              <FormField
                label="Plan Name"
                name="plan-name"
                value={form.name}
                onChange={handleNameChange}
                error={errors.name}
                required
                placeholder="e.g. Push Pull Legs"
              />

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.is_template}
                  onClick={handleTemplateToggle}
                  className={clsx(
                    'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
                    form.is_template ? 'bg-primary-600' : 'bg-gray-200'
                  )}
                >
                  <span
                    className={clsx(
                      'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200',
                      form.is_template ? 'translate-x-5' : 'translate-x-0'
                    )}
                  />
                </button>
                <label className="text-sm font-medium text-gray-700">
                  Save as template
                </label>
              </div>
              <p className="text-xs text-gray-500">
                Templates can be shared and duplicated by other users.
              </p>
            </div>
          </Card>
        )}

        {/* Step 2: Add Days & Exercises */}
        {step === 1 && (
          <div className="space-y-6">
            <Card header={<h2 className="text-lg font-semibold text-gray-900">Select Training Days</h2>}>
              {errors.days && (
                <div className="mb-4">
                  <Alert variant="error">{errors.days}</Alert>
                </div>
              )}
              {errors.exercises && (
                <div className="mb-4">
                  <Alert variant="warning">{errors.exercises}</Alert>
                </div>
              )}
              {errors.exercise_select && (
                <div className="mb-4">
                  <Alert variant="warning">{errors.exercise_select}</Alert>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleToggleDay(day)}
                    className={clsx(
                      'rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
                      selectedDays.has(day)
                        ? 'bg-primary-600 text-white shadow-card hover:bg-primary-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    )}
                    aria-pressed={selectedDays.has(day)}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </Card>

            {exercisesLoading && (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner size="lg" />
              </div>
            )}

            {exercisesError && (
              <Alert variant="error">
                Failed to load exercises. Please try again.
              </Alert>
            )}

            {!exercisesLoading && !exercisesError && form.days.length > 0 && (
              <div className="space-y-4">
                {form.days.map((day, index) => (
                  <PlanDayEditor
                    key={day.day}
                    day={day}
                    onChange={(updated) => handleDayChange(index, updated)}
                    exercises={exercises}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Review & Save */}
        {step === 2 && (
          <div className="space-y-4">
            <Card header={<h2 className="text-lg font-semibold text-gray-900">Review Your Plan</h2>}>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Plan Name</p>
                    <p className="text-base font-semibold text-gray-900">{form.name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Type</p>
                    <p className="text-base font-semibold text-gray-900">
                      {form.is_template ? 'Template' : 'Personal Plan'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Training Days</p>
                    <p className="text-base font-semibold text-gray-900">{form.days.length}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total Exercises</p>
                    <p className="text-base font-semibold text-gray-900">{totalExercises}</p>
                  </div>
                </div>
              </div>
            </Card>

            {form.days.map((day) => (
              <Card
                key={day.day}
                header={
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">{day.day}</h3>
                    <span className="text-sm text-gray-500">
                      {day.exercises.length} exercise{day.exercises.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                }
              >
                {day.exercises.length === 0 ? (
                  <p className="text-sm text-gray-500">No exercises</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                            Exercise
                          </th>
                          <th scope="col" className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                            Sets
                          </th>
                          <th scope="col" className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                            Reps
                          </th>
                          <th scope="col" className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-500">
                            Weight (kg)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {day.exercises.map((ex, idx) => (
                          <tr key={idx} className="hover:bg-gray-50 transition-colors">
                            <td className="whitespace-nowrap px-4 py-2 text-sm font-medium text-gray-900">
                              {getExerciseName(ex.exercise_id)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-700">
                              {ex.sets}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-700">
                              {ex.reps}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-700">
                              {ex.target_weight}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex items-center justify-between border-t border-gray-200 pt-4">
          <div>
            {step > 0 && (
              <Button variant="secondary" onClick={handleBack}>
                <Icon name="arrow-left" size={16} className="mr-1" />
                Back
              </Button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              onClick={() => navigate('/plans')}
            >
              Cancel
            </Button>
            {step < 2 ? (
              <Button variant="primary" onClick={handleNext}>
                Next
                <Icon name="arrow-right" size={16} className="ml-1" />
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleSave}
                isLoading={mutation.isPending}
                disabled={mutation.isPending}
              >
                {mutation.isPending ? 'Saving...' : 'Save Plan'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PlanBuilderPage;
