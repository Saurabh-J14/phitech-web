import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Activity, Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import AppIcon from '@/components/ui/AppIcon';
import Wordmark from '@/components/ui/Wordmark';
import TechLabsCredit from '@/components/ui/TechLabsCredit';
import toast from 'react-hot-toast';
import LiquidButton from '@/components/rare/LiquidButton';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/core/auth/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login } = useAuthStore();
  const [form, setForm] = useState({ userId: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  const mutation = useMutation({
    mutationFn: authService.login,
    onSuccess: ({ token, user, message }) => {
      login(token, user);
      toast.success(message || `Welcome, ${user.name}`);
      navigate(location.state?.from?.pathname ?? '/dashboard', { replace: true });
    },
    onError: (err) => toast.error(err.message),
  });

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const submit = (e) => {
    e.preventDefault();
    if (!form.userId || !form.password) return toast.error('Enter your user ID and password');
    if (!/^\d+$/.test(form.userId.trim())) return toast.error('User ID must be a number');
    mutation.mutate(form);
  };

  return (
    <div className="grid min-h-full lg:grid-cols-2">
      <div className="grid-bg relative hidden overflow-hidden border-r border-line/[0.06] lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-accent-500/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <AppIcon className="h-10 w-10" />
          <Wordmark className="text-xl" />
        </div>

        <div className="relative max-w-md">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-ink-50">
            Your grid, from substation to <span className="bg-gradient-to-r from-brand-400 to-accent-500 bg-clip-text text-transparent">consumer meter</span>.
          </h1>
          <p className="mt-4 text-ink-300">
            Map consumers, feeders and distribution transformers from the office. It's the same data your field team updates in the mobile app.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            {[
              { icon: Activity, title: 'Live progress', text: 'Completed vs pending surveys' },
              { icon: ShieldCheck, title: 'One source of truth', text: 'Shared API with mobile' },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="panel p-4">
                <Icon className="h-5 w-5 text-brand-400" />
                <p className="mt-3 text-sm font-medium text-ink-50">{title}</p>
                <p className="text-xs text-ink-400">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center justify-between gap-4">
          <p className="text-xs text-ink-400">© {new Date().getFullYear()} PhiTech · UtilityNet Web</p>
          <TechLabsCredit />
        </div>
      </div>

      <div className="relative flex items-center justify-center p-6">
        <ThemeToggle className="absolute right-6 top-6" />
        <form onSubmit={submit} className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <AppIcon className="h-10 w-10" />
            <Wordmark className="text-2xl" />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink-50">Sign in</h2>

          <div className="mt-8 space-y-4">
            <label className="block">
              <span className="label">User ID</span>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  className="field pl-9"
                  autoComplete="username"
                  inputMode="numeric"
                  value={form.userId}
                  onChange={(e) => setForm({ ...form, userId: e.target.value })}
                  placeholder="Enter user ID"
                />
              </div>
            </label>
            <label className="block">
              <span className="label">Password</span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  className="field px-9"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-100"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>
          </div>

          <LiquidButton
            type="submit"
            disabled={mutation.isPending}
            className="mt-6 flex w-full"
            buttonClassName="w-full"
            backgroundColor="bg-gradient-to-r from-brand-500 to-accent-500"
            textColor="text-white"
          >
            {mutation.isPending ? 'Signing in...' : 'Sign in'}
          </LiquidButton>

          <TechLabsCredit className="mt-10 justify-center lg:hidden" />
        </form>
      </div>
    </div>
  );
}
