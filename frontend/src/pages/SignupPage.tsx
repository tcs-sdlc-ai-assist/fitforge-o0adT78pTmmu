import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { useAuth } from '../hooks/useAuth';
import { FormField, Button, Card, Alert } from '../components/common';
import { Icon } from '../components/icons/Icon';
import type { RegisterRequest, UserRole } from '../types';

interface SignupForm {
  display_name: string;
  email: string;
  password: string;
  confirm_password: string;
  role: UserRole;
}

type SignupErrors = Partial<Record<keyof SignupForm, string>>;

const roleOptions: { value: UserRole; label: string }[] = [
  { value: 'user', label: 'User' },
  { value: 'coach', label: 'Coach' },
];

const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState<SignupForm>({
    display_name: '',
    email: '',
    password: '',
    confirm_password: '',
    role: 'user',
  });
  const [errors, setErrors] = useState<SignupErrors>({});
  const [apiError, setApiError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const validate = (): boolean => {
    const newErrors: SignupErrors = {};

    if (!form.display_name.trim()) {
      newErrors.display_name = 'Display name is required';
    }

    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Enter a valid email address';
    }

    if (!form.password) {
      newErrors.password = 'Password is required';
    } else if (form.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!form.confirm_password) {
      newErrors.confirm_password = 'Please confirm your password';
    } else if (form.password !== form.confirm_password) {
      newErrors.confirm_password = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof SignupForm]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (apiError) {
      setApiError('');
    }
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    setForm((prev) => ({ ...prev, role: e.target.value as UserRole }));
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setApiError('');

    try {
      const payload: RegisterRequest = {
        display_name: form.display_name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      };
      await register(payload);
      navigate('/login', {
        state: { message: 'Account created successfully! Please sign in.' },
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Registration failed. Please try again.';
      setApiError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const roleSelectId = 'field-role';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6">
        {/* Branding */}
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary-600 shadow-card">
            <Icon name="dumbbell" size={28} className="text-white" />
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900">FitForge</h1>
          <p className="mt-1 text-sm text-gray-500">Create your account</p>
        </div>

        <Card className="p-2">
          <form onSubmit={handleSubmit} noValidate>
            {/* API error */}
            {apiError && (
              <div className="mb-4">
                <Alert variant="error" title="Registration Failed">
                  {apiError}
                </Alert>
              </div>
            )}

            <FormField
              label="Display Name"
              name="display_name"
              type="text"
              value={form.display_name}
              onChange={handleChange}
              error={errors.display_name}
              required
              placeholder="John Doe"
            />

            <FormField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
              required
              placeholder="you@example.com"
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              required
              placeholder="At least 6 characters"
            />

            <FormField
              label="Confirm Password"
              name="confirm_password"
              type="password"
              value={form.confirm_password}
              onChange={handleChange}
              error={errors.confirm_password}
              required
              placeholder="Re-enter your password"
            />

            {/* Role selector — custom since FormField only supports <input> */}
            <div className="mb-4">
              <label
                htmlFor={roleSelectId}
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Role
              </label>
              <select
                id={roleSelectId}
                name="role"
                value={form.role}
                onChange={handleRoleChange}
                className={clsx(
                  'block w-full rounded-lg border px-3 py-2 text-sm transition-colors',
                  'border-gray-300 text-gray-900 focus:ring-primary-500 focus:border-primary-500'
                )}
              >
                {roleOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              disabled={isLoading}
              className="w-full mt-2"
            >
              Create Account
            </Button>
          </form>
        </Card>

        {/* Login link */}
        <p className="text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;
