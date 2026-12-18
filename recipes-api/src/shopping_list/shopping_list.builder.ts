import { Ingredient, ShoppingListItemDto } from './shopping_list.dto';
import { toBase, toDisplay } from './units';

export function buildShoppingList(rows: Ingredient[]): ShoppingListItemDto[] {
  const totals = new Map<
    string,
    { row: Ingredient; amount: number; unit: string }
  >();

  for (const row of rows) {
    const scaled = (row.amount * row.plannedServings) / row.recipeServings;
    const base = toBase(scaled, row.unit);
    const key = `${row.ingredientId}-${base.unit}`; // g en ml blijven aparte regels

    const existing = totals.get(key);
    if (existing) {
      existing.amount += base.amount;
    } else {
      totals.set(key, { row, amount: base.amount, unit: base.unit });
    }
  }

  return [...totals.values()].map(({ row, amount, unit }) => {
    const display = toDisplay(amount, unit as 'g' | 'ml' | 'stuk');
    return {
      ingredientId: row.ingredientId,
      ingredientName: row.ingredientName,
      amount: Math.round(display.amount * 100) / 100,
      unit: display.unit,
    };
  });
}
