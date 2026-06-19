import React, { useState } from 'react';
import type { ExerciseCreate } from '../../types';
import { FormField, Button } from '../common';
import clsx from 'clsx';

const MUSCLE_GROUPS = [
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Legs',
  'Core',
  'Cardio',
] as const;

interface ExerciseFormProps {
  onSubmit: (data: ExerciseCreate) => void;
  isLoading?: boolean;
  onCancel?: () => void;
}

export const ExerciseForm: React.FC<ExerciseFormProps> = ({
  onSubmit,
  isLoading = false,
  onCancel,
}) => {
  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState('');
  const [equipment, setEquipment] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Exercise name is required';
    }

    if (!muscleGroup) {
      newErrors.muscle_group = 'Muscle group is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    onSubmit({
      name: name.trim(),
      muscle_group: muscleGroup,
      equipment: equipment.trim(),
    });
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
    if (errors.name) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.name;
        return next;
      });
    }
  };

  const handleEquipmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEquipment(e.target.value);
  };

  const handleMuscleGroupChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMuscleGroup(e.target.value);
    if (errors.muscle_group) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.muscle_group;
        return next;
      });
    }
  };

  const selectId = 'field-muscle_group';
  const selectErrorId = `${selectId}-error`;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormField
        label="Exercise Name"
        name="name"
        value={name}
        onChange={handleNameChange}
        error={errors.name}
        required
        placeholder="e.g. Bench Press"
      />

      <div className="mb-4">
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Muscle Group
          <span className="text-error ml-1">*</span>
        </label>
        <select
          id={selectId}
          name="muscle_group"
          value={muscleGroup}
          onChange={handleMuscleGroupChange}
          aria-required={true}
          aria-invalid={!!errors.muscle_group}
          aria-describedby={errors.muscle_group ? selectErrorId : undefined}
          className={clsx(
            'block w-full rounded-lg border px-3 py-2 text-sm transition-colors',
            errors.muscle_group
              ? 'border-error text-error focus:ring-red-500 focus:border-red-500'
              : 'border-gray-300 text-gray-900 focus:ring-primary-500 focus:border-primary-500'
          )}
        >
          <option value="">Select a muscle group</option>
          {MUSCLE_GROUPS.map((group) => (
            <option key={group} value={group}>
              {group}
            </option>
          ))}
        </select>
        {errors.muscle_group && (
          <p id={selectErrorId} role="alert" className="mt-1 text-sm text-error">
            {errors.muscle_group}
          </p>
        )}
      </div>

      <FormField
        label="Equipment"
        name="equipment"
        value={equipment}
        onChange={handleEquipmentChange}
        placeholder="e.g. Barbell, Dumbbell, Bodyweight"
      />

      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <Button
            variant="secondary"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          variant="primary"
          isLoading={isLoading}
          disabled={isLoading}
        >
          {isLoading ? 'Adding...' : 'Add Exercise'}
        </Button>
      </div>
    </form>
  );
};
