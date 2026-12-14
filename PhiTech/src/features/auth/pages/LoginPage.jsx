import { Fragment, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Building2, Eye, EyeOff, Gauge, GitBranch, Lock, User, Zap } from 'lucide-react';
import AppIcon from '@/components/ui/AppIcon';
import Wordmark from '@/components/ui/Wordmark';
import TechLabsCredit from '@/components/ui/TechLabsCredit';
import toast from 'react-hot-toast';
import LiquidButton from '@/components/rare/LiquidButton';
import ThemeToggle from '@/components/ui/ThemeToggle';
import GridFlowBackground from '@/components/ui/GridFlowBackground';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/core/auth/authStore';

// The path power takes, which is also how the app is organised.
const FLOW = [
  { icon: Building2, label: 'Substation' },
  { icon: GitBranch, label: 'Feeder' },
  { icon: Zap, label: 'Transformer' },
  { icon: Gauge, label: 'Consumer meter' },
];

function FlowStrip() {
  return (
    <div className="flex items-start">
      {FLOW.map(({ icon: Icon, label }, i) => (
        <Fragment key={label}>
          <div className="flex w-20 shrink-0 flex-col items-center gap-2 text-center">
            <div className="panel flex h-11 w-11 items-center justify-center rounded-xl text-brand-400">
              <Icon className="h-5 w-5" />
            </div>
            <span className="text-[11px] font-medium leading-tight text-ink-300">{label}</span>
          </div>
          {i < FLOW.length - 1 && (
            <svg className="mt-[21px] h-0.5 min-w-6 flex-1" preserveAspectRatio="none" viewBox="0 0 100 2" aria-hidden="true">
              <line x1="0" y1="1" x2="100" y2="1" stroke="var(--flow-node-strong)" strokeWidth="2" className="login-flow-dash" vectorEffect="non-scaling-stroke" />
            </svg>
          )}
        </Fragment>
      ))}
    </div>
  );
}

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
    <div className="min-h-app relative isolate grid overflow-hidden lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      {/* Background: soft moving light plus the animated power network */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="login-aurora absolute -left-40 top-1/4 h-[32rem] w-[32rem] rounded-full bg-brand-500/15 blur-3xl" />
        <div className="login-aurora absolute -right-32 bottom-[-10rem] h-[30rem] w-[30rem] rounded-full bg-accent-500/15 blur-3xl [animation-delay:-8s]" />
        <GridFlowBackground className="opacity-90" />
        {/* Calm the diagram behind the text on the left; on phones, behind everything */}
        <div className="absolute inset-0 bg-ink-950/55 lg:bg-transparent lg:bg-[linear-gradient(90deg,var(--color-ink-950)_0%,color-mix(in_oklab,var(--color-ink-950)_85%,transparent)_30%,transparent_55%)]" />
      </div>

      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      {/* Left: what PhiTech is for */}
      <section className="relative hidden flex-col justify-between p-12 xl:p-14 lg:flex">
        <div className="flex items-center gap-3">
          <AppIcon className="h-10 w-10" />
          <Wordmark className="text-xl" />
        </div>

        <div className="max-w-lg">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-brand-400">UtilityNet Web</p>
          <h1 className="text-4xl font-semibold leading-[1.15] tracking-tight text-ink-50 xl:text-[2.75rem]">
            Your grid, from substation to{' '}
            <span className="bg-gradient-to-r from-brand-400 to-accent-500 bg-clip-text text-transparent">consumer meter</span>.
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-300">
            Map consumers to feeders and distribution transformers, track survey progress across the network and keep every consumer record up to date.
          </p>
          <div className="mt-10 max-w-md">
            <FlowStrip />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <p className="text-xs text-ink-400">© {new Date().getFullYear()} PhiTech · UtilityNet Web</p>
          <TechLabsCredit />
        </div>
      </section>

      {/* Right: sign in */}
      <section className="relative flex items-center justify-center px-4 pb-8 pt-20 sm:p-8">
        <div className="w-full max-w-[400px]">
          <div className="mb-6 flex items-center justify-center gap-3 lg:hidden">
            <AppIcon className="h-10 w-10" />
            <Wordmark className="text-2xl" />
          </div>

          <form onSubmit={submit} className="panel relative overflow-hidden rounded-3xl bg-ink-900/85 p-6 shadow-2xl sm:p-8">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/60 to-transparent" />

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/15 to-accent-500/15 text-brand-400 ring-1 ring-brand-500/20">
              <Lock className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-ink-50">Welcome back</h2>
            <p className="mt-1 text-sm text-ink-400">Sign in to continue to PhiTech.</p>

            <div className="mt-6 space-y-4">
              <label className="block">
                <span className="label">User ID</span>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    className="field h-11 pl-9"
                    name="username"
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="next"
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
                    className="field h-11 pl-9 pr-11"
                    name="password"
                    enterKeyHint="go"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    className="absolute right-0.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-ink-400 hover:text-ink-100"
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

            <p className="mt-5 text-center text-xs text-ink-400">Need access? Contact your administrator.</p>
          </form>

          <TechLabsCredit className="mt-8 justify-center lg:hidden" />
        </div>
      </section>
    </div>
  );
}
