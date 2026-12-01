import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSystemStore } from "../store/useSystemStore";
import { useCartStore } from "../store/useCartStore";
import { translations } from "../i18n/translations";

export default function CustomerLayout({ children, onOpenCart }) {
  const { language, toggleLanguage, theme, toggleTheme, settings } =
    useSystemStore();
  const cartItems = useCartStore((s) => s.items);
  const t = translations[language];
  const totalQty = cartItems.reduce((sum, i) => sum + i.qty, 0);
  const location = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const isHome = location.pathname === "/";
  const isMenu = location.pathname === "/menu";

  return (
    <div className="bg-surface text-on-surface antialiased flex flex-col min-h-screen selection:bg-primary-container selection:text-white">
      {/* UNIFIED STICKY HEADER */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full pt-safe bg-surface-container-lowest/90 backdrop-blur-xl shadow-md">
        <div className="h-16 w-full max-w-[1440px] mx-auto px-4 lg:px-margin-desktop flex items-center justify-between gap-2">
          {/* Left: Brand & Location */}
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2 group text-left">
              <span className="font-headline-sm text-[18px] font-bold uppercase tracking-wider text-on-surface group-hover:text-primary transition-colors">
                RIDERS STOP
              </span>
              <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
            </Link>

            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high text-on-surface-variant">
              <span className="font-label-telemetry text-[11px] uppercase">
                {t.cityTruckBadge}
              </span>
              <span className="material-symbols-outlined text-[15px]">
                expand_more
              </span>
            </div>
          </div>

          {/* Center: Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6">
            <Link
              to="/"
              className={`font-label-ui text-[13px] transition-colors px-3 py-1.5 rounded ${
                isHome
                  ? "text-on-surface bg-surface-container-high font-semibold"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {t.nav.liveMap}
            </Link>
            <Link
              to="/menu"
              className={`font-label-ui text-[13px] transition-colors px-3 py-1.5 rounded ${
                isMenu
                  ? "text-on-surface bg-surface-container-high font-semibold"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {t.nav.menuMerch}
            </Link>
            <Link
              to="/menu"
              className="font-label-ui text-[13px] text-on-surface-variant hover:text-on-surface transition-colors"
            >
              {t.nav.limitedDrop}
            </Link>
            <Link
              to="/#jukebox-section"
              className="font-label-ui text-[13px] text-on-surface-variant hover:text-on-surface transition-colors"
            >
              {t.nav.jukebox}
            </Link>
          </nav>

          {/* Right: Live Badge, Theme Toggle, Language, Cart, Staff */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-high">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary shadow-[0_0_8px_rgba(78,222,163,0.8)]" />
              <span className="font-label-telemetry text-[11px] text-secondary uppercase">
                {settings.isPreorderActive ? t.liveOpen : t.directOnly}
              </span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              title={theme === "dark" ? t.themeLight : t.themeDark}
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-tertiary">
                {theme === "dark" ? "light_mode" : "dark_mode"}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface transition-colors"
            >
              <span className="font-label-telemetry text-[11px] font-bold">
                {language === "mn" ? "MN | EN • ₮" : "EN | MN • $"}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest transition-colors"
            >
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                shopping_bag
              </span>
              <span className="flex items-center justify-center h-4 min-w-[18px] px-1 rounded-full bg-primary-container text-white font-label-telemetry text-[10px] font-bold">
                {totalQty}
              </span>
            </button>

            <Link
              to="/login"
              className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center hover:opacity-90 transition-opacity"
              title={t.staffLogin}
            >
              <span className="material-symbols-outlined text-[18px]">
                person
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="flex-1 w-full pt-16 pb-28 lg:pb-10 bg-surface">
        {children}
      </main>

      {/* DESKTOP FOOTER */}
      <footer className="hidden lg:block w-full bg-surface-container-lowest py-8">
        <div className="max-w-[1440px] mx-auto px-margin-desktop flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-headline-sm text-[18px] font-bold uppercase text-on-surface">
              RIDERS STOP
            </span>
            <span className="font-label-telemetry text-[11px] text-on-surface-variant">
              {t.footer.tagline}
            </span>
          </div>
          <div className="flex items-center gap-6">
            <span className="font-body-sm text-[12px] text-on-surface-variant">
              {t.footer.rights}
            </span>
          </div>
        </div>
      </footer>

      {/* MOBILE FLOATING BOTTOM NAV */}
      <nav className="lg:hidden fixed bottom-0 w-full z-50 pb-safe pointer-events-none">
        <div className="px-margin pb-3 pt-1">
          <div className="pointer-events-auto h-16 rounded-xl bg-surface-container-low/95 backdrop-blur-xl shadow-2xl flex items-center justify-around px-2">
            <Link
              to="/"
              className={`flex flex-col items-center justify-center min-w-[52px] min-h-[44px] px-2 py-1 transition-colors ${
                isHome
                  ? "text-primary-container relative after:content-[''] after:absolute after:bottom-1 after:h-1 after:w-1 after:rounded-full after:bg-primary-container"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">
                radar
              </span>
              <span className="font-label-telemetry text-[10px] uppercase mt-0.5">
                {t.nav.home}
              </span>
            </Link>

            <Link
              to="/menu"
              className={`flex flex-col items-center justify-center min-w-[52px] min-h-[44px] px-2 py-1 transition-colors ${
                isMenu
                  ? "text-primary-container relative after:content-[''] after:absolute after:bottom-1 after:h-1 after:w-1 after:rounded-full after:bg-primary-container"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">
                restaurant_menu
              </span>
              <span className="font-label-telemetry text-[10px] uppercase mt-0.5">
                {t.nav.menu}
              </span>
            </Link>

            <Link
              to="/#jukebox-section"
              className="flex flex-col items-center justify-center min-w-[52px] min-h-[44px] px-2 py-1 text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[22px]">
                radio
              </span>
              <span className="font-label-telemetry text-[10px] uppercase mt-0.5">
                {t.nav.jukebox}
              </span>
            </Link>

            <button
              type="button"
              onClick={onOpenCart}
              className="relative flex flex-col items-center justify-center min-w-[52px] min-h-[44px] px-2 py-1 text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[22px]">
                shopping_bag
              </span>
              {totalQty > 0 && (
                <span className="absolute top-1 right-2 min-w-[16px] h-4 px-1 rounded-full bg-primary-container text-white font-label-telemetry text-[9px] font-bold flex items-center justify-center">
                  {totalQty}
                </span>
              )}
              <span className="font-label-telemetry text-[10px] uppercase mt-0.5">
                {t.nav.cart}
              </span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  );
}
