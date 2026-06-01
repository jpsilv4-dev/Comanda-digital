import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import SelectUserPage from './pages/SelectUserPage';
import DashboardPage from './pages/DashboardPage';
import TablesPage from './pages/TablesPage';
import TableDetailPage from './pages/TableDetailPage';
import OrdersPage from './pages/OrdersPage';
import MenuPage from './pages/MenuPage';
import UsersPage from './pages/UsersPage';
import { useUser } from './contexts/UserContext';

function App() {
  const { currentUser } = useUser();

  if (!currentUser) return <SelectUserPage />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={
          currentUser.role === 'ADMIN'
            ? <DashboardPage />
            : <Navigate to="/tables" replace />
        } />
        <Route path="/tables" element={<TablesPage />} />
        <Route path="/tables/:id" element={<TableDetailPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/menu" element={<MenuPage />} />
        {currentUser.role === 'ADMIN' && (
          <Route path="/users" element={<UsersPage />} />
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
