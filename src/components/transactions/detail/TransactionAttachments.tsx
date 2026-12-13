'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Download, FileText, Images, Maximize2, ZoomIn } from 'lucide-react';
import type { TransactionAttachment } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { formatFileSize, isImageType } from '@/lib/storage/attachments';
import { useDeliverableAttachmentUrl, triggerAttachmentDownload } from '@/lib/storage/signedUrl';
import {
  AttachmentLoading,
  PdfViewerFrame,
  isPdfAttachment,
} from '@/components/transactions/SignedAttachmentViewers';

/** Section "Dokumen sumber" di modal detail. Klik pratinjau → lightbox milik modal. */
export function TransactionAttachments({
  attachments,
  onOpenPreview,
}: {
  attachments: TransactionAttachment[];
  onOpenPreview: (index: number) => void;
}) {
  const { t } = useLanguage();
  if (attachments.length === 0) return null;

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {t.transactionDetail.attachment}
        </h4>
        {/* Jalan pintas ke galeri seluruh lampiran bisnis — ditaruh di sini
            karena justru saat melihat satu bukti orang teringat mencari yang lain. */}
        <Link
          href="/transactions/attachments"
          className="flex-shrink-0 inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-indigo-500 dark:text-gray-400 dark:hover:text-indigo-400 transition-colors"
        >
          <Images className="w-3.5 h-3.5" />
          {t.attachmentGallery.navLabel}
        </Link>
      </div>
      <div className="space-y-2">
        {attachments.map((att, index) => (
          <AttachmentPreviewItem
            key={att.path}
            attachment={att}
            onOpenPreview={() => onOpenPreview(index)}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Render satu baris attachment di daftar detail transaksi. Pakai signed URL
 * untuk file legacy bucket Supabase Storage (private setelah CRIT-04 fix).
 */
function AttachmentPreviewItem({
  attachment,
  onOpenPreview,
}: {
  attachment: TransactionAttachment;
  onOpenPreview: () => void;
}) {
  const { t } = useLanguage();
  const url = useDeliverableAttachmentUrl(attachment);
  const ready = !!url;
  const isImg = isImageType(attachment.mime_type);
  const isPdf = isPdfAttachment(attachment);
  const [downloading, setDownloading] = useState(false);
  const [contentLoaded, setContentLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  // Saat URL berubah: reset status muat, TAPI tangani gambar yang sudah ter-cache
  // (browser cache → onLoad tidak fire) dengan mengecek `complete`.
  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setContentLoaded(true);
    } else {
      setContentLoaded(false);
    }
  }, [url]);

  const handleDownload = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    if (!ready || downloading) return;
    setDownloading(true);
    try {
      await triggerAttachmentDownload(attachment);
    } catch {
      // gagal unduh — diabaikan diam-diam; user bisa coba lagi
    } finally {
      setDownloading(false);
    }
  };

  if (isImg) {
    return (
      <button
        type="button"
        onClick={() => ready && onOpenPreview()}
        disabled={!ready}
        className="block w-full text-left group disabled:opacity-60 disabled:cursor-not-allowed"
        aria-label={t.transactionDetail.viewOf.replace('{filename}', attachment.filename)}
      >
        <div className="relative min-h-[8rem] overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          {ready && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              ref={imgRef}
              src={url}
              alt={attachment.filename}
              onLoad={() => setContentLoaded(true)}
              onError={() => setContentLoaded(true)}
              className={`w-full max-h-64 object-contain transition-opacity duration-300 ${contentLoaded ? 'opacity-100 group-hover:opacity-90' : 'opacity-0'}`}
            />
          )}
          {(!ready || !contentLoaded) && (
            <div className="absolute inset-0 animate-pulse bg-gray-100 dark:bg-gray-800">
              <AttachmentLoading label={t.transactionDetail.loadingImage} />
            </div>
          )}
          {ready && contentLoaded && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
              <ZoomIn className="w-6 h-6 text-white drop-shadow-lg" />
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 dark:text-gray-400">
          <span className="truncate">{attachment.filename}</span>
          <span>{formatFileSize(attachment.size)}</span>
        </div>
      </button>
    );
  }

  if (isPdf) {
    return (
      <div className={`overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 ${ready ? '' : 'opacity-60'}`}>
        <div className="relative h-80 sm:h-96 bg-gray-100 dark:bg-gray-900">
          {ready && (
            <PdfViewerFrame
              url={url}
              title={t.transactionDetail.previewOf.replace('{filename}', attachment.filename)}
              onLoad={() => setContentLoaded(true)}
              className={`h-full w-full transition-opacity duration-300 ${contentLoaded ? 'opacity-100' : 'opacity-0'}`}
            />
          )}
          {(!ready || !contentLoaded) && (
            <div className="absolute inset-0">
              <AttachmentLoading label={t.transactionDetail.loadingPdf} />
            </div>
          )}
          <button
            type="button"
            onClick={() => ready && onOpenPreview()}
            disabled={!ready}
            className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 text-gray-600 shadow-sm ring-1 ring-gray-200 hover:bg-white hover:text-indigo-600 disabled:cursor-not-allowed dark:bg-gray-800/90 dark:text-gray-300 dark:ring-gray-700 dark:hover:bg-gray-700 dark:hover:text-indigo-300 transition-colors"
            title={t.transactionDetail.enlargePreview}
            aria-label={t.transactionDetail.enlargePreviewOf.replace('{filename}', attachment.filename)}
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center gap-3 border-t border-gray-200 p-3 dark:border-gray-700">
          <FileText className="h-5 w-5 flex-shrink-0 text-gray-400 dark:text-gray-500" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
              {attachment.filename}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {formatFileSize(attachment.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => ready && onOpenPreview()}
            disabled={!ready}
            className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-indigo-500 disabled:cursor-not-allowed dark:hover:bg-gray-700 dark:hover:text-indigo-400 transition-colors"
            title={t.transactionDetail.enlargePreview}
            aria-label={t.transactionDetail.enlargePreviewOf.replace('{filename}', attachment.filename)}
          >
            <Maximize2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!ready || downloading}
            className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-gray-700 dark:hover:text-indigo-400 transition-colors"
            title={t.transactionDetail.downloadFile}
            aria-label={t.transactionDetail.downloadOf.replace('{filename}', attachment.filename)}
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={!ready || downloading}
      aria-label={t.transactionDetail.downloadOf.replace('{filename}', attachment.filename)}
      className={`flex w-full items-center gap-3 p-3 text-left bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 rounded-lg transition-colors group ${ready && !downloading ? 'hover:bg-gray-100 dark:hover:bg-gray-800' : 'cursor-not-allowed opacity-60'}`}
    >
      <FileText className="w-5 h-5 text-gray-400 dark:text-gray-500 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {attachment.filename}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {formatFileSize(attachment.size)}
        </p>
      </div>
      <Download className="w-4 h-4 text-gray-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors flex-shrink-0" />
    </button>
  );
}
