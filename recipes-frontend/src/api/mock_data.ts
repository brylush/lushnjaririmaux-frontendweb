import type { Recipe } from '../types';

// zelfde data als de seed van de back-end
const RECIPE_DATA: Recipe[] = [
  {
    id: 1,
    name: 'Spaghetti bolognese',
    description: 'Klassieke pasta met tomatensaus en gehakt.',
    servings: 4,
  },
  {
    id: 2,
    name: 'Kip curry',
    description: 'Romige curry met kip en rijst.',
    servings: 2,
  },
  {
    id: 3,
    name: 'Groentesoep',
    description: 'Verse soep met seizoensgroenten.',
    servings: 6,
  },
];

export default RECIPE_DATA;
