import React from 'react';
import type { MealFood } from '../../types';
import { Button } from '../common';

export interface MealFoodListProps {
  foods: MealFood[];
  onRemove?: (index: number) => void;
}

export const MealFoodList: React.FC<MealFoodListProps> = ({ foods, onRemove }) => {
  const totals = foods.reduce(
    (acc, food) => ({
      calories: acc.calories + food.macros.calories * (food.qty / 100),
      protein: acc.protein + food.macros.protein * (food.qty / 100),
      carbs: acc.carbs + food.macros.carbs * (food.qty / 100),
      fat: acc.fat + food.macros.fat * (food.qty / 100),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  if (foods.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-gray-500">
        No foods added yet. Use the search to add foods.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead>
          <tr>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
              Food
            </th>
            <th scope="col" className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
              Qty (g)
            </th>
            <th scope="col" className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
              Calories
            </th>
            <th scope="col" className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
              Protein
            </th>
            <th scope="col" className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
              Carbs
            </th>
            <th scope="col" className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
              Fat
            </th>
            {onRemove && (
              <th scope="col" className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                <span className="sr-only">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {foods.map((food, index) => {
            const scale = food.qty / 100;
            return (
              <tr key={`${food.food_id}-${index}`} className="hover:bg-gray-50 transition-colors">
                <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900">
                  {food.name}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-700">
                  {food.qty}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-700">
                  {Math.round(food.macros.calories * scale)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-700">
                  {Math.round(food.macros.protein * scale)}g
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-700">
                  {Math.round(food.macros.carbs * scale)}g
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-700">
                  {Math.round(food.macros.fat * scale)}g
                </td>
                {onRemove && (
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => onRemove(index)}
                    >
                      <svg
                        className="h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </Button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-gray-300 bg-gray-50 font-semibold">
            <td className="px-4 py-3 text-sm text-gray-900">Total</td>
            <td className="px-4 py-3 text-right text-sm text-gray-900" />
            <td className="px-4 py-3 text-right text-sm text-gray-900">
              {Math.round(totals.calories)}
            </td>
            <td className="px-4 py-3 text-right text-sm text-gray-900">
              {Math.round(totals.protein)}g
            </td>
            <td className="px-4 py-3 text-right text-sm text-gray-900">
              {Math.round(totals.carbs)}g
            </td>
            <td className="px-4 py-3 text-right text-sm text-gray-900">
              {Math.round(totals.fat)}g
            </td>
            {onRemove && <td className="px-4 py-3" />}
          </tr>
        </tfoot>
      </table>
    </div>
  );
};
