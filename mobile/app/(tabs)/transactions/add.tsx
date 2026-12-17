import React, { useState, useEffect } from 'react';
import { View, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { useBusiness } from '@/context/BusinessContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { TransactionForm, type TransactionFormData } from '@/components/transactions/TransactionForm';
import { createTransaction } from '@/hooks/useTransactions';
import type { Account } from '@shared/types';

export default function AddTransactionScreen() {
  const { activeBusinessId, userRole } = useBusiness();
  const router = useRouter();
  const canManageTransactions = userRole === 'business_manager' || userRole === 'superadmin';

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [saving, setSaving] = useState(false);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [accountsError, setAccountsError] = useState<string | null>(null);

  // Fetch accounts from Supabase. Switching business unmounts the form while its accounts load,
  // so accounts chosen for one business can never be saved into another.
  useEffect(() => {
    if (userRole && !canManageTransactions) {
      router.replace('/(tabs)/transactions');
      return;
    }

    if (!activeBusinessId) return;

    let current = true; // false once a newer load has started
    const fetchAccounts = async () => {
      setLoadingAccounts(true);
      setAccountsError(null);
      try {
        const { data, error } = await supabase
          .from('accounts')
          .select('*')
          .eq('business_id', activeBusinessId)
          .eq('is_active', true)
          .not('parent_account_id', 'is', null) // parents are only headings, as on the web
          .order('account_code', { ascending: true });

        if (error) throw new Error(error.message);
        if (current) setAccounts(data || []);
      } catch (err) {
        if (current) setAccountsError(err instanceof Error ? err.message : 'Gagal memuat akun');
      } finally {
        if (current) setLoadingAccounts(false);
      }
    };

    fetchAccounts();
    return () => {
      current = false;
    };
  }, [activeBusinessId, canManageTransactions, router, userRole]);

  const handleSubmit = async (data: TransactionFormData) => {
    if (!activeBusinessId) return;

    // Same defaults as the web form for the required columns `description` and `account`
    const mainAccount = accounts.find(
      (a) => a.id === (data.category === 'EARN' ? data.credit_account_id : data.debit_account_id)
    );

    setSaving(true);
    try {
      await createTransaction({
        business_id: activeBusinessId,
        date: data.date,
        category: data.category,
        name: data.name.trim(),
        description:
          data.description.trim() || mainAccount?.description || mainAccount?.account_name || '',
        amount: data.amount,
        account: data.is_double_entry ? 'Double-entry transaction' : '',
        is_double_entry: data.is_double_entry,
        debit_account_id: data.is_double_entry ? data.debit_account_id : null,
        credit_account_id: data.is_double_entry ? data.credit_account_id : null,
        status: data.status,
        notes: data.notes.trim() || null,
      });

      Alert.alert(
        'Berhasil',
        data.status === 'draft'
          ? 'Tersimpan sebagai draft, belum dihitung di laporan.'
          : 'Transaksi berhasil ditambahkan.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Gagal menyimpan');
    } finally {
      setSaving(false);
    }
  };

  if (loadingAccounts) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <Text className="text-gray-500">Memuat data akun...</Text>
      </SafeAreaView>
    );
  }

  if (accountsError) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center px-6">
        <Text className="text-red-600 text-center mb-4">{accountsError}</Text>
        <Button variant="ghost" onPress={() => router.back()}>
          Kembali
        </Button>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 pt-4 pb-3 border-b border-gray-100">
        <Text className="text-xl font-bold text-gray-900">Tambah Transaksi</Text>
      </View>

      <TransactionForm
        accounts={accounts}
        onSubmit={handleSubmit}
        onCancel={() => router.back()}
        saving={saving}
      />
    </SafeAreaView>
  );
}
