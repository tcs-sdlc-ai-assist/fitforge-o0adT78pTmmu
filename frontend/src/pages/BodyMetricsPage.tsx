import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/layout';
import { Tabs, Card, Button, LoadingSpinner, Alert } from '../components/common';
import { useToast } from '../components/common/ToastProvider';
import { MetricForm } from '../components/bodyMetrics/MetricForm';
import { WeightChart } from '../components/bodyMetrics/WeightChart';
import { PhotoGallery } from '../components/bodyMetrics/PhotoGallery';
import { DataTable } from '../components/common';
import { getMetrics, logMetric } from '../api/bodyMetrics';
import { getPhotos, uploadPhoto } from '../api/photos';
import type { BodyMetricCreate, BodyMetric } from '../types';
import type { Column } from '../components/common';

/* ------------------------------------------------------------------ */
/*  Metric history table columns                                      */
/* ------------------------------------------------------------------ */

const metricColumns: Column<BodyMetric>[] = [
  {
    key: 'date',
    header: 'Date',
    sortable: true,
    render: (item: BodyMetric) =>
      new Date(item.date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
  },
  {
    key: 'weight',
    header: 'Weight (kg)',
    sortable: true,
    render: (item: BodyMetric) =>
      item.weight != null ? `${item.weight}` : '—',
  },
  {
    key: 'waist',
    header: 'Waist (cm)',
    render: (item: BodyMetric) =>
      item.measurements?.waist != null ? `${item.measurements.waist}` : '—',
  },
  {
    key: 'hips',
    header: 'Hips (cm)',
    render: (item: BodyMetric) =>
      item.measurements?.hips != null ? `${item.measurements.hips}` : '—',
  },
  {
    key: 'chest',
    header: 'Chest (cm)',
    render: (item: BodyMetric) =>
      item.measurements?.chest != null ? `${item.measurements.chest}` : '—',
  },
  {
    key: 'arms',
    header: 'Arms (cm)',
    render: (item: BodyMetric) =>
      item.measurements?.arms != null ? `${item.measurements.arms}` : '—',
  },
];

/* ------------------------------------------------------------------ */
/*  Page component                                                    */
/* ------------------------------------------------------------------ */

const BodyMetricsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  /* ---- Photo upload state ---- */
  const [photoDate, setPhotoDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ---- Queries ---- */

  const metricsQuery = useQuery({
    queryKey: ['bodyMetrics'],
    queryFn: () => getMetrics(),
  });

  const photosQuery = useQuery({
    queryKey: ['progressPhotos'],
    queryFn: () => getPhotos(),
  });

  /* ---- Mutations ---- */

  const logMetricMutation = useMutation({
    mutationFn: (data: BodyMetricCreate) => logMetric(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bodyMetrics'] });
      addToast('Metric logged successfully', 'success');
    },
    onError: () => {
      addToast('Failed to log metric. Please try again.', 'error');
    },
  });

  const uploadPhotoMutation = useMutation({
    mutationFn: (formData: FormData) => uploadPhoto(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['progressPhotos'] });
      addToast('Photo uploaded successfully', 'success');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    onError: () => {
      addToast('Failed to upload photo. Please try again.', 'error');
    },
  });

  /* ---- Handlers ---- */

  const handleMetricSubmit = (data: BodyMetricCreate) => {
    logMetricMutation.mutate(data);
  };

  const handlePhotoUpload = (e: React.FormEvent) => {
    e.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      addToast('Please select a photo to upload.', 'warning');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('date', photoDate);
    uploadPhotoMutation.mutate(formData);
  };

  /* ---- Derived data ---- */

  const metrics = metricsQuery.data?.items ?? [];
  const photos = photosQuery.data?.items ?? [];

  /* ---- Tab content ---- */

  const metricsTabContent = (
    <div className="space-y-6">
      {/* Log metric form */}
      <Card
        header={
          <h3 className="text-base font-semibold text-gray-900">
            Log Body Metric
          </h3>
        }
      >
        <MetricForm
          onSubmit={handleMetricSubmit}
          isLoading={logMetricMutation.isPending}
        />
      </Card>

      {/* Weight trend chart */}
      <Card
        header={
          <h3 className="text-base font-semibold text-gray-900">
            Weight Trend
          </h3>
        }
      >
        {metricsQuery.isLoading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : metricsQuery.isError ? (
          <Alert variant="error">
            Failed to load weight data. Please try again.
          </Alert>
        ) : (
          <WeightChart data={metrics} />
        )}
      </Card>

      {/* Metric history table */}
      <Card
        header={
          <h3 className="text-base font-semibold text-gray-900">
            Measurement History
          </h3>
        }
      >
        <DataTable<BodyMetric & Record<string, unknown>>
          columns={metricColumns as Column<BodyMetric & Record<string, unknown>>[]}
          data={metrics as (BodyMetric & Record<string, unknown>)[]}
          isLoading={metricsQuery.isLoading}
          pagination
          searchable
          emptyMessage="No metrics recorded yet"
          errorMessage={metricsQuery.isError ? 'Failed to load metrics' : undefined}
          onRetry={metricsQuery.isError ? () => metricsQuery.refetch() : undefined}
        />
      </Card>
    </div>
  );

  const photosTabContent = (
    <div className="space-y-6">
      {/* Upload form */}
      <Card
        header={
          <h3 className="text-base font-semibold text-gray-900">
            Upload Progress Photo
          </h3>
        }
      >
        <form onSubmit={handlePhotoUpload} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="photo-date"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Date
                <span className="text-error ml-1">*</span>
              </label>
              <input
                id="photo-date"
                type="date"
                value={photoDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setPhotoDate(e.target.value)
                }
                aria-required
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 transition-colors focus:border-primary-500 focus:ring-primary-500"
              />
            </div>
            <div>
              <label
                htmlFor="photo-file"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Photo
                <span className="text-error ml-1">*</span>
              </label>
              <input
                id="photo-file"
                ref={fileInputRef}
                type="file"
                accept="image/*"
                aria-required
                className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-primary-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-700 hover:file:bg-primary-100 transition-colors"
              />
            </div>
          </div>
          <Button
            type="submit"
            variant="primary"
            isLoading={uploadPhotoMutation.isPending}
            disabled={uploadPhotoMutation.isPending}
          >
            Upload Photo
          </Button>
        </form>
      </Card>

      {/* Photo gallery */}
      <Card
        header={
          <h3 className="text-base font-semibold text-gray-900">
            Progress Photos
          </h3>
        }
      >
        {photosQuery.isLoading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : photosQuery.isError ? (
          <Alert variant="error">
            Failed to load photos. Please try again.
          </Alert>
        ) : (
          <PhotoGallery photos={photos} />
        )}
      </Card>
    </div>
  );

  /* ---- Render ---- */

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Body Metrics</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track your weight, measurements, and progress photos.
          </p>
        </div>

        <Tabs
          tabs={[
            { id: 'metrics', label: 'Metrics', content: metricsTabContent },
            { id: 'photos', label: 'Photos', content: photosTabContent },
          ]}
          defaultTab="metrics"
        />
      </div>
    </Layout>
  );
};

export default BodyMetricsPage;
