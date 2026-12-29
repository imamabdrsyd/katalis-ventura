/**
 * Gaya ikon pilihan user untuk menu, judul halaman, dan kartu. Tersimpan per
 * perangkat seperti tema dan bahasa.
 *
 * Pilihannya dipasang sebagai atribut `data-nav-icons` di <html> dan dibaca CSS,
 * bukan lewat state React. Skrip di app/layout.tsx memasangnya sebelum halaman
 * digambar, jadi pemakai gaya Klasik tidak melihat ikon AXION berkedip dulu tiap
 * kali memuat halaman.
 */
export type NavIconStyle = 'axion' | 'classic';

/** Urutan tampil di Pengaturan; yang pertama adalah bawaan. */
export const NAV_ICON_STYLES: NavIconStyle[] = ['axion', 'classic'];

const STORAGE_KEY = 'katalis_nav_icons';

/** Dijalankan inline di <head>. Selain 'classic' berarti bawaan, jadi tak perlu dipasang. */
export const NAV_ICON_STYLE_SCRIPT = `try{if(localStorage.getItem('${STORAGE_KEY}')==='classic')document.documentElement.dataset.navIcons='classic'}catch(e){}`;

export function readNavIconStyle(): NavIconStyle {
  return document.documentElement.dataset.navIcons === 'classic' ? 'classic' : 'axion';
}

export function saveNavIconStyle(style: NavIconStyle) {
  document.documentElement.dataset.navIcons = style;
  try {
    localStorage.setItem(STORAGE_KEY, style);
  } catch {
    /* penyimpanan diblokir: pilihannya berlaku sampai halaman dimuat ulang */
  }
}
