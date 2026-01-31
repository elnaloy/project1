const STORAGE_KEY_DISHES = 'restaurant_dishes';

export const DISH_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

export function getDishes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DISHES);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (_) {}
  return [];
}

export function saveDishes(dishes) {
  localStorage.setItem(STORAGE_KEY_DISHES, JSON.stringify(dishes));
}

export function addDish(dish) {
  const dishes = getDishes();
  const newDish = {
    ...dish,
    id: `dish-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    createdAt: new Date().toISOString(),
  };
  dishes.push(newDish);
  saveDishes(dishes);
  return newDish;
}

export function updateDish(id, updates) {
  const dishes = getDishes();
  const idx = dishes.findIndex((d) => d.id === id);
  if (idx === -1) return null;
  dishes[idx] = { ...dishes[idx], ...updates };
  saveDishes(dishes);
  return dishes[idx];
}

export function deleteDish(id) {
  const dishes = getDishes().filter((d) => d.id !== id);
  saveDishes(dishes);
  return true;
}

export function getDishById(id) {
  return getDishes().find((d) => d.id === id);
}
