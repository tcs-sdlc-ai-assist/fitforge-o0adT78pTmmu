import React, { useState, useCallback } from 'react';
import type { CustomFoodCreate } from '../../types';
import { FormField, Button } from '../common';

export interface CustomFoodFormProps {
  onSubmit: (data: CustomFoodCreate) => void;
  isLoading?: boolean;
  onCancel?: () => void;
}

interface FormState {
  name: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
}

interface FormErrors {
  name?: string;
  calories?: string;
  protein?: string;
  carbs?: string;
  fat?: string;
}

const initialState: FormState = {
  name: '',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
};

function validate(state: FormState): FormErrors {
  const errors: FormErrors = {};

  if (!state.name.trim()) {
    errors.name = 'Food name is required';
  }

  const numericFields: Array<keyof Omit<FormState, 'name'>> = ['calories', 'protein', 'carbs', 'fat'];
  for (const field of numericFields) {
    const val = state[field];
    if (val === '') {
      errors[field] = `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
    } else if (isNaN(Number(val)) || Number(val) < 0) {
      errors[field] = `${field.charAt(0).toUpperCase() + field.slice(1)} must be >= 0`;
    }
  }

  return errors;
}

export const CustomFoodForm: React.FC<CustomFoodFormProps> = ({
  onSubmit,
  isLoading = false,
  onCancel,
}) => {
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<FormErrors>({});

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setForm((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
    []
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const validationErrors = validate(form);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      onSubmit({
        name: form.name.trim(),
        macros: {
          calories: Number(form.calories),
          protein: Number(form.protein),
          carbs: Number(form.carbs),
          fat: Number(form.fat),
        },
      });
    },
    [form, onSubmit]
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormField
        label="Food Name"
        name="name"
        value={form.name}
        onChange={handleChange}
        error={errors.name}
        required
        placeholder="e.g. Homemade Granola"
      />

      <div className="grid grid-cols-2 gap-4">
        <FormField
          label="Calories"
          name="calories"
          type="number"
          value={form.calories}
          onChange={handleChange}
          error={errors.calories}
          required
          placeholder="0"
        />
        <FormField
          label="Protein (g)"
          name="protein"
          type="number"
          value={form.protein}
          onChange={handleChange}
          error={errors.protein}
          required
          placeholder="0"
        />
        <FormField
          label="Carbs (g)"
          name="carbs"
          type="number"
          value={form.carbs}
          onChange={handleChange}
          error={errors.carbs}
          required
          placeholder="0"
        />
        <FormField
          label="Fat (g)"
          name="fat"
          type="number"
          value={form.fat}
          onChange={handleChange}
          error={errors.fat}
          required
          placeholder="0"
        />
      </div>

      <div className="mt-6 flex items-center justify-end gap-3">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} type="button">
            Cancel
          </Button>
        )}
        <Button variant="primary" type="submit" isLoading={isLoading} disabled={isLoading}>
          Create Food
        </Button>
      </div>
    </form>
  );
};
