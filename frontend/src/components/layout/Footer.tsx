import React from 'react';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-200 bg-white px-6 py-4">
      <div className="flex flex-col items-center gap-2 text-center text-sm text-neutral-500 sm:flex-row sm:justify-between sm:text-left">
        <p>&copy; {currentYear} FitForge. All rights reserved.</p>
        <p className="max-w-md text-xs text-neutral-400">
          FitForge is for informational purposes only and does not constitute
          medical advice.
        </p>
      </div>
    </footer>
  );
};
