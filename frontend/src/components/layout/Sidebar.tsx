import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import { Icon } from '../icons';

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  label: string;
  path: string;
  icon: string;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: 'home' },
  { label: 'Exercises', path: '/exercises', icon: 'dumbbell' },
  { label: 'Plans', path: '/plans', icon: 'clipboard' },
  { label: 'Session', path: '/session', icon: 'play' },
  { label: 'Nutrition', path: '/nutrition', icon: 'utensils' },
  { label: 'Body Metrics', path: '/body-metrics', icon: 'scale' },
  { label: 'Goals', path: '/goals', icon: 'target' },
  { label: 'Progress', path: '/progress', icon: 'chart-bar' },
  { label: 'Coach', path: '/coach', icon: 'users' },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const location = useLocation();

  const isActive = (path: string): boolean => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed top-0 left-0 z-40 h-full w-64 bg-white border-r border-neutral-200 pt-16 transition-transform duration-300 ease-in-out',
          'lg:translate-x-0 lg:z-20',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Mobile close button */}
        <div className="flex items-center justify-end px-4 py-2 lg:hidden">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            aria-label="Close sidebar"
          >
            <Icon name="x" size={20} />
          </button>
        </div>

        <nav className="flex flex-col gap-1 px-3 py-2" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={clsx(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                  active
                    ? 'bg-primary-50 text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                )}
                aria-current={active ? 'page' : undefined}
              >
                <Icon
                  name={item.icon}
                  size={20}
                  className={clsx(
                    active ? 'text-primary-600' : 'text-neutral-400'
                  )}
                />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
};
