import { create } from "zustand";
import { persist } from "zustand/middleware";

const INITIAL_PRODUCTS = [
  {
    id: "combo-1",
    sku: "RS-CMB-09",
    type: "food",
    category: "combos",
    isFeaturedCombo: true,
    isTodaySpecial: true,
    isAvailableToday: true,
    name: { mn: "Питстоп Багийн Түлш Сэт", en: "Pitstop Crew Fuel Box" },
    description: {
      mn: "Смаш бургер + Трюфельтэй шарсан төмс + Нитро хүйтэн кофены иж бүрэн багц.",
      en: "Smash burger + Smoked tallow fries + Nitro cold brew aluminum flask.",
    },
    metaTag: { mn: "15% ХЭМНЭЛТ", en: "SAVE 15%" },
    badge: { mn: "ШИЛДЭГ БОРЛУУЛАЛТ", en: "BESTSELLER" },
    priceMnt: 38000,
    priceUsd: 11.15,
    image:
      "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80",
    ingredients: [
      {
        mn: "Давхар вагюү үхрийн махтай бургер",
        en: "Double Wagyu Smash Burger",
      },
      { mn: "Үхрийн өөхөнд шарсан төмс", en: "Smoked Wagyu Tallow Fries" },
      { mn: "Нитро хүйтэн кофе (330мл)", en: "Nitro Cold Brew Coffee (330ml)" },
      { mn: "Хар трюфель майонез сүмс", en: "Black Truffle Aioli Dip" },
    ],
    removables: [
      { id: "no-onion", mn: "Сонгиногүй", en: "No Onions" },
      { id: "no-pickle", mn: "Дарсан өргөст хэмхгүй", en: "No Pickles" },
    ],
    addons: [
      {
        id: "extra-patty",
        mn: "Нэмэлт үхрийн мах",
        en: "Extra Wagyu Patty",
        priceMnt: 8000,
        priceUsd: 2.35,
      },
      {
        id: "truffle-dip",
        mn: "Трюфель сүмс нэмэх",
        en: "Extra Truffle Dip",
        priceMnt: 3000,
        priceUsd: 0.9,
      },
    ],
  },
  {
    id: "food-1",
    sku: "RS-BUR-01",
    type: "food",
    category: "burgers",
    isFeaturedCombo: false,
    isTodaySpecial: true,
    isAvailableToday: true,
    name: { mn: "Хар Карбон Смаш Бургер", en: "Dark Carbon Smash Burger" },
    description: {
      mn: "Давхар вагюү үхрийн мах, 24 сар дарсан утсан чеддар, хар трюфель сүмс.",
      en: "Double wagyu beef, 24-month smoked cheddar, shaved black truffle aioli.",
    },
    metaTag: { mn: "840 ККАЛ", en: "CAL: 840KCAL" },
    badge: { mn: "ТОГООЧИЙН ОНЦЛОХ", en: "CHEF FAVORITE" },
    priceMnt: 28500,
    priceUsd: 8.35,
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80",
    ingredients: [
      {
        mn: "Идэвхжүүлсэн нүүрстэй хар бриош талх",
        en: "Activated Charcoal Brioche Bun",
      },
      {
        mn: "100% Вагюү үхрийн давхар мах (220гр)",
        en: "Double Wagyu Beef Patties (220g)",
      },
      { mn: "Утсан шар чеддар бяслаг", en: "24-Month Smoked Cheddar Cheese" },
      { mn: "Хар трюфель айоли сүмс", en: "Shaved Black Truffle Aioli" },
      { mn: "Гэрийн аргаар дарсан өргөст хэмх", en: "Charred House Pickles" },
    ],
    removables: [
      { id: "no-onion", mn: "Сонгиногүй", en: "No Onions" },
      { id: "no-pickle", mn: "Өргөст хэмхгүй", en: "No Pickles" },
    ],
    addons: [
      {
        id: "extra-cheese",
        mn: "Давхар чеддар бяслаг",
        en: "Double Smoked Cheddar",
        priceMnt: 3500,
        priceUsd: 1.0,
      },
      {
        id: "extra-bacon",
        mn: "Утсан гахайн мах (Бэкон)",
        en: "Crispy Smoked Bacon",
        priceMnt: 4500,
        priceUsd: 1.3,
      },
      {
        id: "extra-patty",
        mn: "Нэмэлт мах (+110гр)",
        en: "Extra Wagyu Patty",
        priceMnt: 8000,
        priceUsd: 2.35,
      },
    ],
  },
  {
    id: "food-2",
    sku: "RS-CHK-03",
    type: "food",
    category: "burgers",
    isFeaturedCombo: false,
    isTodaySpecial: false,
    isAvailableToday: true,
    name: { mn: "Талын Нитро Халуун Бургер", en: "Steppe Nitro Biter" },
    description: {
      mn: "Шаржигнуур тахианы гуя, исгэсэн халуун чинжүүний паалан, дарсан улаан лууван.",
      en: "Crispy triple-dredged chicken thigh, fermented chili honey glaze, pickled daikon.",
    },
    metaTag: { mn: "БЭЛТГЭХ: 7 МИН", en: "PREP: 7 MIN" },
    badge: { mn: "ХАЛУУН НОГООТОЙ", en: "HOT SPICE" },
    priceMnt: 24000,
    priceUsd: 7.0,
    image:
      "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=700&q=80",
    ingredients: [
      { mn: "Төмсний зөөлөн бриош талх", en: "Toasted Potato Brioche Bun" },
      {
        mn: "Гурван үе бүрж шарсан тахианы гуя",
        en: "Triple-Dredged Crispy Chicken Thigh",
      },
      {
        mn: "Исгэсэн халуун чинжүү, зөгийн балны сүмс",
        en: "Fermented Chili Honey Glaze",
      },
      {
        mn: "Дарсан дайкон луувангийн салат",
        en: "Pickled Daikon Radish Slaw",
      },
    ],
    removables: [
      {
        id: "mild-spice",
        mn: "Халуун чинжүү багатай",
        en: "Light Chili Glaze",
      },
      { id: "no-slaw", mn: "Салатгүй", en: "No Slaw" },
    ],
    addons: [
      {
        id: "extra-spice",
        mn: "Хэт халуун сүмс (Nitro)",
        en: "Extra Nitro Chili Sauce",
        priceMnt: 2000,
        priceUsd: 0.6,
      },
      {
        id: "extra-cheese",
        mn: "Чеддар бяслаг нэмэх",
        en: "Add Cheddar Slice",
        priceMnt: 3500,
        priceUsd: 1.0,
      },
    ],
  },
  {
    id: "merch-1",
    sku: "RS-TEE-04",
    type: "merch",
    category: "tees",
    isFeaturedCombo: false,
    isTodaySpecial: false,
    isAvailableToday: true,
    name: { mn: "Номад Зузаан Даавуун Футболk", en: "Nomad Heavyweight Tee" },
    description: {
      mn: "280гр винтаж угаалттай хөвөн даавуу, тос нэвтрэхгүй торгомсог хэвлэлтэй.",
      en: "280gsm vintage acid wash cotton, drop shoulder cut, oil-proof screenprint.",
    },
    metaTag: { mn: "280 GSM ХӨВӨН", en: "280 GSM" },
    badge: { mn: "МОТО МЕРЧ", en: "MOTO MERCH" },
    priceMnt: 65000,
    priceUsd: 19.0,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80",
    ingredients: [
      {
        mn: "100% 280gsm хүнд жингийн хөвөн даавуу",
        en: "100% 280gsm Heavyweight Cotton",
      },
      {
        mn: "Чөлөөт мөртэй (Drop-shoulder) эсгүүр",
        en: "Relaxed Drop-Shoulder Fit",
      },
      {
        mn: "Гэрэл ойлгогчтой тусгай хэвлэл",
        en: "Reflective Cyber-Nomad Backprint",
      },
    ],
    removables: [],
    addons: [
      {
        id: "size-m",
        mn: "Хэмжээ: M",
        en: "Size: M",
        priceMnt: 0,
        priceUsd: 0,
      },
      {
        id: "size-l",
        mn: "Хэмжээ: L (Стандарт)",
        en: "Size: L (Relaxed)",
        priceMnt: 0,
        priceUsd: 0,
      },
      {
        id: "size-xl",
        mn: "Хэмжээ: XL",
        en: "Size: XL",
        priceMnt: 0,
        priceUsd: 0,
      },
    ],
  },
  {
    id: "food-3",
    sku: "RS-FRY-02",
    type: "food",
    category: "sides",
    isFeaturedCombo: false,
    isTodaySpecial: false,
    isAvailableToday: true,
    name: { mn: "Утсан Өөхөнд Шарсан Төмс", en: "Smoked Tallow Fries" },
    description: {
      mn: "Вагюү үхрийн өөхөнд хоёр шатлалаар шарсан төмс, далайн давс ба чөмөгний амтлагч.",
      en: "Hand-cut Russet potatoes double-fried in smoked wagyu tallow, Maldon flake salt.",
    },
    metaTag: { mn: "БЭЛТГЭХ: 4 МИН", en: "PREP: 4 MIN" },
    badge: { mn: "ХАЧИР", en: "SIDES" },
    priceMnt: 12000,
    priceUsd: 3.5,
    image:
      "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=700&q=80",
    ingredients: [
      { mn: "Гараар хэрчсэн шинэ төмс", en: "Hand-Cut Russet Potatoes" },
      { mn: "Утсан вагюү үхрийн өөхөн тос", en: "Smoked Wagyu Beef Tallow" },
      { mn: "Малдон далайн ширхэгтэй давс", en: "Maldon Sea Salt Flakes" },
    ],
    removables: [{ id: "no-salt", mn: "Давс багатай", en: "Light Salt" }],
    addons: [
      {
        id: "truffle-dip",
        mn: "Трюфель сүмс",
        en: "Truffle Dip",
        priceMnt: 3000,
        priceUsd: 0.9,
      },
      {
        id: "cheddar-sauce",
        mn: "Халуун чеддар сүмс",
        en: "Warm Cheddar Sauce",
        priceMnt: 3500,
        priceUsd: 1.0,
      },
    ],
  },
  {
    id: "merch-2",
    sku: "RS-ACC-07",
    type: "merch",
    category: "gear",
    isFeaturedCombo: false,
    isTodaySpecial: false,
    isAvailableToday: true,
    name: { mn: "Кевлар Хүзүүний Хамгаалалт", en: "Kevlar Neck Gaiter" },
    description: {
      mn: "Салхи нэвтрэхгүй дулаан дотортой, DuPont Кевлар утсаар хүчитгэсэн хүзүүвч.",
      en: "Windproof sub-zero thermal fleece interior reinforced with Dupont Kevlar outer weave.",
    },
    metaTag: { mn: "САЛХИНЫ ХАМГААЛАЛТ", en: "WIND-STOP" },
    badge: { mn: "ХЭРЭГСЭЛ", en: "GEAR" },
    priceMnt: 32000,
    priceUsd: 9.4,
    image:
      "https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&w=700&q=80",
    ingredients: [
      {
        mn: "DuPont Кевлар бат бөх гадаргуу",
        en: "DuPont Kevlar Ballistic Outer Weave",
      },
      {
        mn: "Хасах хэмд тэсвэртэй дулаан флис дотор",
        en: "Sub-Zero Thermal Micro-Fleece Lining",
      },
      { mn: "Бүх хүнд таарах суналттай бүтэц", en: "Universal Stretch Fit" },
    ],
    removables: [],
    addons: [],
  },
];

export const useSystemStore = create(
  persist(
    (set, get) => ({
      language: "mn", // 'mn' | 'en'
      setLanguage: (lang) => set({ language: lang }),
      toggleLanguage: () =>
        set((state) => ({ language: state.language === "mn" ? "en" : "mn" })),

      theme: "dark", // 'dark' | 'light'
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),

      currentRole: "customer",
      setRole: (role) => set({ currentRole: role }),

      settings: {
        isPreorderActive: true,
        truckLocation: {
          lat: "47.9188",
          lng: "106.9176",
          addressName: {
            mn: "Энхтайвны өргөн чөлөө ба Олимпын гудамж — 4-р зогсоол",
            en: "Peace Avenue & Olympic St — Bay #4",
          },
          sector: {
            mn: "1-р бүс, Төв талбайн зогсоол",
            en: "Zone 1 Rapid Pickup",
          },
          hours: "02:00 AM",
          distanceKm: "1.2",
        },
        isWithinJukeboxRange: true,
        lastGeofenceAlertAt: null,
      },

      togglePreorder: () =>
        set((state) => ({
          settings: {
            ...state.settings,
            isPreorderActive: !state.settings.isPreorderActive,
          },
        })),

      toggleJukeboxProximity: () =>
        set((state) => ({
          settings: {
            ...state.settings,
            isWithinJukeboxRange: !state.settings.isWithinJukeboxRange,
          },
        })),

      updateTruckLocation: (lat, lng, addressMn, addressEn) =>
        set((state) => ({
          settings: {
            ...state.settings,
            truckLocation: {
              ...state.settings.truckLocation,
              lat,
              lng,
              addressName: {
                mn: addressMn || state.settings.truckLocation.addressName.mn,
                en:
                  addressEn ||
                  addressMn ||
                  state.settings.truckLocation.addressName.en,
              },
            },
            lastGeofenceAlertAt: new Date().toLocaleTimeString(),
          },
        })),

      // LIVE AUCTION STATE (Эхлэх үнийг Админ оруулна, хэрэглэгч түүнээс дээш үнэ нэмнэ)
      auction: {
        itemTitle: {
          mn: "Харли '88 Кастом Савхин Хүрэм",
          en: "Harley '88 Custom Heritage Leather",
        },
        startingBidMnt: 1200000, // Админы оруулсан эхлэх үнэ
        currentBidMnt: 1450000, // Одоогийн хамгийн өндөр санал
        minIncrementMnt: 50000, // Доод өсгөх алхам
        savedCard: null, // { holderName, last4, expiry, phone }
        bids: [
          {
            id: "bid-3",
            bidder: "@Tengis_UB",
            amountMnt: 1450000,
            cardLast4: "8841",
            time: "22:14",
          },
          {
            id: "bid-2",
            bidder: "@Batbold",
            amountMnt: 1350000,
            cardLast4: "3910",
            time: "21:48",
          },
          {
            id: "bid-1",
            bidder: "@Anand_MC",
            amountMnt: 1250000,
            cardLast4: "5512",
            time: "20:30",
          },
        ],
      },

      // Админ самбараас дуудлага худалдааны эхлэх үнийг гараар оруулах / шинэчлэх
      configureAuction: ({
        startingBidMnt,
        minIncrementMnt,
        titleMn,
        titleEn,
      }) => {
        const startVal = Math.max(10000, Number(startingBidMnt) || 1000000);
        const stepVal = Math.max(5000, Number(minIncrementMnt) || 50000);
        set((state) => ({
          auction: {
            ...state.auction,
            itemTitle: {
              mn: titleMn?.trim() || state.auction.itemTitle.mn,
              en:
                titleEn?.trim() ||
                titleMn?.trim() ||
                state.auction.itemTitle.en,
            },
            startingBidMnt: startVal,
            currentBidMnt: startVal,
            minIncrementMnt: stepVal,
            bids: [], // Шинэ эхлэх үнэ тохируулсан тул саналын түүх шинээр эхэлнэ
          },
        }));
      },

      // Хэрэглэгч үнэ нэмж дуудлага худалдаанд оролцох
      placeAuctionBid: ({
        amountMnt,
        bidderName,
        phone,
        cardNumber,
        expiry,
      }) => {
        const { startingBidMnt, currentBidMnt, minIncrementMnt, bids } =
          get().auction;
        const bidAmount = Number(amountMnt);
        const minAllowed =
          bids.length === 0 ? startingBidMnt : currentBidMnt + minIncrementMnt;

        if (bidAmount < minAllowed) {
          return { ok: false, reason: "low_bid" };
        }

        const cleanDigits = String(cardNumber || "").replace(/\D/g, "");
        const last4 =
          cleanDigits.length >= 4
            ? cleanDigits.slice(-4)
            : get().auction.savedCard?.last4 || "4242";

        const formattedBidder = bidderName.trim().startsWith("@")
          ? bidderName.trim()
          : `@${bidderName.trim()}`;

        const nowTime = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });

        const newBid = {
          id: `bid-${Date.now()}`,
          bidder: formattedBidder,
          amountMnt: bidAmount,
          cardLast4: last4,
          time: nowTime,
        };

        set((state) => ({
          auction: {
            ...state.auction,
            currentBidMnt: bidAmount,
            savedCard: {
              holderName: bidderName.trim(),
              last4,
              expiry: expiry || state.auction.savedCard?.expiry || "08/29",
              phone: phone || state.auction.savedCard?.phone || "",
            },
            bids: [newBid, ...state.auction.bids],
          },
        }));

        return { ok: true, bid: newBid };
      },

      dailyNews: {
        mongolia: {
          year: "1924",
          headline: {
            mn: "Талын өртөөний анхны мотоциклтой шуудангийн туршилт эхэлжээ.",
            en: "First postal motorbike courier service tested across harsh nomadic steppe corridors.",
          },
          content: {
            mn: "Радио холбоо нэвтрэхээс өмнө тусгай тоноглосон мотоциклтой элч нар өвлийн -30 хэмийн хүйтэнд Улаанбаатар, Алтанбулагийн хооронд 48 цагийн дотор шуурхай мэдээ хүргэдэг байв.",
            en: "Before regional radio beacons, experimental single-cylinder dispatch motorcycles ran urgent seasonal climate logs between mountain stations in -30°C winter conditions.",
          },
          isCustom: false,
        },
        world: {
          year: "1969",
          headline: {
            mn: "Алдарт 'Easy Rider' кино дэлгэцнээ гарч чөлөөт аяллын соёлыг эхлүүлэв.",
            en: "The classic motorcycle film Easy Rider premiers in New York.",
          },
          content: {
            mn: "1969 онд Нью-Йорк хотноо нээлтээ хийсэн энэхүү бүтээл нь чоппер загварын мотоцикл болон задгай замын эрх чөлөөний соёлыг дэлхий дахинд түгээсэн түүхэн үйл явдал болжээ.",
            en: "Premiering in 1969, it transformed chopper touring and open-highway freedom into a global subcultural phenomenon.",
          },
          isCustom: false,
        },
      },

      updateDailyNews: (category, contentMn, contentEn) =>
        set((state) => ({
          dailyNews: {
            ...state.dailyNews,
            [category]: {
              ...state.dailyNews[category],
              content: {
                mn: contentMn || state.dailyNews[category].content.mn,
                en:
                  contentEn ||
                  contentMn ||
                  state.dailyNews[category].content.en,
              },
              isCustom: true,
            },
          },
        })),

      products: INITIAL_PRODUCTS,

      addProduct: (newProduct) =>
        set((state) => ({
          products: [
            {
              id: `${newProduct.type}-${Date.now()}`,
              sku: `RS-${newProduct.type.toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`,
              type: newProduct.type,
              category: newProduct.type === "food" ? "burgers" : "tees",
              isFeaturedCombo: false,
              name: {
                mn: newProduct.name,
                en: newProduct.nameEn || newProduct.name,
              },
              description: {
                mn: newProduct.description || "Өнөөдрийн шинэ цэс",
                en: newProduct.descriptionEn || "Today's fresh addition",
              },
              metaTag: { mn: "ШИНЭ ЦЭС", en: "FRESH DROP" },
              badge: { mn: "ШИНЭ", en: "NEW" },
              priceMnt: Number(newProduct.price),
              priceUsd: Number((Number(newProduct.price) / 3410).toFixed(2)),
              image:
                newProduct.image ||
                "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80",
              isAvailableToday: true,
              isTodaySpecial: Boolean(newProduct.isTodaySpecial),
              ingredients: [],
              removables: [],
              addons: [],
            },
            ...state.products,
          ],
        })),

      deleteProduct: (id) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        })),

      toggleProductToday: (id) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, isAvailableToday: !p.isAvailableToday } : p,
          ),
        })),

      toggleTodaySpecial: (id) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, isTodaySpecial: !p.isTodaySpecial } : p,
          ),
        })),

      orders: [],
      ticketCounter: 43,

      createOrder: ({ items, customerPhone, isPreorder, pickupTime }) => {
        const ticketNumber = `#${String(get().ticketCounter).padStart(3, "0")}`;
        const foodItems = items.filter((i) => i.type === "food");
        const merchItems = items.filter((i) => i.type === "merch");

        const newOrder = {
          id: `ord-${Date.now()}`,
          ticketNumber,
          customerPhone,
          items,
          foodItems,
          merchItems,
          totalAmount: items.reduce((sum, i) => sum + i.priceMnt * i.qty, 0),
          isPreorder,
          pickupTime: isPreorder ? pickupTime : "Live",
          printStatus:
            foodItems.length === 0
              ? "none"
              : isPreorder
                ? "queued_15m"
                : "printed",
          orderStatus: "preparing",
          createdAt: new Date().toLocaleTimeString(),
        };

        set((state) => ({
          orders: [newOrder, ...state.orders],
          ticketCounter: state.ticketCounter + 1,
        }));

        return newOrder;
      },

      markOrderReady: (orderId) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, orderStatus: "ready" } : o,
          ),
        })),

      completeOrderManualOverride: (orderId) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  orderStatus: "completed",
                  printStatus:
                    o.printStatus === "queued_15m"
                      ? "cancelled"
                      : o.printStatus,
                }
              : o,
          ),
        })),

      jukeboxQueue: [
        {
          id: "tr-1",
          title: "Yuve Yuve Yu (Biker Remix)",
          artist: "The HU • Throttle Overdrive Edit",
          requestedBy: "@Muba",
          ticket: "#042",
        },
        {
          id: "tr-2",
          title: "Nightcall",
          artist: "Kavinsky",
          requestedBy: "@Saraa",
          ticket: "#039",
        },
      ],
      addTrackToJukebox: (title, requestedBy) =>
        set((state) => ({
          jukeboxQueue: [
            {
              id: `tr-${Date.now()}`,
              title,
              artist: "Rider Queue",
              requestedBy: requestedBy || "@Rider",
              ticket: "#043",
            },
            ...state.jukeboxQueue,
          ],
        })),
    }),
    { name: "riders-stop-storage-v8" },
  ),
);
