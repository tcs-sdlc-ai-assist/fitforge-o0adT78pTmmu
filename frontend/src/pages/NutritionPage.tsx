import React, { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Food, MealFood, MacroTargets } from '../types';
import { Card, Button, Modal } from '../components/common';
import { useToast } from '../components/common';
import { getMeals, getDailyMacros, logMeal } from '../api/meals';
import { createCustomFood } from '../api/foods';
import { getGoal } from '../api/goals';
import { MacroSummary } from '../components/nutrition/MacroSummary';
import { MealFoodList } from '../components/nutrition/MealFoodList';
import { FoodSearch } from '../components/nutrition/FoodSearch';
import { CustomFoodForm } from '../components/nutrition/CustomFoodForm';
import type { CustomFoodCreate } from '../types';

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const NutritionPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [selectedDate, setSelectedDate] = useState(() => formatDate(new Date()));
  const [isFoodSearchOpen, setIsFoodSearchOpen] = useState(false);
  const [isCustomFoodOpen, setIsCustomFoodOpen] = useState(false);
  const [pendingFoods, setPendingFoods] = useState<MealFood[]>([]);

  const {
    data: meals,
    isLoading: mealsLoading,
    isError: mealsError,
  } = useQuery({
    queryKey: ['meals', selectedDate],
    queryFn: () => getMeals(selectedDate),
  });

  const {
    data: dailyMacros,
    isLoading: macrosLoading,
  } = useQuery({
    queryKey: ['dailyMacros', selectedDate],
    queryFn: () => getDailyMacros(selectedDate),
  });

  const { data: goal } = useQuery({
    queryKey: ['goal'],
    queryFn: getGoal,
  });

  const logMealMutation = useMutation({
    mutationFn: logMeal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals', selectedDate] });
      queryClient.invalidateQueries({ queryKey: ['dailyMacros', selectedDate] });
      setPendingFoods([]);
      addToast('Meal logged successfully', 'success');
    },
    onError: (err: Error) => {
      addToast(err.message || 'Failed to log meal', 'error');
    },
  });

  const createFoodMutation = useMutation({
    mutationFn: createCustomFood,
    onSuccess: (food) => {
      queryClient.invalidateQueries({ queryKey: ['foodSearch'] });
      setIsCustomFoodOpen(false);
      addToast(`Custom food "${food.name}" created`, 'success');
    },
    onError: (err: Error) => {
      addToast(err.message || 'Failed to create custom food', 'error');
    },
  });

  const handleDateChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSelectedDate(e.target.value);
    },
    []
  );

  const handleFoodSelect = useCallback(
    (food: Food, qty: number) => {
      const mealFood: MealFood = {
        food_id: food.id,
        name: food.name,
        qty,
        macros: food.macros,
      };
      setPendingFoods((prev) => [...prev, mealFood]);
    },
    []
  );

  const handleRemoveFood = useCallback((index: number) => {
    setPendingFoods((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleLogMeal = useCallback(() => {
    if (pendingFoods.length === 0) return;
    logMealMutation.mutate({
      date: selectedDate,
      foods: pendingFoods.map((f) => ({ food_id: f.food_id, qty: f.qty })),
    });
  }, [pendingFoods, selectedDate, logMealMutation]);

  const handleCreateCustomFood = useCallback(
    (data: CustomFoodCreate) => {
      createFoodMutation.mutate(data);
    },
    [createFoodMutation]
  );

  const macroTargets: MacroTargets | undefined = goal?.macro_targets;

  const macroTotals = useMemo(
    () =>
      dailyMacros?.totals ?? { calories: 0, protein: 0, carbs: 0, fat: 0 },
    [dailyMacros]
  );

  const existingMealFoods: MealFood[] = useMemo(
    () => (meals ?? []).flatMap((meal) => meal.foods),
    [meals]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Nutrition</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track your daily food intake and macros
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="nutrition-date" className="sr-only">
            Select date
          </label>
          <input
            id="nutrition-date"
            type="date"
            value={selectedDate}
            onChange={handleDateChange}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 transition-colors focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
      </div>

      {macrosLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-gray-200" />
          ))}
        </div>
      ) : (
        <MacroSummary totals={macroTotals} targets={macroTargets} />
      )}

      <Card
        header={
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Add New Meal</h2>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsCustomFoodOpen(true)}
              >
                <svg
                  className="mr-1.5 h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Custom Food
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsFoodSearchOpen(true)}
              >
                <svg
                  className="mr-1.5 h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Add Food
              </Button>
            </div>
          </div>
        }
        footer={
          pendingFoods.length > 0 ? (
            <div className="flex justify-end">
              <Button
                variant="primary"
                onClick={handleLogMeal}
                isLoading={logMealMutation.isPending}
                disabled={logMealMutation.isPending}
              >
                Log Meal ({pendingFoods.length} item{pendingFoods.length !== 1 ? 's' : ''})
              </Button>
            </div>
          ) : undefined
        }
      >
        {isFoodSearchOpen && (
          <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <FoodSearch
              onSelect={handleFoodSelect}
              onClose={() => setIsFoodSearchOpen(false)}
            />
          </div>
        )}
        <MealFoodList foods={pendingFoods} onRemove={handleRemoveFood} />
      </Card>

      <Card
        header={
          <h2 className="text-lg font-semibold text-gray-900">
            Meals for {selectedDate}
          </h2>
        }
      >
        {mealsLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded bg-gray-200" />
            ))}
          </div>
        ) : mealsError ? (
          <p className="py-4 text-center text-sm text-error" role="alert">
            Failed to load meals. Please try again.
          </p>
        ) : existingMealFoods.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500">
            No meals logged for this date yet.
          </p>
        ) : (
          <MealFoodList foods={existingMealFoods} />
        )}
      </Card>

      <Modal
        isOpen={isCustomFoodOpen}
        onClose={() => setIsCustomFoodOpen(false)}
        title="Add Custom Food"
        size="md"
      >
        <CustomFoodForm
          onSubmit={handleCreateCustomFood}
          isLoading={createFoodMutation.isPending}
          onCancel={() => setIsCustomFoodOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default NutritionPage;
