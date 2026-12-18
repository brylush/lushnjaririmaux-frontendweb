// zelfde vorm als GET /api/recipes
export const mockGetAllRecipes = {
  items: [
    {
      id: 1,
      name: 'Spaghetti bolognese',
      description: 'Klassieke pasta met tomatensaus en gehakt.',
      servings: 4,
      imageUrl: null,
      tags: [{ id: 1, name: 'pasta' }],
    },
    {
      id: 2,
      name: 'Pannenkoeken',
      description: 'Dunne pannenkoeken voor 4 personen.',
      servings: 4,
      imageUrl: null,
      tags: [{ id: 2, name: 'zoet' }],
    },
    {
      id: 3,
      name: 'Tomatensoep',
      description: 'Verse soep met balletjes.',
      servings: 2,
      imageUrl: null,
      tags: [],
    },
  ],
};
