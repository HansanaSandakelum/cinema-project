import { useAdminMutation, useAdminQuery } from '../../common/adminQueries';
import type { FoodInput, FoodUpdate } from '../model/schemas';
import { addFood, getAdminFood, updateFood } from './adminFoodApi';

export const useAdminFood = () => useAdminQuery(['food'], getAdminFood);
export const useAddFood = () => useAdminMutation((input: FoodInput) => addFood(input));
export const useUpdateFood = () =>
  useAdminMutation(({ id, changes }: { id: string; changes: FoodUpdate }) =>
    updateFood(id, changes),
  );
