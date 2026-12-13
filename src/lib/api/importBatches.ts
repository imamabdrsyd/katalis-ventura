import { createClient } from '@/lib/supabase';

// ============================================
// Types
// ============================================

export type ImportBatchStatus =
  | 'pending'
  | 'success'
  | 'partial'
  | 'failed'
  | 'rolled_back';

export type ImportBatchMode = 'smart' | 'full';

export type ImportBatchError = {
  row?: number;
  column?: string;
  message: string;
};

export interface ImportBatch {
  id: string;
  business_id: string;
  file_name: string;
  file_size: number | null;
  mime_type: string | null;
  import_mode: ImportBatchMode;
  total_rows: number;
  inserted_count: number;
  failed_count: number;
  status: ImportBatchStatus;
  errors: ImportBatchError[];
  notes: string | null;
  imported_by: string;
  imported_at: string;
  rolled_back_at: string | null;
  rolled_back_by: string | null;
  // Joined
  importer?: { id: string; full_name: string | null; avatar_url: string | null } | null;
}

export interface CreateImportBatchInput {
  business_id: string;
  imported_by: string;
  file_name: string;
  file_size?: number;
  mime_type?: string;
  import_mode: ImportBatchMode;
  total_rows: number;
  notes?: string;
}

export interface FinalizeImportBatchInput {
  id: string;
  inserted_count: number;
  failed_count: number;
  errors?: ImportBatchError[];
  status: ImportBatchStatus;
}

// ============================================
// Create & finalize
// ============================================

/**
 * Buat record import batch dengan status 'pending' sebelum mulai insert transaksi.
 * Return ID batch yang digunakan sebagai `import_batch_id` saat bulk insert.
 */
export async function createImportBatch(
  input: CreateImportBatchInput
): Promise<ImportBatch> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('import_batches')
    .insert({
      business_id: input.business_id,
      imported_by: input.imported_by,
      file_name: input.file_name,
      file_size: input.file_size ?? null,
      mime_type: input.mime_type ?? null,
      import_mode: input.import_mode,
      total_rows: input.total_rows,
      inserted_count: 0,
      failed_count: 0,
      status: 'pending',
      notes: input.notes ?? null,
    })
    .select()
    .single()
    .overrideTypes<ImportBatch, { merge: false }>();

  if (error) throw new Error(error.message);
  return data;
}

/**
 * Update batch dengan hasil akhir setelah proses insert selesai.
 */
export async function finalizeImportBatch(
  input: FinalizeImportBatchInput
): Promise<ImportBatch> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('import_batches')
    .update({
      inserted_count: input.inserted_count,
      failed_count: input.failed_count,
      errors: input.errors ?? [],
      status: input.status,
    })
    .eq('id', input.id)
    .select()
    .single()
    .overrideTypes<ImportBatch, { merge: false }>();

  if (error) throw new Error(error.message);
  return data;
}

// ============================================
// Queries
// ============================================

// ============================================
// Rollback
// ============================================

