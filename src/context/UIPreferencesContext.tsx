'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { readNavIconStyle, saveNavIconStyle, type NavIconStyle } from '@/lib/navIconStyle';

/**
 * Preferensi tampilan per-perangkat (localStorage, bukan DB).
 * Sejajar dengan pola LanguageContext & ThemeProvider.
 */

const AI_FAB_KEY = 'katalis_show_ai_fab';

/** Default: FAB AI Chat DISEMBUNYIKAN sampai user menyalakannya di /settings. */
const DEFAULT_SHOW_AI_FAB = false;

interface UIPreferencesContextType {
  /** Tampilkan FAB AI Chat (tombol robot mengambang). */
  showAIFab: boolean;
  setShowAIFab: (value: boolean) => void;
  /** Gaya ikon menu; yang mengubah tampilannya atribut di <html>, ini untuk pilihan di /settings. */
  navIconStyle: NavIconStyle;
  setNavIconStyle: (style: NavIconStyle) => void;
  /** false sampai preferensi selesai dibaca dari localStorage (hindari flicker). */
  isHydrated: boolean;
}

const UIPreferencesContext = createContext<UIPreferencesContextType | null>(null);

export function UIPreferencesProvider({ children }: { children: ReactNode }) {
  const [showAIFab, setShowAIFabState] = useState(DEFAULT_SHOW_AI_FAB);
  const [navIconStyle, setNavIconStyleState] = useState<NavIconStyle>('axion');
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(AI_FAB_KEY);
      if (saved !== null) {
        setShowAIFabState(saved === 'true');
      }
    } catch {
      /* ignore */
    }
    setNavIconStyleState(readNavIconStyle());
    setIsHydrated(true);
  }, []);

  const setShowAIFab = useCallback((value: boolean) => {
    setShowAIFabState(value);
    try {
      localStorage.setItem(AI_FAB_KEY, String(value));
    } catch {
      /* ignore */
    }
  }, []);

  const setNavIconStyle = useCallback((style: NavIconStyle) => {
    setNavIconStyleState(style);
    saveNavIconStyle(style);
  }, []);

  return (
    <UIPreferencesContext.Provider
      value={{ showAIFab, setShowAIFab, navIconStyle, setNavIconStyle, isHydrated }}
    >
      {children}
    </UIPreferencesContext.Provider>
  );
}

export function useUIPreferences() {
  const ctx = useContext(UIPreferencesContext);
  if (!ctx) {
    throw new Error('useUIPreferences must be used within a UIPreferencesProvider');
  }
  return ctx;
}
