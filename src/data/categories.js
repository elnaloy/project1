const STORAGE_KEY_CATEGORIES = 'restaurant_categories';

const defaultCategories = [
  {
    id: 'cat-1',
    name: 'Завтраки',
    subcategories: [
      { id: 'sub-1-1', name: 'Каши' },
      { id: 'sub-1-2', name: 'Яичные блюда' },
    ],
  },
  {
    id: 'cat-2',
    name: 'Супы',
    subcategories: [
      { id: 'sub-2-1', name: 'Горячие супы' },
      { id: 'sub-2-2', name: 'Холодные супы' },
    ],
  },
  {
    id: 'cat-3',
    name: 'Горячие блюда',
    subcategories: [
      { id: 'sub-3-1', name: 'Мясо' },
      { id: 'sub-3-2', name: 'Рыба' },
      { id: 'sub-3-3', name: 'Овощи' },
    ],
  },
];

export function getCategories() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CATEGORIES);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (_) {}
  return defaultCategories;
}

export function saveCategories(categories) {
  localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(categories));
}

export function getSubcategoriesByCategoryId(categoryId) {
  const categories = getCategories();
  const cat = categories.find((c) => c.id === categoryId);
  return cat ? cat.subcategories : [];
}
