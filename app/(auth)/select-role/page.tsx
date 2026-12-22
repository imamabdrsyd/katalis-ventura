'use client';
import { CardFormSkeleton } from '@/components/ui/PageSkeleton';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Building2, Users } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { useLanguage } from '@/context/LanguageContext';
import { getErrorMessage } from '@/lib/utils';

export default function SelectRolePage() {
  const { t } = useLanguage();
  // Langkah pertama hanya memilih jalur: buat bisnis (→ pemilik) atau gabung.
  // Akses saat gabung (Investor / Anggota tim) dipilih di /join-business dan
  // tetap diputuskan pemilik saat approve.
  const [path, setPath] = useState<'create' | 'join'>('create');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();

  // Cek apakah user sudah punya role — jika sudah, redirect ke dashboard
  useEffect(() => {
    const checkExistingRole = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: roles } = await supabase
        .from('user_business_roles')
        .select('id')
        .eq('user_id', user.id)
        .limit(1);

      if (roles && roles.length > 0) {
        router.push('/dashboard');
        return;
      }

      setChecking(false);
    };

    checkExistingRole();
  }, [supabase, router]);

  const handleSelectRole = async () => {
    setError(null);
    setLoading(true);

    try {
      // default_role di sini hanya penanda tujuan onboarding untuk
      // BusinessContext (user tanpa bisnis: investor → /join-business,
      // business_manager → /setup-business). Role per bisnis tetap dari
      // user_business_roles: pembuat = pemilik, yang gabung = keputusan pemilik.
      const { error: updateError } = await supabase.auth.updateUser({
        data: { default_role: path === 'create' ? 'business_manager' : 'investor' },
      });

      if (updateError) throw updateError;

      if (path === 'create') {
        router.push('/setup-business');
      } else {
        router.push('/join-business');
      }
    } catch (err) {
      setError(getErrorMessage(err, t.auth.errGeneric));
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <CardFormSkeleton />
      </div>
    );
  }

  return (
    <>
      <Image src="/images/favicon.png" alt="AXION" width={60} height={60} className="object-contain dark:hidden" />
      <Image src="/images/favicon-dark.png" alt="AXION" width={60} height={60} className="object-contain hidden dark:block" />
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">{t.auth.selectRoleTitle}</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">{t.auth.selectRoleSubtitle}</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}

        <div className="space-y-3 mb-6">
          {([
            { value: 'create', icon: Building2, title: t.auth.selectRoleCreate, desc: t.auth.selectRoleCreateDesc },
            { value: 'join', icon: Users, title: t.auth.selectRoleJoin, desc: t.auth.selectRoleJoinDesc },
          ] as const).map(({ value, icon: Icon, title, desc }) => (
            <label
              key={value}
              className="flex items-center p-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 dark:has-[:checked]:bg-primary-900/30"
            >
              <input
                type="radio"
                name="onboarding-path"
                value={value}
                checked={path === value}
                onChange={() => setPath(value)}
                className="mr-3 w-4 h-4 text-primary-500"
              />
              <div className="flex-1">
                <div className="font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                  <Icon className="w-5 h-5" />
                  {title}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">{desc}</div>
              </div>
            </label>
          ))}
        </div>

        <button
          onClick={handleSelectRole}
          disabled={loading}
          className="btn-primary w-full py-3"
        >
          {loading ? t.common.saving : t.auth.selectRoleContinue}
        </button>
      </div>
    </>
  );
}
