import React, { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Food } from '../../types';
import { SearchBar, Button, LoadingSpinner, EmptyState } from '../common';
import { searchFoods } from '../../api/foods';

export interface FoodSearchProps {
  onSelect: (food: Food, qty: number) => void;
  onClose?: () => void;
}

export const FoodSearch: React.FC<FoodSearchProps> = ({ onSelect, onClose }) => {
  const [search, setSearch] = useState('');
  const [quantities, setQuantities] = useState<Record<string, string>>({});

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['foodSearch', search],
    queryFn: () => searchFoods(search),
    enabled: search.trim().length >= 2,
  });

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
  }, []);

  const handleQuantityChange = useCallback(
    (foodId: string, value: string) => {
      setQuantities((prev) => ({ ...prev, [foodId]: value }));
    },
    []
  );

  const handleAdd = useCallback(
    (food: Food) => {
      const raw = quantities[food.id] || '100';
      const qty = Number(raw);
      if (isNaN(qty) || qty <= 0) return;
      onSelect(food, qty);
      setQuantities((prev) => {
        const next = { ...prev };
        delete next[food.id];
        return next;
      });
    },
    [quantities, onSelect]
  );

  const foods = data?.foods ?? [];
  const hasSearched = search.trim().length >= 2;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <SearchBar
            value={search}
            onChange={handleSearch}
            placeholder="Search foods (min 2 characters)..."
            debounceMs={400}
          />
        </div>
        {onClose && (
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        )}
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner size="md" />
        </div>
      )}

      {isError && (
        <p className="py-4 text-center text-sm text-error" role="alert">
          {(error as Error)?.message || 'Failed to search foods'}
        </p>
      )}

      {!isLoading && !isError && hasSearched && foods.length === 0 && (
        <EmptyState
          title="No foods found"
          description="Try a different search term or add a custom food."
        />
      )}

      {!isLoading && foods.length > 0 && (
        <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200" role="list">
          {foods.map((food) => (
            <li
              key={food.id}
              className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {food.name}
                </p>
                <p className="text-xs text-gray-500">
                  Per 100g: {food.macros.calories} kcal · {food.macros.protein}g P · {food.macros.carbs}g C · {food.macros.fat}g F
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor={`qty-${food.id}`} className="sr-only">
                  Quantity in grams for {food.name}
                </label>
                <input
                  id={`qty-${food.id}`}
                  type="number"
                  min="1"
                  placeholder="100"
                  value={quantities[food.id] ?? ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleQuantityChange(food.id, e.target.value)
                  }
                  className="w-20 rounded-lg border border-gray-300 px-2 py-1.5 text-sm text-gray-900 focus:border-primary-500 focus:ring-primary-500 transition-colors"
                />
                <span className="text-xs text-gray-500">g</span>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleAdd(food)}
                >
                  Add
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
