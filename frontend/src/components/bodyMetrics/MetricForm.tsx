import React, { useState } from 'react';
import type { BodyMetricCreate } from '../../types';
import { FormField, Button } from '../common';

export interface MetricFormProps {
  onSubmit: (data: BodyMetricCreate) => void;
  isLoading?: boolean;
}

function getTodayString(): string {
  return new Date().toISOString().slice(0, 10);
}

export const MetricForm: React.FC<MetricFormProps> = ({
  onSubmit,
  isLoading = false,
}) => {
  const [date, setDate] = useState(getTodayString());
  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [hips, setHips] = useState('');
  const [chest, setChest] = useState('');
  const [arms, setArms] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!date) {
      newErrors.date = 'Date is required';
    }

    if (!weight && !waist && !hips && !chest && !arms) {
      newErrors.weight = 'Enter at least one measurement';
    }

    if (weight && (isNaN(Number(weight)) || Number(weight) <= 0)) {
      newErrors.weight = 'Weight must be a positive number';
    }
    if (waist && (isNaN(Number(waist)) || Number(waist) <= 0)) {
      newErrors.waist = 'Waist must be a positive number';
    }
    if (hips && (isNaN(Number(hips)) || Number(hips) <= 0)) {
      newErrors.hips = 'Hips must be a positive number';
    }
    if (chest && (isNaN(Number(chest)) || Number(chest) <= 0)) {
      newErrors.chest = 'Chest must be a positive number';
    }
    if (arms && (isNaN(Number(arms)) || Number(arms) <= 0)) {
      newErrors.arms = 'Arms must be a positive number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const measurements: Record<string, number> = {};
    if (waist) measurements.waist = Number(waist);
    if (hips) measurements.hips = Number(hips);
    if (chest) measurements.chest = Number(chest);
    if (arms) measurements.arms = Number(arms);

    const data: BodyMetricCreate = {
      date,
      weight: weight ? Number(weight) : undefined,
      measurements: Object.keys(measurements).length > 0 ? measurements : undefined,
    };

    onSubmit(data);
  };

  const handleReset = () => {
    setDate(getTodayString());
    setWeight('');
    setWaist('');
    setHips('');
    setChest('');
    setArms('');
    setErrors({});
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <FormField
          label="Date"
          name="metric-date"
          type="date"
          value={date}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDate(e.target.value)}
          error={errors.date}
          required
        />
        <FormField
          label="Weight (kg)"
          name="metric-weight"
          type="number"
          value={weight}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWeight(e.target.value)}
          error={errors.weight}
          placeholder="e.g. 75.5"
        />
        <FormField
          label="Waist (cm)"
          name="metric-waist"
          type="number"
          value={waist}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWaist(e.target.value)}
          error={errors.waist}
          placeholder="e.g. 80"
        />
        <FormField
          label="Hips (cm)"
          name="metric-hips"
          type="number"
          value={hips}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setHips(e.target.value)}
          error={errors.hips}
          placeholder="e.g. 95"
        />
        <FormField
          label="Chest (cm)"
          name="metric-chest"
          type="number"
          value={chest}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setChest(e.target.value)}
          error={errors.chest}
          placeholder="e.g. 100"
        />
        <FormField
          label="Arms (cm)"
          name="metric-arms"
          type="number"
          value={arms}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setArms(e.target.value)}
          error={errors.arms}
          placeholder="e.g. 35"
        />
      </div>

      <div className="mt-4 flex items-center gap-3">
        <Button type="submit" variant="primary" isLoading={isLoading} disabled={isLoading}>
          Log Metric
        </Button>
        <Button type="button" variant="secondary" onClick={handleReset} disabled={isLoading}>
          Reset
        </Button>
      </div>
    </form>
  );
};
