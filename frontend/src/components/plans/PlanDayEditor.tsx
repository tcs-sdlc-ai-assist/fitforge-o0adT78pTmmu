import React from 'react';
import type { PlanDay, PlanExercise, Exercise } from '../../types';
import { Button, Card } from '../common';
import { Icon } from '../icons';
import { PlanExerciseRow } from './PlanExerciseRow';

export interface PlanDayEditorProps {
  day: PlanDay;
  onChange: (day: PlanDay) => void;
  exercises: Exercise[];
}

const createEmptyExercise = (): PlanExercise => ({
  exercise_id: '',
  sets: 3,
  reps: 10,
  target_weight: 0,
});

export const PlanDayEditor: React.FC<PlanDayEditorProps> = ({
  day,
  onChange,
  exercises,
}) => {
  const handleExerciseChange = (index: number, updated: PlanExercise) => {
    const newExercises = [...day.exercises];
    newExercises[index] = updated;
    onChange({ ...day, exercises: newExercises });
  };

  const handleAddExercise = () => {
    onChange({
      ...day,
      exercises: [...day.exercises, createEmptyExercise()],
    });
  };

  const handleRemoveExercise = (index: number) => {
    const newExercises = day.exercises.filter((_, i) => i !== index);
    onChange({ ...day, exercises: newExercises });
  };

  return (
    <Card
      header={
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">{day.day}</h3>
          <span className="text-sm text-gray-500">
            {day.exercises.length} exercise{day.exercises.length !== 1 ? 's' : ''}
          </span>
        </div>
      }
    >
      <div className="space-y-3">
        {day.exercises.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500">
            No exercises added yet. Click &quot;Add Exercise&quot; to get started.
          </p>
        ) : (
          day.exercises.map((exercise, index) => (
            <PlanExerciseRow
              key={index}
              exercise={exercise}
              onChange={(updated) => handleExerciseChange(index, updated)}
              onRemove={() => handleRemoveExercise(index)}
              availableExercises={exercises}
            />
          ))
        )}
      </div>

      <div className="mt-4">
        <Button variant="secondary" size="sm" onClick={handleAddExercise}>
          <Icon name="plus" size={16} className="mr-1" />
          Add Exercise
        </Button>
      </div>
    </Card>
  );
};
