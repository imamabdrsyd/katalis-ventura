'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { SegmentedToggle } from '@/components/ui/SegmentedToggle';
import { useLanguage } from '@/context/LanguageContext';
import { MemberTitleField } from './MemberTitleField';

type ApproveRole = 'investor' | 'business_manager';

/**
 * Setujui permintaan bergabung: pemilik memilih akses (Investor / akses penuh)
 * dan, untuk akses penuh, label jabatannya (Staff/Admin/Akuntan, dll).
 * Role tetap ditentukan approver, bukan requester (CRIT-02).
 *
 * Pilihan awal = akses yang diminta requester (migr 161), default Investor
 * (paling sempit). Memilih akses penuh mengisi label awal "Staff" karena kasus
 * tersering adalah karyawan yang di-hire. Permintaan hanya usulan — pemilik
 * tetap bebas mengganti.
 */
export function ApproveJoinRequestModal({
  requestId,
  requesterName,
  requestedRole = 'investor',
  onClose,
  onApproved,
}: {
  requestId: string;
  requesterName: string;
  requestedRole?: ApproveRole;
  onClose: () => void;
  onApproved: (result: { role: ApproveRole; member_title: string | null }) => void;
}) {
  const { t } = useLanguage();
  const tm = t.members;
  const [role, setRole] = useState<ApproveRole>(requestedRole);
  const [title, setTitle] = useState(requestedRole === 'business_manager' ? tm.titlePresets[0] : '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRoleChange = (next: ApproveRole) => {
    setRole(next);
    if (next === 'business_manager' && title === '') setTitle(tm.titlePresets[0]);
  };

  const handleApprove = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/business-join-requests/${requestId}/approve`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          member_title: role === 'business_manager' ? title : null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || tm.approveFailed);
        return;
      }
      onApproved({ role, member_title: data.member_title ?? null });
    } catch {
      setError(tm.approveFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={() => { if (!submitting) onClose(); }}
      title={tm.approveTitle.replace('{name}', requesterName)}
      footer={
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="btn-secondary flex-1"
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            onClick={handleApprove}
            disabled={submitting}
            className="btn-primary flex-1 inline-flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {tm.approveAction}
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{tm.approveAccess}</p>
          <SegmentedToggle<ApproveRole>
            fullWidth
            ariaLabel={tm.approveAccess}
            value={role}
            onChange={handleRoleChange}
            options={[
              { value: 'investor', label: tm.approveAccessInvestor },
              { value: 'business_manager', label: tm.approveAccessFull },
            ]}
          />
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {role === 'investor' ? tm.approveAccessInvestorDesc : tm.approveAccessFullDesc}
          </p>
        </div>

        {role === 'business_manager' && (
          <MemberTitleField value={title} onChange={setTitle} />
        )}

        {error && (
          <div role="alert" className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
