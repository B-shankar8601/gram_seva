import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, KeyRound, Shield, User, Wrench } from 'lucide-react';
import { Logo } from '../components/Logo';
import { authApi, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';

interface LoginPageProps {
  defaultRole?: Role;
}

const PORTAL_META: Record<
  Role,
  { title: string; subtitle: string; icon: React.ReactNode; sampleEmail: string; samplePass: string }
> = {
  CITIZEN: {
    title: 'Citizen Login Portal',
    subtitle: 'Report local village problems and track complaint resolution.',
    icon: <User className="h-5 w-5" />,
    sampleEmail: 'citizen@gramseva.gov.in',
    samplePass: 'Citizen@123',
  },
  ADMIN: {
    title: 'Gram Panchayat Admin Login',
    subtitle: 'Manage grievances, assign field staff, and review village analytics.',
    icon: <Shield className="h-5 w-5" />,
    sampleEmail: 'admin@gramseva.gov.in',
    samplePass: 'Admin@123',
  },
  STAFF: {
    title: 'Field Staff Login Portal',
    subtitle: 'View assigned tasks, navigate GPS locations, and upload repair proof.',
    icon: <Wrench className="h-5 w-5" />,
    sampleEmail: 'ramesh.staff@gramseva.gov.in',
    samplePass: 'Staff@123',
  },
};

export const LoginPage: React.FC<LoginPageProps> = ({ defaultRole = 'CITIZEN' }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setSession } = useAuth();

  const [role, setRole] = useState<Role>(defaultRole);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const meta = PORTAL_META[role];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!identifier.trim() || !password) {
      setError('Please enter your email/mobile number and password.');
      return;
    }

    setLoading(true);
    try {
      const auth = await authApi.login({
        identifier: identifier.trim(),
        password,
        expectedRole: role,
      });
      setSession(auth);

      const redirect = searchParams.get('redirect');
      if (redirect && role === 'CITIZEN') {
        navigate(redirect);
      } else if (auth.user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (auth.user.role === 'STAFF') {
        navigate('/staff/dashboard');
      } else {
        navigate('/citizen/dashboard');
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gov-surface flex flex-col">
      <div className="gov-tricolor-bar h-1.5 w-full" />
      <header className="border-b border-slate-200 bg-white px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <Link to="/">
          <Logo />
        </Link>
        <Link to="/" className="btn-outline !py-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md space-y-5">
          {/* Role Switcher */}
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
            {(['CITIZEN', 'ADMIN', 'STAFF'] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRole(r);
                  setError(null);
                }}
                className={`rounded-xl py-2.5 text-xs font-bold transition ${
                  role === r
                    ? 'bg-gov-navy text-white shadow'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="glass-card p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-gov-navy p-2.5 text-white">
                {meta.icon}
              </div>
              <div>
                <h1 className="font-display text-xl font-extrabold text-gov-navy">
                  {meta.title}
                </h1>
                <p className="mt-0.5 text-xs text-slate-500">{meta.subtitle}</p>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address or Mobile Number
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter email or 10-digit mobile"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="input-field"
                  required
                />
              </div>

              <button type="submit" disabled={loading} className="btn-green w-full py-3">
                <KeyRound className="h-4 w-4" />
                {loading ? 'Signing in...' : `Sign in as ${role}`}
              </button>
            </form>

            {role === 'CITIZEN' && (
              <p className="text-center text-xs text-slate-600">
                New villager?{' '}
                <Link to="/register" className="font-bold text-gov-blue hover:text-gov-green">
                  Create Citizen Account
                </Link>
              </p>
            )}

            {/* Quick Sample Credentials Helper */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-600">Sample {role} Credentials</span>
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier(meta.sampleEmail);
                    setPassword(meta.samplePass);
                  }}
                  className="font-bold text-gov-green hover:underline"
                >
                  Auto-fill
                </button>
              </div>
              <div className="mt-1 text-slate-500">
                Email: <code>{meta.sampleEmail}</code> • Pass: <code>{meta.samplePass}</code>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
