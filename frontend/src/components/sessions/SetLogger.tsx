import React, { useState } from 'react';
import type { SetLogCreate } from '../../types';
import { FormField, Button, StatusBadge } from '../common';

interface SetLoggerProps {
  setNumber: number;
  onLog: (data: SetLogCreate) => void;
  isLoading?: boolean;
}

export const SetLogger: React.FC<SetLoggerProps> = ({
  setNumber,
  onLog,
  isLoading = false,
}) => {
  const [weight, setWeight] = useState<string>('');
  const [reps, setReps] = useState<string>('');
  const [isLogged, setIsLogged] = useState(false);
  const [loggedWeight, setLoggedWeight] = useState(0);
  const [loggedReps, setLoggedReps] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const weightNum = parseFloat(weight);
    const repsNum = parseInt(reps, 10);

    if (isNaN(weightNum) || weightNum <= 0 || isNaN(repsNum) || repsNum <= 0) {
      return;
    }

    onLog({
      set_number: setNumber,
      weight: weightNum,
      reps: repsNum,
    });

    setLoggedWeight(weightNum);
    setLoggedReps(repsNum);
    setIsLogged(true);
  };

  if (isLogged) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">
            Set {setNumber}
          </span>
          <StatusBadge status="Logged" variant="success" />
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>{loggedWeight} kg</span>
          <span>{loggedReps} reps</span>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 sm:flex-row sm:items-end"
    >
      <span className="flex items-center text-sm font-semibold text-gray-700 sm:min-w-[60px]">
        Set {setNumber}
      </span>
      <div className="flex-1">
        <FormField
          label="Weight (kg)"
          name={`weight-set-${setNumber}`}
          type="number"
          value={weight}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setWeight(e.target.value)
          }
          placeholder="0"
          required
        />
      </div>
      <div className="flex-1">
        <FormField
          label="Reps"
          name={`reps-set-${setNumber}`}
          type="number"
          value={reps}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setReps(e.target.value)
          }
          placeholder="0"
          required
        />
      </div>
      <div className="pb-4">
        <Button
          type="submit"
          variant="primary"
          size="sm"
          isLoading={isLoading}
          disabled={!weight || !reps}
        >
          <svg
            className="h-4 w-4 mr-1"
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
          Log Set
        </Button>
      </div>
    </form>
  );
};
