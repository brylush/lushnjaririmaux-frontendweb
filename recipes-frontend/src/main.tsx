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
import AuthProvider from './contexts/auth/Auth.context';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Logout from './pages/Logout';
import Register from './pages/Register';
import TagList from './pages/tags/TagList';
import MealPlanList from './pages/mealPlans/MealPlanList';
import MealPlanDetail from './pages/mealPlans/MealPlanDetail';
import AddOrEditMealPlan from './pages/mealPlans/AddOrEditMealPlan';
import UserList from './pages/users/UserList';
import { ADMIN_ROLE } from './contexts/auth';

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Navigate replace to='/recipes' /> },
      { path: '/login', element: <Login /> },
      { path: '/logout', element: <Logout /> },
      { path: '/register', element: <Register /> },
      {
        path: '/recipes',
        element: <PrivateRoute />,
        children: [
          { index: true, element: <RecipeList /> },
          { path: ':id', element: <RecipeDetail /> },
          { path: 'add', element: <AddOrEditRecipe /> },
          { path: 'edit/:id', element: <AddOrEditRecipe /> },
        ],
      },
      {
        path: '/ingredients',
        element: <PrivateRoute />,
        children: [
          { index: true, element: <IngredientList /> },
          { path: 'add', element: <AddOrEditIngredient /> },
          { path: 'edit/:id', element: <AddOrEditIngredient /> },
        ],
      },
      {
        path: '/tags',
        element: <PrivateRoute />,
        children: [{ index: true, element: <TagList /> }],
      },
      {
        path: '/meal-plans',
        element: <PrivateRoute />,
        children: [
          { index: true, element: <MealPlanList /> },
          { path: ':id', element: <MealPlanDetail /> },
          { path: 'add', element: <AddOrEditMealPlan /> },
          { path: 'edit/:id', element: <AddOrEditMealPlan /> },
        ],
      },
      {
        path: '/users',
        element: <PrivateRoute role={ADMIN_ROLE} />,
        children: [{ index: true, element: <UserList /> }],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </AuthProvider>
  </StrictMode>,
);
