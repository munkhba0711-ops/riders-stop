import { useState, useEffect } from "react";
import { useSystemStore } from "../../store/useSystemStore";
import { useCartStore } from "../../store/useCartStore";
import { translations } from "../../i18n/translations";

export default function MenuMerchPage() {
  const { language, theme, products, auction, placeAuctionBid } =
    useSystemStore();
  const { addItem } = useCartStore();
  const t = translations[language];
  const mp = t.menuPage;
  const isDark = theme === "dark";

  const [activeMode, setActiveMode] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Auction Countdown
  const [timeLeft, setTimeLeft] = useState({ hours: 47, mins: 59, secs: 12 });

  // Хэрэв хэн ч үнэ өгөөгүй бол Эхлэх үнээс эхэлнэ; санал орсон бол Дээд үнэ + Алхам
  const hasAnyBids = auction.bids.length > 0;
  const minNextBidMnt = hasAnyBids
    ? auction.currentBidMnt + auction.minIncrementMnt
    : auction.startingBidMnt;

  // Live Auction Modal State
  const [isAuctionOpen, setIsAuctionOpen] = useState(false);
  const [bidAmount, setBidAmount] = useState(minNextBidMnt);
  const [bidderName, setBidderName] = useState(
    auction.savedCard?.holderName || "",
  );
  const [bidderPhone, setBidderPhone] = useState(
    auction.savedCard?.phone || "",
  );
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState(auction.savedCard?.expiry || "");
  const [cardCvc, setCardCvc] = useState("");
  const [useNewCard, setUseNewCard] = useState(!auction.savedCard);
  const [auctionError, setAuctionError] = useState("");

  // Product Detail Modal State
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedRemovables, setSelectedRemovables] = useState([]);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [modalQty, setModalQty] = useState(1);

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

  const pad = (n) => String(n).padStart(2, "0");

  const openAuctionModal = () => {
    setBidAmount(minNextBidMnt);
    setAuctionError("");
    setUseNewCard(!auction.savedCard);
    setIsAuctionOpen(true);
  };

  const handleCardNumberChange = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 16);
    const grouped = digits.replace(/(.{4})/g, "$1 ").trim();
    setCardNumber(grouped);
  };

  const handleExpiryChange = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  const handlePlaceBidSubmit = (e) => {
    e.preventDefault();
    setAuctionError("");

    if (Number(bidAmount) < minNextBidMnt) {
      setAuctionError(mp.auctionLowError);
      return;
    }

    const cleanCardDigits = cardNumber.replace(/\D/g, "");
    if (useNewCard) {
      if (
        !bidderName.trim() ||
        cleanCardDigits.length < 16 ||
        cardExpiry.length < 5 ||
        cardCvc.length < 3
      ) {
        setAuctionError(mp.auctionCardError);
        return;
      }
    } else if (!bidderName.trim()) {
      setAuctionError(mp.auctionCardError);
      return;
    }

    const res = placeAuctionBid({
      amountMnt: Number(bidAmount),
      bidderName,
      phone: bidderPhone,
      cardNumber: useNewCard ? cleanCardDigits : auction.savedCard?.last4,
      expiry: cardExpiry,
    });

    if (res.ok) {
      setBidAmount(Number(bidAmount) + auction.minIncrementMnt);
      setUseNewCard(false);
      setCardNumber("");
      setCardCvc("");
      alert(mp.auctionSuccess);
    }
  };

  const openProductModal = (product) => {
    setSelectedProduct(product);
    setSelectedRemovables([]);
    if (product.type === "merch" && product.addons?.length > 0) {
      setSelectedAddons([product.addons[0].id]);
    } else {
      setSelectedAddons([]);
    }
    setModalQty(1);
  };

  const toggleRemovable = (id) => {
    setSelectedRemovables((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleAddon = (addonId) => {
    if (!selectedProduct) return;
    if (selectedProduct.type === "merch") {
      setSelectedAddons([addonId]);
    } else {
      setSelectedAddons((prev) =>
        prev.includes(addonId)
          ? prev.filter((item) => item !== addonId)
          : [...prev, addonId],
      );
    }
  };

  const handleConfirmModalAdd = () => {
    if (!selectedProduct) return;

    const chosenRemovables = (selectedProduct.removables || [])
      .filter((r) => selectedRemovables.includes(r.id))
      .map((r) => r[language]);

    const chosenAddonObjs = (selectedProduct.addons || []).filter((a) =>
      selectedAddons.includes(a.id),
    );

    const extraMnt = chosenAddonObjs.reduce((s, a) => s + a.priceMnt, 0);
    const extraUsd = chosenAddonObjs.reduce((s, a) => s + a.priceUsd, 0);
    const optionLabel = [
      ...chosenRemovables,
      ...chosenAddonObjs.map((a) => a[language]),
    ].join(" • ");

    addItem(selectedProduct, {
      optionLabel,
      extraMnt,
      extraUsd,
      qty: modalQty,
    });

    setSelectedProduct(null);
  };

  const availableProducts = products.filter((p) => p.isAvailableToday);

  const filteredProducts = availableProducts.filter((item) => {
    if (activeMode !== "all" && item.type !== activeMode) return false;
    if (selectedCategory !== "all" && item.category !== selectedCategory)
      return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name[language].toLowerCase().includes(q);
      const matchDesc = item.description[language].toLowerCase().includes(q);
      const matchSku = (item.sku || "").toLowerCase().includes(q);
      return matchName || matchDesc || matchSku;
    }
    return true;
  });

  const featuredCombo = filteredProducts.find((p) => p.isFeaturedCombo);
  const gridItems = filteredProducts.filter((p) => p.id !== featuredCombo?.id);

  const categories = [
    { key: "all", label: mp.catAll },
    { key: "burgers", label: mp.catBurgers },
    { key: "combos", label: mp.catCombos },
    { key: "sides", label: mp.catSides },
    { key: "tees", label: mp.catTees },
    { key: "gear", label: mp.catGear },
  ];

  const modalUnitPriceMnt = selectedProduct
    ? selectedProduct.priceMnt +
      (selectedProduct.addons || [])
        .filter((a) => selectedAddons.includes(a.id))
        .reduce((s, a) => s + a.priceMnt, 0)
    : 0;

  const modalUnitPriceUsd = selectedProduct
    ? selectedProduct.priceUsd +
      (selectedProduct.addons || [])
        .filter((a) => selectedAddons.includes(a.id))
        .reduce((s, a) => s + a.priceUsd, 0)
    : 0;

  const getBadgeStyle = (item) => {
    if (item.category === "burgers" && item.id === "food-2") {
      return "bg-rose-600 text-white";
    }
    if (item.type === "merch") {
      return "bg-emerald-600 text-white";
    }
    if (item.category === "sides") {
      return "bg-amber-500 text-black";
    }
    return "bg-black/85 text-emerald-400";
  };

  const auctionTitle = auction.itemTitle?.[language] || mp.vaultTitle;
  const topBidder = auction.bids[0];

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 md:px-6 lg:px-margin-desktop py-4 lg:py-6 flex flex-col gap-6">
      {/* TOP TELEMETRY STATUS RAIL */}
      <div
        style={{ boxShadow: "var(--card-shadow)" }}
        className="w-full flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-surface-container-lowest"
      >
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] animate-pulse" />
          <span className="font-label-telemetry text-[11px] text-emerald-500 dark:text-emerald-400 uppercase tracking-wider font-bold">
            {mp.topStatus}
          </span>
          <span className="hidden md:inline text-on-surface-variant/40">
            //
          </span>
          <span className="hidden md:inline font-label-telemetry text-[11px] text-amber-600 dark:text-amber-400 uppercase font-semibold">
            {mp.dockStatus}
          </span>
        </div>

        <span className="font-label-telemetry text-[11px] text-orange-600 dark:text-orange-400 uppercase font-bold">
          {t.menu.hotTill}
        </span>
      </div>

      {/* MODE SWITCHER (All | Hot Food | Moto Merch) */}
      <div className="grid grid-cols-3 p-1 rounded-xl bg-surface-container-low max-w-xl">
        {[
          { key: "all", icon: "grid_view", label: mp.modeAll },
          { key: "food", icon: "restaurant", label: mp.modeFood },
          { key: "merch", icon: "sports_motorsports", label: mp.modeMerch },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setActiveMode(tab.key);
              setSelectedCategory("all");
            }}
            style={
              activeMode === tab.key
                ? { backgroundColor: "#ff5708", color: "#ffffff" }
                : undefined
            }
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-headline-sm text-[13px] uppercase tracking-wide transition-all ${
              activeMode === tab.key
                ? "shadow-[0_0_16px_rgba(255,87,8,0.3)] font-bold"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {tab.icon}
            </span>
            <span className="truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* LIVE AUCTION HERO BANNER (STARTING PRICE + CURRENT HIGHEST BID) */}
      <section
        style={{ boxShadow: "var(--card-shadow)" }}
        className="relative overflow-hidden rounded-xl bg-surface-container-low border border-outline-variant/25"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/10 blur-[90px] pointer-events-none" />

        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch relative z-10">
          {/* Left Image Side */}
          <div className="md:col-span-5 relative h-52 md:h-[290px] overflow-hidden bg-surface-container-lowest">
            <img
              src="https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80"
              alt={auctionTitle}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 pointer-events-none" />

            <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/85 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping" />
              <span className="font-label-telemetry text-[10px] text-orange-400 font-bold uppercase tracking-wider">
                {mp.vaultBadge}
              </span>
            </div>

            {/* Top Bidder or Awaiting First Bid Pill */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between px-3 py-1.5 rounded-lg bg-black/85 backdrop-blur-md">
              {topBidder ? (
                <>
                  <span className="font-label-telemetry text-[10px] text-emerald-400 font-bold uppercase">
                    {mp.vaultLeaderLabel}: {topBidder.bidder}
                  </span>
                  <span className="font-label-telemetry text-[10px] text-zinc-300">
                    {auction.bids.length} {mp.vaultBidsCount}
                  </span>
                </>
              ) : (
                <span className="font-label-telemetry text-[10px] text-amber-400 font-bold uppercase">
                  {mp.vaultNoBidsYet}
                </span>
              )}
            </div>
          </div>

          {/* Right Live Auction Info & Bid CTA */}
          <div className="md:col-span-7 p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span className="font-label-telemetry text-[11px] text-amber-500 dark:text-amber-400 uppercase font-bold tracking-wider">
                  {mp.vaultTag}
                </span>
                <div className="flex items-center gap-1.5 font-label-telemetry text-[11px] px-2.5 py-0.5 rounded bg-surface-container-high text-on-surface">
                  <span className="material-symbols-outlined text-[13px] text-orange-500">
                    timer
                  </span>
                  <span>
                    {mp.vaultTimerLabel}:{" "}
                    <b className="text-orange-500">
                      {pad(timeLeft.hours)}:{pad(timeLeft.mins)}:
                      {pad(timeLeft.secs)}
                    </b>
                  </span>
                </div>
              </div>

              <h2 className="font-headline-md text-[20px] sm:text-[22px] text-on-surface font-bold uppercase tracking-tight leading-snug">
                {auctionTitle}
              </h2>
              <p className="font-body-sm text-[13px] text-on-surface-variant mt-1.5 leading-relaxed line-clamp-2">
                {mp.vaultDesc}
              </p>
            </div>

            {/* Starting Price + Current Highest Bid + Place Bid CTA */}
            <div className="p-3.5 rounded-lg bg-surface-container flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="grid grid-cols-2 gap-4">
                {/* 1. Starting Price (Admin set) */}
                <div className="flex flex-col border-r border-outline-variant/30 pr-3">
                  <span className="font-label-telemetry text-[10px] text-on-surface-variant uppercase font-semibold">
                    {mp.vaultStartPriceLabel}
                  </span>
                  <span className="font-mono-metric-md text-[16px] sm:text-[17px] text-on-surface-variant font-bold mt-0.5">
                    ₮{auction.startingBidMnt.toLocaleString()}
                  </span>
                </div>

                {/* 2. Current Highest Bid */}
                <div className="flex flex-col">
                  <span className="font-label-telemetry text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-bold">
                    {mp.vaultPriceLabel}
                  </span>
                  <span className="font-mono-metric-md text-[18px] sm:text-[20px] text-on-surface font-bold mt-0.5">
                    ₮{auction.currentBidMnt.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={openAuctionModal}
                style={{ backgroundColor: "#ff5708", color: "#ffffff" }}
                className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg font-label-telemetry text-[11px] uppercase font-bold tracking-wider transition-all active:scale-95 shrink-0 shadow-[0_0_18px_rgba(255,87,8,0.35)] hover:opacity-95"
              >
                <span className="material-symbols-outlined text-[16px]">
                  gavel
                </span>
                <span>{mp.placeBidBtn} ↗</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH BAR & CATEGORY FILTER PILLS */}
      <div className="flex flex-col gap-3">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-500 text-[20px]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={mp.searchPlaceholder}
            className="w-full pl-11 pr-4 py-3 bg-surface-container rounded-xl text-on-surface font-body-md text-[14px] placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-orange-500/60 transition-all"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setSelectedCategory(cat.key)}
              style={
                selectedCategory === cat.key
                  ? { backgroundColor: "#ff5708", color: "#ffffff" }
                  : undefined
              }
              className={`shrink-0 px-4 py-2 rounded-full font-label-telemetry text-[11px] uppercase tracking-wider transition-all ${
                selectedCategory === cat.key
                  ? "font-bold shadow-sm"
                  : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* FEATURED COMBO CARD */}
      {featuredCombo && (
        <div
          onClick={() => openProductModal(featuredCombo)}
          style={{ boxShadow: "var(--card-shadow)" }}
          className="cursor-pointer group relative overflow-hidden rounded-xl bg-surface-container flex flex-col sm:flex-row transition-transform hover:-translate-y-0.5"
        >
          <div className="relative w-full sm:w-2/5 h-52 sm:h-auto bg-surface-container-lowest shrink-0 overflow-hidden">
            <img
              src={featuredCombo.image}
              alt={featuredCombo.name[language]}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-amber-500 text-black font-label-telemetry text-[10px] font-bold uppercase">
              {featuredCombo.badge?.[language]}
            </span>
          </div>

          <div className="p-5 flex flex-col justify-between flex-1 gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-label-telemetry text-[11px] text-emerald-600 dark:text-emerald-400 uppercase font-bold tracking-wider">
                    {featuredCombo.sku}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-label-telemetry text-[10px] font-bold">
                    {featuredCombo.metaTag?.[language]}
                  </span>
                </div>
                <span className="font-mono-metric-md text-[20px] text-on-surface font-bold">
                  {language === "mn"
                    ? `${featuredCombo.priceMnt.toLocaleString()}₮`
                    : `$${featuredCombo.priceUsd.toFixed(2)}`}
                </span>
              </div>
              <h3 className="font-headline-sm text-[20px] text-on-surface font-bold mt-1.5 group-hover:text-orange-500 transition-colors">
                {featuredCombo.name[language]}
              </h3>
              <p className="font-body-sm text-[13px] text-on-surface-variant mt-1.5">
                {featuredCombo.description[language]}
              </p>

              <div className="flex flex-wrap gap-1.5 mt-3">
                {featuredCombo.ingredients?.slice(0, 3).map((ing, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-label-telemetry text-[10px] font-semibold"
                  >
                    ✓ {ing[language]}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-outline-variant/30">
              <span className="inline-flex items-center gap-1.5 font-label-telemetry text-[11px] text-amber-600 dark:text-amber-400 uppercase font-bold">
                <span className="material-symbols-outlined text-[16px]">
                  tune
                </span>
                <span>{mp.inspectBtn}</span>
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openProductModal(featuredCombo);
                }}
                style={{ backgroundColor: "#ff5708", color: "#ffffff" }}
                className="w-10 h-10 rounded-full flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-[22px]">
                  add
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CATALOG GRID WITH COLOR-CODED INGREDIENTS & SPECS */}
      {filteredProducts.length === 0 ? (
        <div className="p-10 rounded-xl bg-surface-container text-center text-on-surface-variant text-sm">
          {mp.emptySearch}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {gridItems.map((item) => (
            <div
              key={item.id}
              onClick={() => openProductModal(item)}
              style={{ boxShadow: "var(--card-shadow)" }}
              className="cursor-pointer group flex flex-col justify-between rounded-xl bg-surface-container hover:bg-surface-container-high/90 transition-all overflow-hidden"
            >
              <div>
                <div className="relative h-44 w-full overflow-hidden bg-surface-container-lowest">
                  <img
                    src={item.image}
                    alt={item.name[language]}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-black/85 backdrop-blur text-orange-400 font-label-telemetry text-[10px] uppercase font-bold">
                    {mp.inspectBtn}
                  </div>
                  {item.badge && (
                    <div
                      className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded font-label-telemetry text-[10px] uppercase font-bold ${getBadgeStyle(
                        item,
                      )}`}
                    >
                      {item.badge[language]}
                    </div>
                  )}
                </div>

                <div className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-label-telemetry text-[10px] text-on-surface-variant uppercase">
                      SKU: {item.sku || item.type}
                    </span>
                    {item.metaTag && (
                      <span className="font-label-telemetry text-[10px] text-amber-600 dark:text-amber-400 font-bold shrink-0">
                        {item.metaTag[language]}
                      </span>
                    )}
                  </div>

                  <h3 className="font-headline-sm text-[17px] text-on-surface font-semibold leading-snug group-hover:text-orange-500 transition-colors">
                    {item.name[language]}
                  </h3>

                  <p className="font-body-sm text-[12px] text-on-surface-variant line-clamp-2">
                    {item.description[language]}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1.5">
                    {item.ingredients?.slice(0, 2).map((ing, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-label-telemetry text-[10px] font-medium truncate max-w-[165px]"
                      >
                        • {ing[language]}
                      </span>
                    ))}
                    {item.addons?.length > 0 && (
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-label-telemetry text-[10px] font-semibold">
                        +{item.addons.length}{" "}
                        {item.type === "merch"
                          ? language === "mn"
                            ? "хэмжээ"
                            : "sizes"
                          : language === "mn"
                            ? "нэмэлт"
                            : "addons"}
                      </span>
                    )}
                    {item.removables?.length > 0 && (
                      <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 font-label-telemetry text-[10px] font-semibold">
                        −{item.removables.length}{" "}
                        {language === "mn" ? "хасах" : "mods"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 pt-2 flex items-center justify-between border-t border-outline-variant/20">
                <div className="flex flex-col">
                  <span className="font-mono-metric-md text-[17px] text-on-surface font-bold">
                    {language === "mn"
                      ? `${item.priceMnt.toLocaleString()}₮`
                      : `$${item.priceUsd.toFixed(2)}`}
                  </span>
                  <span className="font-label-telemetry text-[10px] text-on-surface-variant">
                    {language === "mn"
                      ? `$${item.priceUsd.toFixed(2)} USD`
                      : `₮${item.priceMnt.toLocaleString()}`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openProductModal(item);
                  }}
                  style={{ backgroundColor: "#ff5708", color: "#ffffff" }}
                  className="w-9 h-9 rounded-full flex items-center justify-center shadow-md hover:scale-105 active:scale-90 transition-transform"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    add
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* =====================================================================
          LIVE AUCTION BID & CARD PRE-AUTHORIZATION MODAL
         ===================================================================== */}
      {isAuctionOpen && (
        <div
          onClick={() => setIsAuctionOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: isDark ? "#1a1b1e" : "#ffffff",
              color: isDark ? "#f3f4f6" : "#121315",
            }}
            className="w-full max-w-lg rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl border border-zinc-300 dark:border-zinc-700 max-h-[92vh] flex flex-col"
          >
            {/* Header */}
            <div
              style={{ backgroundColor: isDark ? "#111214" : "#f3f4f6" }}
              className="px-5 py-4 flex items-center justify-between border-b border-zinc-300 dark:border-zinc-800 shrink-0"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-orange-500 text-[22px]">
                  gavel
                </span>
                <div>
                  <h3 className="font-headline-sm text-[17px] font-bold uppercase">
                    {mp.auctionModalTitle}
                  </h3>
                  <p className="font-label-telemetry text-[10px] text-orange-500 uppercase">
                    {auctionTitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAuctionOpen(false)}
                className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">
                  close
                </span>
              </button>
            </div>

            {/* Body */}
            <form
              onSubmit={handlePlaceBidSubmit}
              className="p-5 overflow-y-auto space-y-4"
            >
              {/* 3-Box Price Strip: Starting Price | Current Highest Bid | Minimum Next Bid */}
              <div className="grid grid-cols-3 gap-2">
                <div
                  className={`p-2.5 rounded-xl border ${
                    isDark
                      ? "bg-zinc-900 border-zinc-700"
                      : "bg-zinc-100 border-zinc-300"
                  }`}
                >
                  <span className="font-label-telemetry text-[9px] opacity-75 uppercase font-bold block">
                    {mp.auctionStartPrice}
                  </span>
                  <span className="font-mono-metric-md text-[14px] sm:text-[15px] font-bold">
                    ₮{auction.startingBidMnt.toLocaleString()}
                  </span>
                </div>

                <div
                  className={`p-2.5 rounded-xl border ${
                    isDark
                      ? "bg-emerald-950/40 border-emerald-500/40"
                      : "bg-emerald-50 border-emerald-300"
                  }`}
                >
                  <span className="font-label-telemetry text-[9px] text-emerald-600 dark:text-emerald-400 uppercase font-bold block">
                    {mp.auctionCurrentBid}
                  </span>
                  <span className="font-mono-metric-md text-[14px] sm:text-[15px] font-bold">
                    ₮{auction.currentBidMnt.toLocaleString()}
                  </span>
                </div>

                <div
                  className={`p-2.5 rounded-xl border ${
                    isDark
                      ? "bg-amber-950/40 border-amber-500/40"
                      : "bg-amber-50 border-amber-300"
                  }`}
                >
                  <span className="font-label-telemetry text-[9px] text-amber-600 dark:text-amber-400 uppercase font-bold block">
                    {mp.auctionMinNext}
                  </span>
                  <span className="font-mono-metric-md text-[14px] sm:text-[15px] font-bold">
                    ₮{minNextBidMnt.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Bid Input + Quick Increment Buttons */}
              <div className="space-y-2">
                <label className="font-label-telemetry text-[11px] uppercase font-bold block">
                  {mp.auctionYourBid}
                </label>
                <input
                  type="number"
                  step="5000"
                  min={minNextBidMnt}
                  value={bidAmount}
                  onChange={(e) => setBidAmount(Number(e.target.value))}
                  className={`w-full px-4 py-3 rounded-xl font-mono-metric-md text-[18px] font-bold border outline-none ${
                    isDark
                      ? "bg-zinc-900 border-zinc-700 text-orange-400"
                      : "bg-zinc-50 border-zinc-300 text-orange-600"
                  }`}
                />

                <div className="grid grid-cols-3 gap-2">
                  {[
                    auction.minIncrementMnt,
                    auction.minIncrementMnt * 2,
                    auction.minIncrementMnt * 5,
                  ].map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() => setBidAmount(auction.currentBidMnt + inc)}
                      className={`py-2 rounded-lg font-label-telemetry text-[11px] font-bold transition-colors ${
                        isDark
                          ? "bg-zinc-800 hover:bg-orange-500 hover:text-white text-zinc-200"
                          : "bg-zinc-100 hover:bg-orange-500 hover:text-white text-zinc-800"
                      }`}
                    >
                      +₮{inc.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Card Pre-Authorization Section */}
              <div
                className={`p-4 rounded-xl border space-y-3 ${
                  isDark
                    ? "bg-zinc-900/90 border-zinc-700"
                    : "bg-zinc-50 border-zinc-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-orange-500 text-[18px]">
                      credit_card
                    </span>
                    <span className="font-label-telemetry text-[11px] uppercase font-bold">
                      {mp.auctionCardSection}
                    </span>
                  </div>

                  {auction.savedCard && !useNewCard && (
                    <button
                      type="button"
                      onClick={() => setUseNewCard(true)}
                      className="font-label-telemetry text-[10px] text-orange-500 underline"
                    >
                      {mp.auctionChangeCard}
                    </button>
                  )}
                </div>

                <p
                  className={`text-[11px] leading-relaxed ${
                    isDark ? "text-zinc-400" : "text-zinc-600"
                  }`}
                >
                  {mp.auctionCardNote}
                </p>

                {/* Bidder Name & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] opacity-75 block mb-1">
                      {mp.auctionNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={bidderName}
                      onChange={(e) => setBidderName(e.target.value)}
                      placeholder="Munkhbayasgalan"
                      className={`w-full px-3 py-2 rounded-lg text-[13px] border outline-none ${
                        isDark
                          ? "bg-zinc-950 border-zinc-700 text-white"
                          : "bg-white border-zinc-300 text-black"
                      }`}
                    />
                  </div>
                  <div>
                    <label className="text-[11px] opacity-75 block mb-1">
                      {mp.auctionPhoneLabel}
                    </label>
                    <input
                      type="tel"
                      required
                      value={bidderPhone}
                      onChange={(e) => setBidderPhone(e.target.value)}
                      placeholder="88112233"
                      className={`w-full px-3 py-2 rounded-lg text-[13px] border outline-none ${
                        isDark
                          ? "bg-zinc-950 border-zinc-700 text-white"
                          : "bg-white border-zinc-300 text-black"
                      }`}
                    />
                  </div>
                </div>

                {/* Saved Card Badge vs Card Inputs */}
                {auction.savedCard && !useNewCard ? (
                  <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-emerald-500 text-[18px]">
                        verified
                      </span>
                      <span className="font-mono-metric-md text-[13px] font-bold">
                        •••• •••• •••• {auction.savedCard.last4}
                      </span>
                    </div>
                    <span className="font-label-telemetry text-[10px] text-emerald-500 font-bold uppercase">
                      {mp.auctionSavedCardBadge} ({auction.savedCard.expiry})
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div>
                      <label className="text-[11px] opacity-75 block mb-1">
                        {mp.auctionCardNumLabel}
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => handleCardNumberChange(e.target.value)}
                        placeholder="4444 4444 4444 4444"
                        className={`w-full px-3 py-2 rounded-lg font-mono-metric-md text-[14px] border outline-none ${
                          isDark
                            ? "bg-zinc-950 border-zinc-700 text-white"
                            : "bg-white border-zinc-300 text-black"
                        }`}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[11px] opacity-75 block mb-1">
                          {mp.auctionExpiryLabel}
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={cardExpiry}
                          onChange={(e) => handleExpiryChange(e.target.value)}
                          placeholder="08/29"
                          className={`w-full px-3 py-2 rounded-lg font-mono-metric-md text-[13px] border outline-none ${
                            isDark
                              ? "bg-zinc-950 border-zinc-700 text-white"
                              : "bg-white border-zinc-300 text-black"
                          }`}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] opacity-75 block mb-1">
                          {mp.auctionCvcLabel}
                        </label>
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          value={cardCvc}
                          onChange={(e) =>
                            setCardCvc(e.target.value.replace(/\D/g, ""))
                          }
                          placeholder="•••"
                          className={`w-full px-3 py-2 rounded-lg font-mono-metric-md text-[13px] border outline-none ${
                            isDark
                              ? "bg-zinc-950 border-zinc-700 text-white"
                              : "bg-white border-zinc-300 text-black"
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {auctionError && (
                <p className="text-xs font-semibold text-rose-500 bg-rose-500/10 px-3 py-2 rounded-lg">
                  {auctionError}
                </p>
              )}

              <button
                type="submit"
                style={{ backgroundColor: "#ff5708", color: "#ffffff" }}
                className="w-full h-12 rounded-xl font-headline-sm text-[14px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-transform"
              >
                <span className="material-symbols-outlined text-[18px]">
                  gavel
                </span>
                <span>
                  {mp.auctionSubmitBid} • ₮
                  {Number(bidAmount || 0).toLocaleString()}
                </span>
              </button>

              {/* Recent Bid History Feed */}
              {auction.bids.length > 0 && (
                <div className="pt-2 space-y-2">
                  <span className="font-label-telemetry text-[10px] uppercase opacity-70 font-bold block">
                    {mp.auctionHistoryTitle} ({auction.bids.length})
                  </span>
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {auction.bids.map((b, idx) => (
                      <div
                        key={b.id}
                        className={`px-3 py-2 rounded-lg flex items-center justify-between text-xs ${
                          idx === 0
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 font-bold"
                            : isDark
                              ? "bg-zinc-900 text-zinc-300"
                              : "bg-zinc-100 text-zinc-700"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span>{idx === 0 ? "👑" : "•"}</span>
                          <span>{b.bidder}</span>
                          <span className="opacity-60 font-mono text-[10px]">
                            (••{b.cardLast4})
                          </span>
                        </div>
                        <div className="flex items-center gap-2 font-mono">
                          <span>₮{b.amountMnt.toLocaleString()}</span>
                          <span className="opacity-60 text-[10px]">
                            {b.time}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          SOLID HIGH-CONTRAST PRODUCT INGREDIENTS & ADD-ONS MODAL
         ===================================================================== */}
      {selectedProduct && (
        <div
          onClick={() => setSelectedProduct(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: isDark ? "#1a1b1e" : "#ffffff",
              color: isDark ? "#f3f4f6" : "#121315",
            }}
            className="w-full max-w-lg rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl border border-zinc-300 dark:border-zinc-700 max-h-[90vh] flex flex-col"
          >
            <div className="relative h-52 w-full bg-zinc-900 shrink-0">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name[language]}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25" />
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/80 text-white flex items-center justify-center hover:bg-black transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">
                  close
                </span>
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-telemetry text-[11px] text-orange-500 uppercase font-bold">
                    {selectedProduct.sku} •{" "}
                    {selectedProduct.metaTag?.[language]}
                  </span>
                  <span className="font-mono-metric-md text-[18px] font-bold">
                    {language === "mn"
                      ? `${selectedProduct.priceMnt.toLocaleString()}₮`
                      : `$${selectedProduct.priceUsd.toFixed(2)}`}
                  </span>
                </div>
                <h3 className="font-headline-md text-[22px] font-bold mt-1">
                  {selectedProduct.name[language]}
                </h3>
                <p
                  className={`font-body-sm text-[13px] mt-1 ${
                    isDark ? "text-zinc-300" : "text-zinc-600"
                  }`}
                >
                  {selectedProduct.description[language]}
                </p>
              </div>

              {/* 1. INCLUDED INGREDIENTS — EMERALD GREEN */}
              {selectedProduct.ingredients?.length > 0 && (
                <div
                  className={`p-3.5 rounded-xl border space-y-2.5 ${
                    isDark
                      ? "bg-emerald-950/50 border-emerald-500/40"
                      : "bg-emerald-50 border-emerald-300"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-emerald-500 text-[18px]">
                      eco
                    </span>
                    <h4 className="font-label-telemetry text-[11px] text-emerald-600 dark:text-emerald-400 uppercase font-bold tracking-wider">
                      {mp.modalIngredients}
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {selectedProduct.ingredients.map((ing, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium ${
                          isDark
                            ? "bg-zinc-900/90 text-emerald-100"
                            : "bg-white text-emerald-950 shadow-sm"
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                        <span>{ing[language]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. REMOVABLE INGREDIENTS — CORAL ROSE RED */}
              {selectedProduct.removables?.length > 0 && (
                <div
                  className={`p-3.5 rounded-xl border space-y-2.5 ${
                    isDark
                      ? "bg-rose-950/45 border-rose-500/40"
                      : "bg-rose-50 border-rose-300"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-rose-500 text-[18px]">
                      remove_circle_outline
                    </span>
                    <h4 className="font-label-telemetry text-[11px] text-rose-600 dark:text-rose-400 uppercase font-bold tracking-wider">
                      {mp.modalRemovables}
                    </h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.removables.map((rem) => {
                      const active = selectedRemovables.includes(rem.id);
                      return (
                        <button
                          key={rem.id}
                          type="button"
                          onClick={() => toggleRemovable(rem.id)}
                          className={`px-3 py-1.5 rounded-lg font-label-ui text-[12px] font-semibold transition-all flex items-center gap-1.5 ${
                            active
                              ? "bg-rose-600 text-white shadow-sm"
                              : isDark
                                ? "bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                                : "bg-white text-zinc-700 hover:bg-rose-100 shadow-sm"
                          }`}
                        >
                          <span className="material-symbols-outlined text-[15px]">
                            {active ? "check_box" : "check_box_outline_blank"}
                          </span>
                          <span>{rem[language]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. PAID ADD-ONS OR MERCH SIZES — AMBER GOLD */}
              {selectedProduct.addons?.length > 0 && (
                <div
                  className={`p-3.5 rounded-xl border space-y-2.5 ${
                    isDark
                      ? "bg-amber-950/40 border-amber-500/40"
                      : "bg-amber-50 border-amber-300"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-amber-500 text-[18px]">
                      add_circle_outline
                    </span>
                    <h4 className="font-label-telemetry text-[11px] text-amber-600 dark:text-amber-400 uppercase font-bold tracking-wider">
                      {mp.modalAddons}
                    </h4>
                  </div>
                  <div className="space-y-2">
                    {selectedProduct.addons.map((addon) => {
                      const active = selectedAddons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left transition-all ${
                            active
                              ? "bg-amber-500 text-black font-bold shadow-sm"
                              : isDark
                                ? "bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                                : "bg-white text-zinc-800 hover:bg-amber-100 shadow-sm"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[18px]">
                              {active
                                ? "radio_button_checked"
                                : "radio_button_unchecked"}
                            </span>
                            <span className="text-[13px]">
                              {addon[language]}
                            </span>
                          </div>
                          {addon.priceMnt > 0 && (
                            <span className="font-mono-metric-md text-[12px] font-bold">
                              +
                              {language === "mn"
                                ? `${addon.priceMnt.toLocaleString()}₮`
                                : `$${addon.priceUsd.toFixed(2)}`}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div
              style={{ backgroundColor: isDark ? "#111214" : "#f3f4f6" }}
              className="p-4 flex items-center justify-between gap-3 shrink-0 border-t border-zinc-300 dark:border-zinc-800"
            >
              <div
                style={{ backgroundColor: isDark ? "#232529" : "#ffffff" }}
                className="flex items-center gap-3 px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700"
              >
                <button
                  type="button"
                  onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                  className="font-bold text-lg px-1"
                >
                  −
                </button>
                <span className="font-mono-metric-md text-[15px] font-bold min-w-[20px] text-center">
                  {modalQty}
                </span>
                <button
                  type="button"
                  onClick={() => setModalQty((q) => q + 1)}
                  className="font-bold text-lg px-1"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirmModalAdd}
                style={{ backgroundColor: "#ff5708", color: "#ffffff" }}
                className="flex-1 h-12 px-4 rounded-xl font-headline-sm text-[14px] font-bold uppercase tracking-wider flex items-center justify-between shadow-lg active:scale-[0.98] transition-transform"
              >
                <span>{mp.modalAddToCart}</span>
                <span className="font-mono-metric-md text-[15px]">
                  {language === "mn"
                    ? `${(modalUnitPriceMnt * modalQty).toLocaleString()}₮`
                    : `$${(modalUnitPriceUsd * modalQty).toFixed(2)}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
