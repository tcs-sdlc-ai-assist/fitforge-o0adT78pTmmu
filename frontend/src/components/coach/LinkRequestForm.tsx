import React, { useState } from 'react';
import type { LinkRequest } from '../../types';
import { FormField, Button } from '../common';

interface LinkRequestFormProps {
  onSubmit: (data: LinkRequest) => void;
  isLoading?: boolean;
  onCancel?: () => void;
}

export const LinkRequestForm: React.FC<LinkRequestFormProps> = ({
  onSubmit,
  isLoading = false,
  onCancel,
}) => {
  const [clientEmail, setClientEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmed = clientEmail.trim();
    if (!trimmed) {
      setError('Client email is required');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      setError('Please enter a valid email address');
      return;
    }

    onSubmit({ client_email: trimmed });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormField
        label="Client Email"
        name="client_email"
        type="email"
        value={clientEmail}
        onChange={(e) => {
          setClientEmail(e.target.value);
          if (error) setError('');
        }}
        error={error}
        required
        placeholder="client@example.com"
        disabled={isLoading}
      />
      <div className="flex justify-end gap-3 mt-6">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" isLoading={isLoading}>
          Send Link Request
        </Button>
      </div>
    </form>
  );
};
