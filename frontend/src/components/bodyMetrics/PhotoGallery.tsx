import React, { useState } from 'react';
import type { ProgressPhoto } from '../../types';
import { Modal, EmptyState } from '../common';

export interface PhotoGalleryProps {
  photos: ProgressPhoto[];
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({ photos }) => {
  const [selectedPhoto, setSelectedPhoto] = useState<ProgressPhoto | null>(null);

  if (photos.length === 0) {
    return (
      <EmptyState
        icon={
          <svg
            className="h-12 w-12 text-gray-300"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
            />
          </svg>
        }
        title="No progress photos yet"
        description="Upload your first progress photo to start tracking your transformation."
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo) => {
          const imgSrc = photo.signed_url || photo.url;

          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => setSelectedPhoto(photo)}
              className="group relative overflow-hidden rounded-lg bg-neutral-100 shadow-card transition-shadow duration-200 hover:shadow-card-hover focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              <div className="aspect-square w-full">
                <img
                  src={imgSrc}
                  alt={`Progress photo from ${formatDate(photo.date)}`}
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 py-2">
                <p className="text-xs font-medium text-white">
                  {formatDate(photo.date)}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <Modal
        isOpen={selectedPhoto !== null}
        onClose={() => setSelectedPhoto(null)}
        title={selectedPhoto ? `Photo — ${formatDate(selectedPhoto.date)}` : 'Photo'}
        size="lg"
      >
        {selectedPhoto && (
          <div className="flex items-center justify-center">
            <img
              src={selectedPhoto.signed_url || selectedPhoto.url}
              alt={`Progress photo from ${formatDate(selectedPhoto.date)}`}
              className="max-h-[70vh] w-auto rounded-lg object-contain"
            />
          </div>
        )}
      </Modal>
    </>
  );
};
