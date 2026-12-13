'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[GlobalError]', error);
  }, [error]);

  return (
    <html>
      <body>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-6">
          <div className="max-w-md w-full text-center space-y-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Terjadi Kesalahan</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Ada yang tidak beres. Coba muat ulang halaman.
              </p>
              {error.digest && (
                <p className="text-xs text-gray-400 dark:text-gray-600 font-mono">
                  ID: {error.digest}
                </p>
              )}
            </div>
            <div className="flex gap-3 justify-center">
              <button
                onClick={reset}
                className="btn-primary inline-flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Coba Lagi
              </button>
              {/* Navigasi penuh (bukan <Link>) sengaja: memulihkan state klien yang rusak. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/dashboard"
                className="btn-secondary inline-flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                Dashboard
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
