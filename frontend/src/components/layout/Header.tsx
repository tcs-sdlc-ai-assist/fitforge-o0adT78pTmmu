import React, { useState, useRef, useEffect, useCallback } from 'react';
import clsx from 'clsx';
import { useAuth } from '../../hooks/useAuth';
import { Icon } from '../icons';

export interface HeaderProps {
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (
      menuRef.current &&
      !menuRef.current.contains(e.target as Node) &&
      triggerRef.current &&
      !triggerRef.current.contains(e.target as Node)
    ) {
      setMenuOpen(false);
    }
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setMenuOpen(false);
      triggerRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen, handleClickOutside, handleKeyDown]);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-30 flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-4 shadow-nav lg:pl-68">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 lg:hidden"
          aria-label="Toggle sidebar"
        >
          <Icon name="menu" size={24} />
        </button>
        <div className="flex items-center gap-2">
          <Icon name="dumbbell" size={28} className="text-primary-600" />
          <span className="text-xl font-bold text-primary-700 tracking-tight">
            FitForge
          </span>
        </div>
      </div>

      <div className="relative flex items-center gap-2">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className={clsx(
            'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
            menuOpen
              ? 'bg-primary-50 text-primary-700'
              : 'text-neutral-700 hover:bg-neutral-100'
          )}
          aria-expanded={menuOpen}
          aria-haspopup="true"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-primary-700 font-semibold text-sm">
            {user?.display_name?.charAt(0).toUpperCase() ?? 'U'}
          </div>
          <span className="hidden sm:inline">{user?.display_name ?? 'User'}</span>
          <Icon name="chevron-down" size={16} className={clsx('transition-transform', menuOpen && 'rotate-180')} />
        </button>

        {menuOpen && (
          <div
            ref={menuRef}
            className="absolute right-0 top-full mt-1 w-48 rounded-lg border border-neutral-200 bg-white py-1 shadow-card-hover"
            role="menu"
          >
            <div className="border-b border-neutral-100 px-4 py-2">
              <p className="text-sm font-medium text-neutral-900 truncate">
                {user?.display_name ?? 'User'}
              </p>
              <p className="text-xs text-neutral-500 truncate">
                {user?.email ?? ''}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
              role="menuitem"
            >
              <Icon name="log-out" size={16} />
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
