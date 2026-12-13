'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Briefcase, TrendingUp, User, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import FloatingField from '@/components/ui/FloatingField';
import { getErrorMessage } from '@/lib/utils';

export default function SignUpPage() {
  const { t } = useLanguage();
  const ta = t.auth;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState<'business_manager' | 'investor'>(
    'business_manager'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();

  // Redirect to dashboard if already logged in
  useEffect(() => {
    const checkSession = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (user && !error) {
        router.push('/dashboard');
      }
    };

    checkSession();
  }, [supabase, router]);

  const handleGoogleSignUp = async () => {
    setError(null);
    setLoading(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (oauthError) throw oauthError;
    } catch (err) {
      setError(getErrorMessage(err, ta.errGoogleSignUp));
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            default_role: selectedRole,
          },
        },
      });

      if (signUpError) throw signUpError;

      // Profile is auto-created by database trigger
      // Wait a moment for the trigger to complete
      if (data.user) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Redirect based on role
      if (selectedRole === 'business_manager') {
        router.push('/setup-business');
      } else {
        router.push('/join-business');
      }
    } catch (err) {
      setError(getErrorMessage(err, ta.errSignUp));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Image src="/images/favicon.png" alt="AXION" width={60} height={60} className="object-contain dark:hidden" />
      <Image src="/images/favicon-dark.png" alt="AXION" width={60} height={60} className="object-contain hidden dark:block" />
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-8">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">{ta.signupTitle}</h1>
        <p className="text-sm mt-2 text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1">
          {ta.signupEnter}
          <Image src="/images/axion.png" alt="AXION" width={60} height={20} className="object-contain dark:hidden" />
          <Image src="/images/axion-dark.png" alt="AXION" width={60} height={20} className="object-contain hidden dark:block" />
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      <form onSubmit={handleSignUp} className="space-y-5">
        <FloatingField
          label={ta.fullNameLabel}
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          icon={<User className="w-4 h-4" />}
          required
        />

        <FloatingField
          label={ta.emailLabel}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          icon={<Mail className="w-4 h-4" />}
          required
        />

        <FloatingField
          label={ta.passwordLabel}
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          icon={<Lock className="w-4 h-4" />}
          required
          minLength={6}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
        />

        <div>
          <label className="label mb-3">{ta.registerAsLabel}</label>
          <div className="space-y-2">
            <label className="flex items-center p-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50 dark:has-[:checked]:bg-indigo-900/30">
              <input
                type="radio"
                name="role"
                value="business_manager"
                checked={selectedRole === 'business_manager'}
                onChange={(e) =>
                  setSelectedRole(e.target.value as 'business_manager')
                }
                className="mr-3 w-4 h-4 text-indigo-500"
              />
              <div className="flex-1">
                <div className="font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  {t.roles.businessManager}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {ta.roleManagerDesc}
                </div>
              </div>
            </label>

            <label className="flex items-center p-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50 dark:has-[:checked]:bg-indigo-900/30">
              <input
                type="radio"
                name="role"
                value="investor"
                checked={selectedRole === 'investor'}
                onChange={(e) => setSelectedRole(e.target.value as 'investor')}
                className="mr-3 w-4 h-4 text-indigo-500"
              />
              <div className="flex-1">
                <div className="font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  {t.roles.investor}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {ta.roleInvestorDesc}
                </div>
              </div>
            </label>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary-glow w-full py-3">
          {loading ? ta.creatingAccount : ta.createAccountButton}
        </button>
      </form>

      <div className="flex items-center my-5">
        <div className="flex-1 border-t border-gray-200 dark:border-gray-600" />
        <span className="px-3 text-sm text-gray-400 dark:text-gray-500">{t.common.or}</span>
        <div className="flex-1 border-t border-gray-200 dark:border-gray-600" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignUp}
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        {ta.signUpWithGoogle}
      </button>

      <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
        {ta.haveAccount}{' '}
        <Link href="/login" className="text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 font-semibold">
          {ta.signInLink}
        </Link>
      </p>
    </div>
    </>
  );
}
