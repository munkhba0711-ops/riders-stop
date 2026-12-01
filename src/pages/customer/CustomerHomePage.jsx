import { useState, useEffect } from "react";
import { useSystemStore } from "../../store/useSystemStore";
import { useCartStore } from "../../store/useCartStore";
import { translations } from "../../i18n/translations";
import {
  fetchLiveWeather,
  fetchOnThisDayNews,
} from "../../services/liveDataService";

function getTodayInfo() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return {
    key: `${yyyy}-${mm}-${dd}`,
    shortDate: `${now.getMonth() + 1}/${now.getDate()}`,
    formatted: `${yyyy}.${mm}.${dd}`,
  };
}

export default function CustomerHomePage({ isCartOpen, setIsCartOpen }) {
  const {
    language,
    theme,
    settings,
    toggleJukeboxProximity,
    dailyNews,
    products,
    createOrder,
    jukeboxQueue,
    addTrackToJukebox,
  } = useSystemStore();

  const { items, addItem, removeItem, clearCart } = useCartStore();
  const t = translations[language];

  const [chronicleTab, setChronicleTab] = useState("mongolia");
  const [dropNotified, setDropNotified] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ hours: 48, mins: 12, secs: 5 });
  const [trackInput, setTrackInput] = useState("");
  const [showJukeboxInput, setShowJukeboxInput] = useState(false);
  const [pickupTime, setPickupTime] = useState("18:30");
  const [customerPhone, setCustomerPhone] = useState("88112233");

  // Системийн огноог байнга хянана (өнөөдөр 12/1 -> маргааш 12/2 болоход автоматаар шинэчлэгдэнэ)
  const [todayInfo, setTodayInfo] = useState(getTodayInfo);

  const [weather, setWeather] = useState(null);
  const [liveNews, setLiveNews] = useState({
    shortDate: todayInfo.shortDate,
    worldItems: [],
    mongoliaItems: [],
    loading: true,
  });

  // 30 секунд тутамд өдөр солигдсон эсэхийг шалгана
  useEffect(() => {
    const dayWatcher = setInterval(() => {
      const latest = getTodayInfo();
      setTodayInfo((prev) => (prev.key !== latest.key ? latest : prev));
    }, 30000);
    return () => clearInterval(dayWatcher);
  }, []);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.secs > 0) return { ...prev, secs: prev.secs - 1 };
        if (prev.mins > 0) return { ...prev, mins: prev.mins - 1, secs: 59 };
        if (prev.hours > 0)
          return { hours: prev.hours - 1, mins: 59, secs: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Real Weather
  useEffect(() => {
    let active = true;
    fetchLiveWeather(
      settings.truckLocation.lat,
      settings.truckLocation.lng,
    ).then((data) => {
      if (active && data) setWeather(data);
    });
    return () => {
      active = false;
    };
  }, [settings.truckLocation.lat, settings.truckLocation.lng]);

  // Огноо өөрчлөгдөх бүрд (12/1 -> 12/2 гэх мэт) тухайн өдрийн мэдээ + зургийг автоматаар татна
  useEffect(() => {
    let active = true;
    setLiveNews((prev) => ({ ...prev, loading: true }));
    fetchOnThisDayNews().then((res) => {
      if (active) {
        setLiveNews({ ...res, loading: false });
      }
    });
    return () => {
      active = false;
    };
  }, [todayInfo.key]);

  const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
  const formatPrice = (item) =>
    language === "mn"
      ? `${item.priceMnt.toLocaleString()}₮`
      : `$${item.priceUsd.toFixed(2)}`;

  const [menuFilter, setMenuFilter] = useState("all"); // 'all' | 'food' | 'merch'
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [isMenuPaused, setIsMenuPaused] = useState(false);

  const activeProducts = products.filter((p) => p.isAvailableToday);

  // Хоол болон Мерчийг 1:1 харьцаагаар сөөлжүүлэх (Food -> Merch -> Food -> Merch)
  const interleavedProducts = (() => {
    if (menuFilter === "food")
      return activeProducts.filter((p) => p.type === "food");
    if (menuFilter === "merch")
      return activeProducts.filter((p) => p.type === "merch");

    const foods = activeProducts.filter((p) => p.type === "food");
    const merches = activeProducts.filter((p) => p.type === "merch");
    const mixed = [];
    const maxLen = Math.max(foods.length, merches.length);
    for (let i = 0; i < maxLen; i++) {
      if (foods[i]) mixed.push(foods[i]);
      if (merches[i]) mixed.push(merches[i]);
    }
    return mixed;
  })();

  // 4 секунд тутамд сөөлжилсөн картуудыг автоматаар ээлжлэн гүйлгэнэ
  useEffect(() => {
    if (isMenuPaused || interleavedProducts.length <= 1) return;
    const interval = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % interleavedProducts.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isMenuPaused, interleavedProducts.length]);

  // Дэлгэц дээр 3 картыг сөөлжүүлэн харуулах
  const visibleShowcaseItems = (() => {
    const len = interleavedProducts.length;
    if (len === 0) return [];
    const count = Math.min(3, len);
    const result = [];
    for (let i = 0; i < count; i++) {
      result.push(interleavedProducts[(carouselIndex + i) % len]);
    }
    return result;
  })();
  const currentFallbackFact = dailyNews[chronicleTab];

  const displayedNewsList = (() => {
    const list = [];

    if (currentFallbackFact?.isCustom) {
      list.push({
        id: "admin-override",
        year: `${todayInfo.shortDate} • ${t.chronicle.adminCustomTag}`,
        text: currentFallbackFact.content[language],
        image:
          "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=500&q=80",
        fallbackImage:
          "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=500&q=80",
        isAdminCustom: true,
      });
    }

    const sourceList =
      chronicleTab === "mongolia"
        ? liveNews.mongoliaItems
        : liveNews.worldItems;

    sourceList.forEach((item) => {
      list.push({
        id: item.id,
        year: language === "mn" ? item.year : item.yearEn || item.year,
        text: language === "mn" ? item.textMn : item.textEn,
        image: item.image,
        fallbackImage: item.fallbackImage,
        url: item.url,
        isAdminCustom: false,
      });
    });

    if (list.length === 0 && !liveNews.loading) {
      list.push({
        id: "fallback-1",
        year: `${todayInfo.shortDate} • ${currentFallbackFact.year}`,
        text: currentFallbackFact.content[language],
        image:
          "https://images.unsplash.com/photo-1516912481808-3406841bd33c?auto=format&fit=crop&w=500&q=80",
        fallbackImage:
          "https://images.unsplash.com/photo-1516912481808-3406841bd33c?auto=format&fit=crop&w=500&q=80",
        isAdminCustom: false,
      });
    }

    return list.slice(0, 3);
  })();

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (!trackInput.trim()) return;
    addTrackToJukebox(trackInput.trim(), "@Rider");
    setTrackInput("");
    setShowJukeboxInput(false);
  };

  const handleCheckout = (e) => {
    e.preventDefault();
    if (!items.length) return;
    const order = createOrder({
      items,
      customerPhone,
      isPreorder: settings.isPreorderActive,
      pickupTime,
    });
    clearCart();
    setIsCartOpen(false);
    alert(`${t.cart.orderSuccess} ${order.ticketNumber}`);
  };

  const isDark = theme === "dark";
  const { lat, lng } = settings.truckLocation;

  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${lat},${lng}&hl=${language}&z=15&output=embed`;
  const googleMapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;

  return (
    <div
      id="top"
      className="w-full max-w-[1440px] mx-auto px-4 md:px-6 lg:px-margin-desktop py-4 lg:py-6 flex flex-col gap-6"
    >
      {/* MAIN BENTO GRID (Left 7 / Right 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: LIVE GOOGLE MAPS + COMMAND CONSOLE (7 Cols) */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          <div
            style={{ boxShadow: "var(--card-shadow)" }}
            className="relative w-full min-h-[640px] lg:h-[780px] rounded-xl overflow-hidden bg-surface-container-lowest flex flex-col justify-between p-4 lg:p-6"
          >
            {/* REAL INTERACTIVE GOOGLE MAPS EMBED */}
            <div className="absolute inset-0 z-0 overflow-hidden">
              <iframe
                title="Riders Stop Live Google Map"
                src={googleMapsEmbedUrl}
                className={`w-full h-full border-0 transition-all duration-300 ${
                  isDark ? "invert-[90%] hue-rotate-180 contrast-95" : ""
                }`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
            </div>

            {/* TOP FLOATING HUD PILLS */}
            <div className="relative z-10 w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 pointer-events-none">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-container/95 backdrop-blur-md shadow-md">
                <span className="w-2 h-2 rounded-full bg-primary-container shadow-[0_0_8px_rgba(255,87,8,0.9)] animate-pulse" />
                <div className="flex flex-col">
                  <span className="font-label-telemetry text-[11px] uppercase tracking-wider text-on-surface font-semibold">
                    {t.telemetry.radarLock}
                  </span>
                  <span className="font-label-telemetry text-[10px] text-on-surface-variant">
                    GPS: {lat}° N, {lng}° E
                  </span>
                </div>
              </div>

              {/* LIVE WEATHER BADGE */}
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-container/95 backdrop-blur-md shadow-md">
                <span className="material-symbols-outlined text-[16px] text-secondary">
                  partly_cloudy_day
                </span>
                <span className="font-label-telemetry text-[11px] text-secondary font-bold">
                  {weather
                    ? `${t.telemetry.weatherLabel}: ${weather.condition[language]} // ${weather.temp}°C`
                    : `${t.telemetry.weatherLabel}: ${t.telemetry.weatherLoading}`}
                </span>
              </div>
            </div>

            {/* BOTTOM GLASSMORPHIC COMMAND CONSOLE */}
            <div className="relative z-10 w-full p-4 lg:p-5 rounded-xl bg-surface-container-low/95 backdrop-blur-xl shadow-2xl flex flex-col gap-4 mt-auto">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-label-telemetry text-[11px] text-primary uppercase font-bold">
                      {t.console.coordsTag}
                    </span>
                    <span className="text-on-surface-variant">•</span>
                    <span className="font-label-telemetry text-[11px] text-on-surface-variant">
                      {t.console.rapidPickup}
                    </span>
                  </div>
                  <h2 className="font-headline-sm text-[18px] text-on-surface font-semibold tracking-tight">
                    {settings.truckLocation.addressName[language]}
                  </h2>
                </div>

                <span className="px-2.5 py-1 rounded bg-surface-container-high flex items-center gap-1.5 self-start md:self-auto">
                  <span className="w-2 h-2 rounded-full bg-tertiary" />
                  <span className="font-label-telemetry text-[11px] text-tertiary uppercase">
                    {settings.isPreorderActive
                      ? t.console.normalLoad
                      : t.console.highLoad}
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="flex flex-col p-3 rounded-lg bg-surface-container">
                  <span className="font-label-telemetry text-[10px] text-on-surface-variant uppercase">
                    {t.console.proximityRange}
                  </span>
                  <span className="font-mono-metric-md text-[17px] text-on-surface font-semibold mt-0.5">
                    {settings.truckLocation.distanceKm} km
                  </span>
                  <span className="font-body-sm text-[11px] text-secondary">
                    {t.console.bikeRide}
                  </span>
                </div>

                <div className="flex flex-col p-3 rounded-lg bg-surface-container">
                  <span className="font-label-telemetry text-[10px] text-on-surface-variant uppercase">
                    {t.console.openUntil}
                  </span>
                  <span className="font-mono-metric-md text-[17px] text-on-surface font-semibold mt-0.5">
                    {settings.truckLocation.hours}
                  </span>
                  <span className="font-body-sm text-[11px] text-on-surface-variant">
                    {t.console.nightDispatch}
                  </span>
                </div>

                <div className="col-span-2 sm:col-span-1 flex flex-col p-3 rounded-lg bg-surface-container">
                  <span className="font-label-telemetry text-[10px] text-on-surface-variant uppercase">
                    {t.console.queueCapacity}
                  </span>
                  <span className="font-mono-metric-md text-[17px] text-on-surface font-semibold mt-0.5">
                    {t.console.activeOrders}
                  </span>
                  <span className="font-body-sm text-[11px] text-tertiary">
                    {settings.isPreorderActive ? t.preorderOpen : t.directOnly}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
                <a
                  href="#menu-section"
                  style={{ backgroundColor: "#ff5708", color: "#ffffff" }}
                  className="w-full sm:flex-1 h-12 rounded-lg px-6 font-headline-sm text-[14px] font-bold tracking-wider uppercase transition-all flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(255,87,8,0.4)] hover:opacity-95 active:scale-[0.98]"
                >
                  <span>{t.console.orderNow}</span>
                  <span className="material-symbols-outlined text-[20px]">
                    arrow_forward
                  </span>
                </a>
                <a
                  href={googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto h-12 rounded-lg px-5 bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-ui text-[13px] font-semibold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px] text-secondary">
                    navigation
                  </span>
                  <span>{t.console.directions}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: 3 STACKED BENTO CARDS (5 Cols) */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          {/* CARD A: On This Day (Auto-updates daily with images) */}
          <article
            style={{ boxShadow: "var(--card-shadow)" }}
            className="w-full rounded-xl bg-surface-container p-5 lg:p-6 flex flex-col gap-3.5 relative overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  calendar_today
                </span>
                <span className="font-headline-sm text-[18px] font-semibold text-on-surface">
                  {t.chronicle.title} ({todayInfo.shortDate})
                </span>
              </div>

              <div className="flex items-center p-0.5 rounded-lg bg-surface-container-lowest">
                <button
                  type="button"
                  onClick={() => setChronicleTab("mongolia")}
                  style={
                    chronicleTab === "mongolia"
                      ? { backgroundColor: "#ff5708", color: "#ffffff" }
                      : undefined
                  }
                  className={`px-2.5 py-1 rounded font-label-telemetry text-[11px] font-semibold transition-all ${
                    chronicleTab === "mongolia"
                      ? ""
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {t.chronicle.tabMongolia}
                </button>
                <button
                  type="button"
                  onClick={() => setChronicleTab("world")}
                  style={
                    chronicleTab === "world"
                      ? { backgroundColor: "#ff5708", color: "#ffffff" }
                      : undefined
                  }
                  className={`px-2.5 py-1 rounded font-label-telemetry text-[11px] font-semibold transition-all ${
                    chronicleTab === "world"
                      ? ""
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {t.chronicle.tabWorld}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-surface-container-highest text-secondary font-label-telemetry text-[10px] font-bold">
                {t.chronicle.liveFeedTag}
              </span>
              <span className="font-label-telemetry text-[11px] text-on-surface-variant font-semibold">
                {todayInfo.formatted}
              </span>
            </div>

            {liveNews.loading ? (
              <p className="text-xs text-on-surface-variant py-6 text-center">
                {t.chronicle.loadingNews}
              </p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {displayedNewsList.map((news) => (
                  <div
                    key={news.id}
                    className="p-2.5 rounded-xl bg-surface-container-low flex items-start gap-3 transition-colors hover:bg-surface-container-high/70"
                  >
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-surface-container-lowest shrink-0">
                      <img
                        src={news.image}
                        alt={news.year}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = news.fallbackImage;
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex flex-col flex-1 min-w-0 gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label-telemetry text-[10px] text-primary font-bold">
                          {news.year}
                        </span>
                        {news.url && (
                          <a
                            href={news.url}
                            target="_blank"
                            rel="noreferrer"
                            className="font-label-telemetry text-[10px] text-on-surface-variant hover:text-primary flex items-center gap-0.5 shrink-0"
                          >
                            <span>{t.chronicle.readMore}</span>
                            <span className="material-symbols-outlined text-[12px]">
                              open_in_new
                            </span>
                          </a>
                        )}
                      </div>
                      <p className="font-body-sm text-[12px] text-on-surface leading-snug line-clamp-3">
                        {news.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>

          {/* CARD B: Limited Drop */}
          <article
            id="drop-section"
            style={{ boxShadow: "var(--card-shadow)" }}
            className="w-full rounded-xl bg-surface-container p-5 lg:p-6 flex flex-col gap-4 relative overflow-hidden group"
          >
            <div className="relative w-full h-44 rounded-lg overflow-hidden bg-surface-container-lowest">
              <img
                src="https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80"
                alt={t.drop.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span
                  style={{ backgroundColor: "#ff5708", color: "#ffffff" }}
                  className="px-2 py-0.5 rounded font-label-telemetry text-[11px] font-bold"
                >
                  {t.drop.oneOfOne}
                </span>
                <span className="px-2 py-0.5 rounded bg-black/80 text-amber-400 font-label-telemetry text-[11px] uppercase font-semibold">
                  {t.drop.vaultLock}
                </span>
              </div>
              <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded bg-black/85">
                <span className="font-label-telemetry text-[11px] text-white font-bold">
                  {language === "mn" ? "1,450,000₮" : "$425 USD"}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-label-telemetry text-[11px] text-on-surface-variant uppercase tracking-wider">
                  {t.drop.upcomingTag}
                </span>
                <span className="font-label-telemetry text-[11px] text-secondary uppercase font-semibold">
                  {t.drop.craftTag}
                </span>
              </div>
              <h3 className="font-headline-sm text-[18px] text-on-surface font-bold tracking-tight">
                {t.drop.title}
              </h3>
              <p className="font-body-sm text-[12px] text-on-surface-variant">
                {t.drop.subtitle}
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-surface-container-low flex items-center justify-between gap-4">
              <div className="flex flex-col">
                <span className="font-label-telemetry text-[10px] text-on-surface-variant uppercase tracking-widest">
                  {t.drop.dropsIn}
                </span>
                <div className="flex items-baseline gap-1 font-mono-metric-lg text-[26px] text-primary font-bold tracking-tight">
                  <span>{pad(timeLeft.hours)}</span>
                  <span className="text-on-surface-variant text-[18px]">:</span>
                  <span>{pad(timeLeft.mins)}</span>
                  <span className="text-on-surface-variant text-[18px]">:</span>
                  <span>{pad(timeLeft.secs)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDropNotified(!dropNotified)}
                className={`px-4 py-2 rounded-lg font-label-ui text-[13px] font-semibold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  dropNotified
                    ? "bg-secondary/20 text-secondary"
                    : "bg-surface-container-highest hover:bg-primary-container hover:text-white text-on-surface"
                }`}
              >
                <span>{dropNotified ? t.drop.notified : t.drop.notifyMe}</span>
                <span className="material-symbols-outlined text-[16px]">
                  {dropNotified ? "check" : "call_made"}
                </span>
              </button>
            </div>
          </article>

          {/* CARD C: Riders Jukebox */}
          <article
            id="jukebox-section"
            style={{ boxShadow: "var(--card-shadow)" }}
            className="w-full rounded-xl bg-surface-container p-5 lg:p-6 flex flex-col gap-4 relative overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary shadow-[0_0_8px_rgba(78,222,163,0.8)]" />
                <span className="font-label-telemetry text-[11px] text-secondary uppercase font-bold tracking-wider">
                  {t.jukebox.nowPlayingHeader}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleJukeboxProximity}
                className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant hover:text-on-surface font-label-telemetry text-[10px]"
              >
                <span className="material-symbols-outlined text-[13px]">
                  volume_up
                </span>
                <span>{t.jukebox.soundSpec}</span>
              </button>
            </div>

            <div className="p-3.5 rounded-lg bg-surface-container-low flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-lg overflow-hidden bg-primary-container/15 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-primary-container text-[28px]">
                  graphic_eq
                </span>
              </div>

              <div className="flex flex-col min-w-0 flex-1">
                <span className="font-headline-sm text-[15px] text-on-surface font-semibold truncate">
                  {jukeboxQueue[0]?.title}
                </span>
                <span className="font-body-sm text-[12px] text-on-surface-variant truncate">
                  {jukeboxQueue[0]?.artist}
                </span>
                <span className="font-label-telemetry text-[10px] text-tertiary mt-0.5 truncate">
                  {t.jukebox.requestedBy} {jukeboxQueue[0]?.requestedBy} (
                  {t.jukebox.orderLabel} {jukeboxQueue[0]?.ticket})
                </span>
              </div>

              <div className="flex items-end gap-1 h-8 shrink-0 px-2">
                <span className="w-1 bg-primary-container rounded-full animate-pulse h-6" />
                <span
                  className="w-1 bg-primary-container rounded-full animate-pulse h-8"
                  style={{ animationDelay: "150ms" }}
                />
                <span
                  className="w-1 bg-primary-container rounded-full animate-pulse h-4"
                  style={{ animationDelay: "300ms" }}
                />
                <span
                  className="w-1 bg-primary-container rounded-full animate-pulse h-7"
                  style={{ animationDelay: "100ms" }}
                />
                <span
                  className="w-1 bg-primary-container rounded-full animate-pulse h-3"
                  style={{ animationDelay: "250ms" }}
                />
              </div>
            </div>

            {settings.isWithinJukeboxRange ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary text-[18px]">
                      near_me
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label-telemetry text-[11px] text-secondary font-bold uppercase">
                        {t.jukebox.unlocked}
                      </span>
                      <span className="font-body-sm text-[11px] text-on-surface-variant">
                        {t.jukebox.unlockedDesc}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowJukeboxInput(!showJukeboxInput)}
                    className="h-9 px-3.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-ui text-[13px] font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      add
                    </span>
                    <span>{t.jukebox.addTrack}</span>
                  </button>
                </div>

                {showJukeboxInput && (
                  <form
                    onSubmit={handleTrackSubmit}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      value={trackInput}
                      onChange={(e) => setTrackInput(e.target.value)}
                      placeholder={t.jukebox.trackPlaceholder}
                      className="flex-1 bg-surface-container-lowest rounded-lg px-3 py-2 text-xs text-on-surface outline-none"
                    />
                    <button
                      type="submit"
                      style={{ backgroundColor: "#ff5708", color: "#ffffff" }}
                      className="font-label-telemetry text-[11px] font-bold px-3 rounded-lg"
                    >
                      {t.jukebox.submitTrack}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="p-2.5 rounded-lg bg-surface-container-high flex items-center justify-between text-error">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[15px]">
                    lock
                  </span>
                  <span className="font-label-telemetry text-[10px] uppercase">
                    {t.jukebox.lockedDesc}
                  </span>
                </div>
                <span className="font-mono-metric-md text-[11px] font-bold">
                  {t.jukebox.locked}
                </span>
              </div>
            )}
          </article>
        </section>
      </div>

      {/* TODAY'S MENU & MERCH (ALTERNATING SHOWCASE) */}
      <section
        id="menu-section"
        onMouseEnter={() => setIsMenuPaused(true)}
        onMouseLeave={() => setIsMenuPaused(false)}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h3 className="font-headline-sm text-[18px] font-semibold text-on-surface uppercase tracking-wide">
              {t.menu.todayMenuTitle}
            </h3>
            <span className="hidden sm:inline font-label-telemetry text-[11px] text-secondary">
              {t.menu.hotTill}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Filter Pills: Сөөлжилсөн | Хоол | Мерч */}
            <div className="flex items-center p-0.5 rounded-lg bg-surface-container-lowest">
              {[
                { key: "all", label: t.menu.tabAll },
                { key: "food", label: t.menu.tabFood },
                { key: "merch", label: t.menu.tabMerch },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setMenuFilter(tab.key);
                    setCarouselIndex(0);
                  }}
                  style={
                    menuFilter === tab.key
                      ? { backgroundColor: "#ff5708", color: "#ffffff" }
                      : undefined
                  }
                  className={`px-2.5 py-1 rounded-md font-label-telemetry text-[11px] font-semibold transition-all ${
                    menuFilter === tab.key
                      ? ""
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Manual Prev / Next Arrows */}
            {interleavedProducts.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIndex(
                      (prev) =>
                        (prev - 1 + interleavedProducts.length) %
                        interleavedProducts.length,
                    )
                  }
                  className="w-8 h-8 rounded-lg bg-surface-container hover:bg-surface-container-highest text-on-surface flex items-center justify-center transition-colors"
                  aria-label="Previous"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    chevron_left
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIndex(
                      (prev) => (prev + 1) % interleavedProducts.length,
                    )
                  }
                  className="w-8 h-8 rounded-lg bg-surface-container hover:bg-surface-container-highest text-on-surface flex items-center justify-center transition-colors"
                  aria-label="Next"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    chevron_right
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 3 Alternating Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleShowcaseItems.map((item) => (
            <div
              key={item.id}
              style={{ boxShadow: "var(--card-shadow)" }}
              className="p-4 rounded-xl bg-surface-container flex items-center justify-between gap-3 transition-all duration-300"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-16 h-16 rounded-lg bg-surface-container-lowest shrink-0 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name[language]}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span
                      className={`font-label-telemetry text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                        item.type === "food"
                          ? "bg-primary-container/15 text-primary"
                          : "bg-secondary/15 text-secondary"
                      }`}
                    >
                      {item.type === "food" ? t.menu.foodTag : t.menu.merchTag}
                    </span>
                    {item.isTodaySpecial && (
                      <span className="font-label-telemetry text-[9px] text-tertiary uppercase font-bold">
                        • {t.menu.chefSpecialty}
                      </span>
                    )}
                  </div>
                  <span className="font-headline-sm text-[15px] text-on-surface font-semibold truncate">
                    {item.name[language]}
                  </span>
                  <span className="font-body-sm text-[12px] text-on-surface-variant line-clamp-1">
                    {item.description[language]}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end shrink-0">
                <span className="font-mono-metric-md text-[15px] text-on-surface font-bold">
                  {formatPrice(item)}
                </span>
                <button
                  type="button"
                  onClick={() => addItem(item)}
                  className="mt-1.5 px-3 py-1.5 rounded-lg bg-surface-container-highest hover:bg-primary-container hover:text-white text-on-surface font-label-telemetry text-[11px] transition-all active:scale-95 flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    add
                  </span>
                  <span>{t.menu.add}</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Indicator Dots */}
        {interleavedProducts.length > 1 && (
          <div className="flex items-center justify-center gap-1.5 pt-1">
            {interleavedProducts.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCarouselIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === carouselIndex
                    ? "w-6 bg-primary-container"
                    : "w-1.5 bg-surface-container-highest hover:bg-on-surface-variant"
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* CLEAN PICK-UP FLOW STRIP */}
      <section
        style={{ boxShadow: "var(--card-shadow)" }}
        className="w-full rounded-xl bg-surface-container px-5 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-primary-container/15 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-primary text-[22px]">
              shopping_bag
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-label-telemetry text-[11px] text-primary font-bold uppercase tracking-wider">
              {t.pickupBanner.badge}
            </span>
            <p className="font-headline-sm text-[15px] text-on-surface font-semibold">
              {t.pickupBanner.title}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-label-telemetry text-[11px]">
          <span className="px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface">
            {t.pickupBanner.step1}
          </span>
          <span className="text-on-surface-variant">→</span>
          <span className="px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface">
            {t.pickupBanner.step2}
          </span>
          <span className="text-on-surface-variant">→</span>
          <span className="px-3 py-1.5 rounded-lg bg-secondary/15 text-secondary font-bold">
            {t.pickupBanner.step3}
          </span>
        </div>
      </section>

      {/* HYBRID CART MODAL */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-surface-container w-full max-w-md rounded-t-2xl sm:rounded-2xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/40">
              <h3 className="font-headline-sm text-[18px] font-bold text-on-surface">
                {t.cart.title}
              </h3>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 rounded-lg bg-surface-container-high text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]">
                  close
                </span>
              </button>
            </div>

            {items.length === 0 ? (
              <p className="text-sm text-on-surface-variant py-6 text-center">
                {t.cart.empty}
              </p>
            ) : (
              <form onSubmit={handleCheckout} className="space-y-4">
                <div className="max-h-56 overflow-y-auto space-y-2">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between bg-surface-container-low p-3 rounded-xl"
                    >
                      <div>
                        <p className="text-sm font-semibold text-on-surface">
                          {item.name[language]} × {item.qty}
                        </p>
                        <p className="text-xs text-primary font-mono">
                          {language === "mn"
                            ? `${(item.priceMnt * item.qty).toLocaleString()}₮`
                            : `$${(item.priceUsd * item.qty).toFixed(2)}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="text-error text-xs px-2.5 py-1 rounded bg-error-container"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                {settings.isPreorderActive ? (
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">
                      {t.cart.pickupLabel}
                    </label>
                    <input
                      type="time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full bg-surface-container-low rounded-xl px-3 py-2 text-sm text-on-surface"
                    />
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-tertiary-container/20 text-xs text-tertiary">
                    {t.cart.directNotice}
                  </div>
                )}

                <div>
                  <label className="block text-xs text-on-surface-variant mb-1">
                    {t.cart.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-surface-container-low rounded-xl px-3 py-2 text-sm text-on-surface"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-outline-variant/40">
                  <span className="text-sm text-on-surface-variant">
                    {t.cart.total}:
                  </span>
                  <span className="font-mono-metric-lg text-[20px] text-primary font-bold">
                    {language === "mn"
                      ? `${items.reduce((s, i) => s + i.priceMnt * i.qty, 0).toLocaleString()}₮`
                      : `$${items.reduce((s, i) => s + i.priceUsd * i.qty, 0).toFixed(2)}`}
                  </span>
                </div>

                <button
                  type="submit"
                  style={{ backgroundColor: "#ff5708", color: "#ffffff" }}
                  className="w-full h-12 rounded-xl font-headline-sm font-bold uppercase tracking-wider shadow-lg"
                >
                  {t.cart.checkoutBtn}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
