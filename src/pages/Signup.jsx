import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { SignupForm } from '../components/AuthForms';
import { authRoutes } from './authRoutes';

export default function Signup() {
  const navigate = useNavigate();
  return (
    <AuthLayout title="Create your account" subtitle="Start chatting with NeuroChat AI for free.">
      <SignupForm onSuccess={() => navigate('/')} onSwitch={(view) => navigate(authRoutes[view])} />
    </AuthLayout>
  );
}
