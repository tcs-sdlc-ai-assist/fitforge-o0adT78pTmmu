import React from 'react';
import clsx from 'clsx';
import type { PlanExercise, Exercise } from '../../types';
import { FormField, Button } from '../common';
import { Icon } from '../icons';

export interface PlanExerciseRowProps {
  exercise: PlanExercise;
  onChange: (exercise: PlanExercise) => void;
  onRemove: () => void;
  availableExercises: Exercise[];
}

export const PlanExerciseRow: React.FC<PlanExerciseRowProps> = ({
  exercise,
  onChange,
  onRemove,
  availableExercises,
}) => {
  const selectId = `exercise-select-${exercise.exercise_id || 'new'}`;
  const selectedExercise = availableExercises.find(
    (e) => e.id === exercise.exercise_id
  );

  const handleExerciseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...exercise, exercise_id: e.target.value });
  };

  const handleSetsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    onChange({ ...exercise, sets: isNaN(value) ? 0 : value });
  };

  const handleRepsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    onChange({ ...exercise, reps: isNaN(value) ? 0 : value });
  };

  const handleWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    onChange({ ...exercise, target_weight: isNaN(value) ? 0 : value });
  };

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-end">
      <div className="flex-1 min-w-0">
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Exercise
          <span className="text-error ml-1">*</span>
        </label>
        <select
          id={selectId}
          value={exercise.exercise_id}
          onChange={handleExerciseChange}
          aria-required={true}
          aria-invalid={!exercise.exercise_id}
          className={clsx(
            'block w-full rounded-lg border px-3 py-2 text-sm transition-colors',
            !exercise.exercise_id
              ? 'border-gray-300 text-gray-500'
              : 'border-gray-300 text-gray-900',
            'focus:ring-primary-500 focus:border-primary-500'
          )}
        >
          <option value="">Select exercise</option>
          {availableExercises.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.name} ({ex.muscle_group})
            </option>
          ))}
        </select>
        {selectedExercise && (
          <p className="mt-1 text-xs text-gray-500">
            {selectedExercise.equipment || 'No equipment'}
          </p>
        )}
      </div>

      <div className="w-full sm:w-20">
        <FormField
          label="Sets"
          name={`sets-${exercise.exercise_id}`}
          type="number"
          value={exercise.sets}
          onChange={handleSetsChange}
          required
          placeholder="3"
        />
      </div>

      <div className="w-full sm:w-20">
        <FormField
          label="Reps"
          name={`reps-${exercise.exercise_id}`}
          type="number"
          value={exercise.reps}
          onChange={handleRepsChange}
          required
          placeholder="10"
        />
      </div>

      <div className="w-full sm:w-28">
        <FormField
          label="Weight (kg)"
          name={`weight-${exercise.exercise_id}`}
          type="number"
          value={exercise.target_weight}
          onChange={handleWeightChange}
          placeholder="0"
        />
      </div>

      <div className="flex items-end pb-4">
        <Button
          variant="danger"
          size="sm"
          onClick={onRemove}
          className="whitespace-nowrap"
        >
          <Icon name="trash" size={16} className="mr-1" />
          Remove
        </Button>
      </div>
    </div>
  );
};
