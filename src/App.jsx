import { lazy, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import RootLayout from './layouts/RootLayout.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';

const Home = lazy(() => import('./pages/Home.jsx'));
const Club = lazy(() => import('../app/Club'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Signup = lazy(() => import('./pages/Signup.jsx'));
const AuthCallback = lazy(() => import('./pages/AuthCallback.jsx'));
const Customize = lazy(() => import('./pages/Customize.jsx'));
const Orders = lazy(() => import('./pages/Orders.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

export default function App() {
  return (
    <Routes>
      <Route index element={import.meta.env.DEV ? <Club /> : <ReturnToClub />} />
      <Route element={<RootLayout />}>
        <Route path="chillchaska" element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="auth/callback" element={<AuthCallback />} />
        <Route
          path="customize"
          element={
            ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
              ? <Customize />
              : <ProtectedRoute><Customize /></ProtectedRoute>
          }
        />
        <Route
          path="orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

function ReturnToClub() {
  useEffect(() => { location.reload(); }, []);
  return null;
}
