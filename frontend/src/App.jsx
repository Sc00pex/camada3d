import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Button } from '@mui/material';
import { useAuth } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import { EmptyState, Loading } from './components/Common';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import OrdersPage from './pages/OrdersPage';
import ClientsPage from './pages/ClientsPage';
import OrderFormPage from './pages/OrderFormPage';
import OrderDetailPage from './pages/OrderDetailPage';

function ProtectedRoute() {
  const { user, checking } = useAuth();
  const location = useLocation();
  if (checking) return <Loading />;
  if (!user)
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return (
    <StoreProvider>
      <Outlet />
    </StoreProvider>
  );
}
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage key="login" />} />
      <Route path="/cadastro" element={<AuthPage register key="register" />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="encomendas" element={<OrdersPage />} />
          <Route path="encomendas/nova" element={<OrderFormPage key="new" />} />
          <Route path="encomendas/:id" element={<OrderDetailPage />} />
          <Route path="encomendas/:id/editar" element={<OrderFormPage key="edit" />} />
          <Route path="clientes" element={<ClientsPage />} />
          <Route
            path="*"
            element={
              <EmptyState
                title="Essa página não foi encontrada."
                description="Volte para sua oficina e continue de onde parou."
                action={
                  <Button component={Link} to="/" variant="contained">
                    Ir para a visão geral
                  </Button>
                }
              />
            }
          />
        </Route>
      </Route>
    </Routes>
  );
}
