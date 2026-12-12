import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { LoginForm } from '../components/AuthForms';
import { authRoutes } from './authRoutes';

export default function Login() {
  const navigate = useNavigate();
  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to continue to NeuroChat AI.">
      <LoginForm onSuccess={() => navigate('/')} onSwitch={(view) => navigate(authRoutes[view])} />
    </AuthLayout>
  );
}
