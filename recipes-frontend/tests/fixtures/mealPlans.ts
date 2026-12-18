// zelfde vorm als GET /api/meal-plans/:id
export const mockMealPlan = {
  id: 1,
  userId: 2,
  weekStart: '2026-12-14',
  recipes: [
    {
      day: 1,
      servings: 2,
      recipe: { id: 1, name: 'Spaghetti bolognese', servings: 4 },
    },
    {
      day: 3,
      servings: 4,
      recipe: { id: 2, name: 'Pannenkoeken', servings: 4 },
    },
  ],
};

// zelfde vorm als GET /api/meal-plans/:id/shopping-list
export const mockShoppingList = {
  items: [
    { ingredientId: 3, ingredientName: 'Bloem', amount: 250, unit: 'g' },
    { ingredientId: 2, ingredientName: 'Gehakt', amount: 0.25, unit: 'kg' },
    { ingredientId: 4, ingredientName: 'Melk', amount: 1.5, unit: 'l' },
  ],
};
