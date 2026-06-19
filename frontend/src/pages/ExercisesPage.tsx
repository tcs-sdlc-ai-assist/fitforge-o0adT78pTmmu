import React, { useState, useMemo, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Exercise, ExerciseCreate } from '../types';
import type { Column } from '../components/common';
import { DataTable, Button, Modal, SearchBar } from '../components/common';
import { useToast } from '../components/common';
import { getExercises, createExercise } from '../api/exercises';
import { ExerciseForm } from '../components/exercises/ExerciseForm';

const MUSCLE_GROUPS = [
  'All',
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Legs',
  'Core',
  'Cardio',
] as const;

const ExercisesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const [muscleGroupFilter, setMuscleGroupFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const queryParams = useMemo(
    () => ({
      search: search || undefined,
      muscle_group: muscleGroupFilter !== 'All' ? muscleGroupFilter : undefined,
    }),
    [search, muscleGroupFilter]
  );

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['exercises', queryParams],
    queryFn: () => getExercises(queryParams),
  });

  const mutation = useMutation({
    mutationFn: createExercise,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      setIsModalOpen(false);
      addToast('Exercise created successfully', 'success');
    },
    onError: (err: Error) => {
      addToast(err.message || 'Failed to create exercise', 'error');
    },
  });

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
  }, []);

  const handleMuscleGroupChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setMuscleGroupFilter(e.target.value);
    },
    []
  );

  const handleCreateExercise = useCallback(
    (formData: ExerciseCreate) => {
      mutation.mutate(formData);
    },
    [mutation]
  );

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const handleOpenModal = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  const columns: Column<Exercise>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Name',
        sortable: true,
      },
      {
        key: 'muscle_group',
        header: 'Muscle Group',
        sortable: true,
        render: (item: Exercise) => (
          <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700">
            {item.muscle_group}
          </span>
        ),
      },
      {
        key: 'equipment',
        header: 'Equipment',
        sortable: true,
        render: (item: Exercise) => (
          <span className="text-sm text-gray-700">
            {item.equipment || '—'}
          </span>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (item: Exercise) => (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              addToast(`Viewing details for ${item.name}`, 'info');
            }}
          >
            View
          </Button>
        ),
      },
    ],
    [addToast]
  );

  const exercises = data?.items ?? [];

  const errorMessage = isError
    ? (error as Error)?.message || 'Failed to load exercises'
    : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Exercise Library</h1>
          <p className="mt-1 text-sm text-gray-500">
            Browse and manage your exercise collection
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenModal}>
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
          Add Exercise
        </Button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <SearchBar
            value={search}
            onChange={handleSearch}
            placeholder="Search exercises by name..."
          />
        </div>
        <div className="sm:w-48">
          <select
            value={muscleGroupFilter}
            onChange={handleMuscleGroupChange}
            aria-label="Filter by muscle group"
            className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 transition-colors focus:border-primary-500 focus:ring-primary-500"
          >
            {MUSCLE_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group === 'All' ? 'All Muscle Groups' : group}
              </option>
            ))}
          </select>
        </div>
      </div>

      <DataTable<Exercise>
        columns={columns}
        data={exercises}
        isLoading={isLoading}
        pagination
        emptyMessage="No exercises found"
        errorMessage={errorMessage}
        onRetry={() => refetch()}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Add New Exercise"
        size="md"
      >
        <ExerciseForm
          onSubmit={handleCreateExercise}
          isLoading={mutation.isPending}
          onCancel={handleCloseModal}
        />
      </Modal>
    </div>
  );
};

export default ExercisesPage;
