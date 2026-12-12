import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { ForgotPasswordForm } from '../components/AuthForms';
import { authRoutes } from './authRoutes';

export default function ForgotPassword() {
  const navigate = useNavigate();
  return (
    <AuthLayout title="Reset your password" subtitle="Enter your email and we’ll send you a reset link.">
      <ForgotPasswordForm onSwitch={(view) => navigate(authRoutes[view])} />
    </AuthLayout>
  );
}
