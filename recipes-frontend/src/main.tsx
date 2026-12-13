import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import './index.css';
import Layout from './components/Layout';
import RecipeList from './pages/recipes/RecipeList';
import RecipeDetail from './pages/recipes/RecipeDetail';
import AddOrEditRecipe from './pages/recipes/AddOrEditRecipe';
import NotFound from './pages/NotFound';
import IngredientList from './pages/ingredients/IngredientList';
import AddOrEditIngredient from './pages/ingredients/AddOrEditIngredient';
import ThemeProvider from './contexts/theme/Theme.context';

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Navigate replace to='/recipes' /> },
      {
        path: '/recipes',
        children: [
          { index: true, element: <RecipeList /> },
          { path: ':id', element: <RecipeDetail /> },
          { path: 'add', element: <AddOrEditRecipe /> },
          { path: 'edit/:id', element: <AddOrEditRecipe /> },
        ],
      },
      {
        path: '/ingredients',
        children: [
          { index: true, element: <IngredientList /> },
          { path: 'add', element: <AddOrEditIngredient /> },
          { path: 'edit/:id', element: <AddOrEditIngredient /> },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  </StrictMode>,
);
