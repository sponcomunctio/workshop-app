import { Toaster } from '@/components/ui/toaster';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { ThemeProvider } from '@/lib/ThemeContext';
import Layout from '@/components/Layout';

import Dashboard from '@/pages/Dashboard';
import Cars from '@/pages/Cars';
import AddCar from '@/pages/AddCar';
import CarDetail from '@/pages/CarDetail';
import EditCar from '@/pages/EditCar';
import Search from '@/pages/Search';
import Maintenance from '@/pages/Maintenance';
import Settings from '@/pages/Settings';
import PublicCarPage from '@/pages/PublicCarPage';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/car/:uniqueId" element={<PublicCarPage />} />
      <Route path="/login" element={<Navigate to="/" replace />} />

      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/cars" element={<Cars />} />
        <Route path="/cars/:id" element={<CarDetail />} />
        <Route path="/cars/:id/edit" element={<EditCar />} />
        <Route path="/add-car" element={<AddCar />} />
        <Route path="/search" element={<Search />} />
        <Route path="/maintenance" element={<Maintenance />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AppRoutes />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
