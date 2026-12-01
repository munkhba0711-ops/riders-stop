const FALLBACK_MNG_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#1f2022"/>
      <circle cx="100" cy="85" r="36" fill="#ff5708" fill-opacity="0.18"/>
      <text x="100" y="92" font-family="sans-serif" font-size="22" font-weight="bold" fill="#ff5708" text-anchor="middle">МН</text>
      <text x="100" y="135" font-family="monospace" font-size="11" fill="#b8b3b0" text-anchor="middle">МОНГОЛЫН ТҮҮХ</text>
    </svg>`,
  );

const FALLBACK_WLD_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#1f2022"/>
      <circle cx="100" cy="85" r="36" fill="#4edea3" fill-opacity="0.18"/>
      <text x="100" y="92" font-family="sans-serif" font-size="20" font-weight="bold" fill="#4edea3" text-anchor="middle">WORLD</text>
      <text x="100" y="135" font-family="monospace" font-size="11" fill="#b8b3b0" text-anchor="middle">ON THIS DAY</text>
    </svg>`,
  );

// 1. Open-Meteo API-аас тухайн байршлын бодит цаг агаарыг татах
export async function fetchLiveWeather(lat, lng) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather fetch failed");
    const data = await res.json();
    const cw = data.current_weather;

    return {
      temp: Math.round(cw.temperature),
      windspeed: cw.windspeed,
      condition: mapWeatherCode(cw.weathercode),
    };
  } catch (err) {
    console.error("Weather API error:", err);
    return null;
  }
}

function mapWeatherCode(code) {
  if (code === 0) return { mn: "ЦЭЛМЭГ", en: "CLEAR" };
  if ([1, 2, 3].includes(code)) return { mn: "ҮҮЛЭРХЭГ", en: "CLOUDY" };
  if ([45, 48].includes(code)) return { mn: "МАНАНТАЙ", en: "FOG" };
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code))
    return { mn: "БОРООТОЙ", en: "RAIN" };
  if ([71, 73, 75, 77, 85, 86].includes(code))
    return { mn: "ЦАСТАЙ", en: "SNOW" };
  if ([95, 96, 99].includes(code)) return { mn: "АЯНГАТАЙ", en: "STORM" };
  return { mn: "ТОГТУУН", en: "FAIR" };
}

// 2. Автомат орчуулгын функц (MyMemory API + Cache)
async function autoTranslate(text, fromLang, toLang) {
  if (!text || fromLang === toLang) return text;

  const cacheKey = `rs_tr2_${fromLang}_${toLang}_${text.slice(0, 60)}`;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) return cached;
  } catch {
    // ignore storage errors
  }

  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      text.slice(0, 450),
    )}&langpair=${fromLang}|${toLang}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const translated = data?.responseData?.translatedText;
      if (
        translated &&
        data.responseStatus === 200 &&
        !translated.toUpperCase().includes("MYMEMORY WARNING")
      ) {
        try {
          localStorage.setItem(cacheKey, translated);
        } catch {
          // ignore
        }
        return translated;
      }
    }
  } catch (err) {
    console.warn("Translation fallback triggered:", err);
  }

  return text;
}

// Монголтой хамааралтай эсэхийг хатуу шалгах шүүлтүүр
const MONGOLIA_KEYWORD_REGEX =
  /монгол|улаанбаатар|нийслэл хүрээ|их хүрээ|богд|сүхбаатар|чойбалсан|чингис|халх|ойрад|буриад|өвөр монгол|эрдэнэт|дархан|ховд|завхан|хөвсгөл|архангай|өмнөговь|дорнод|сэлэнгэ|төв аймаг|mongol|mongolia|ulaanbaatar|urga|bogd|sukhbaatar|choibalsan|chinggis|genghis|khalkh|karakorum/i;

// 3. Яг өнөөдрийн огноо (12/1 -> маргааш 12/2 гэх мэт автоматаар) дээрх
//    МОНГОЛ (зөвхөн Монголтой хамаатай) болон ДЭЛХИЙН 3 үйл явдлыг ЗУРАГТАЙ татах
export async function fetchOnThisDayNews() {
  const now = new Date();
  const monthNum = now.getMonth() + 1;
  const dayNum = now.getDate();
  const mm = String(monthNum).padStart(2, "0");
  const dd = String(dayNum).padStart(2, "0");
  const exactDateLabel = `${now.getFullYear()}.${mm}.${dd} (${monthNum}/${dayNum})`;

  const monthNamesEn = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const enMonthName = monthNamesEn[now.getMonth()];
  const enDateTitle = `${enMonthName} ${dayNum}`;
  const mnDatePhrase = `${monthNum} сарын ${dayNum}`;

  // Яг тухайн өдрийн тоог баталгаажуулах regex (жишээ нь 12 сарын 1-ийг 12 сарын 11, 18-тай холихгүй)
  const exactMnDateRegex = new RegExp(
    `(^|\\D)${monthNum}\\s*(дугаар|-р)?\\s*сарын\\s*${dayNum}(\\D|$)`,
  );
  const exactEnDateRegex = new RegExp(
    `(\\b${enMonthName}\\s+${dayNum}\\b|\\b${dayNum}\\s+${enMonthName}\\b)`,
    "i",
  );

  // =========================================================================
  // A. МОНГОЛ ТАБ: ЗӨВХӨН МОНГОЛ УЛСТАЙ ХАМААРАЛТАЙ ТУХАЙН ӨДРИЙН ҮЙЛ ЯВДЛУУД
  // =========================================================================
  let mongoliaItems = [];
  const seenTitles = new Set();

  try {
    // 1) Монгол Wikipedia-аас яг тухайн өдөр + "Монгол" гэсэн түлхүүр үгтэй өгүүллүүдийг зурагтай нь хайх
    const mnSearchUrl = `https://mn.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      `"${mnDatePhrase}" Монгол`,
    )}&gsrlimit=12&prop=pageimages|extracts&piprop=thumbnail&pithumbsize=500&exintro=1&explaintext=1&exsentences=3&format=json&origin=*`;

    const mnRes = await fetch(mnSearchUrl);
    if (mnRes.ok) {
      const mnData = await mnRes.json();
      const pages = Object.values(mnData?.query?.pages || {});

      const validMnPages = pages.filter((p) => {
        if (!p.title || !p.extract) return false;
        if (p.title.includes("сарын")) return false;
        const combined = `${p.title} ${p.extract}`;
        return (
          MONGOLIA_KEYWORD_REGEX.test(combined) &&
          exactMnDateRegex.test(combined)
        );
      });

      // Зурагтайг нь эхэнд эрэмбэлнэ
      validMnPages.sort(
        (a, b) => (b.thumbnail ? 1 : 0) - (a.thumbnail ? 1 : 0),
      );

      for (const p of validMnPages) {
        if (mongoliaItems.length >= 3) break;
        if (seenTitles.has(p.title.toLowerCase())) continue;
        seenTitles.add(p.title.toLowerCase());

        const yearMatch = p.extract.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/);
        const yr = yearMatch ? yearMatch[1] : `${monthNum}/${dayNum}`;
        const summaryMn = `${p.title} — ${p.extract}`;
        const summaryEn = await autoTranslate(summaryMn, "mn", "en");

        mongoliaItems.push({
          id: `mng-mn-${mm}-${dd}-${mongoliaItems.length}`,
          year: `${monthNum}/${dayNum} • ${yr} он`,
          yearEn: `${monthNum}/${dayNum} • ${yr}`,
          textMn: summaryMn,
          textEn: summaryEn,
          image: p.thumbnail?.source || FALLBACK_MNG_IMG,
          fallbackImage: FALLBACK_MNG_IMG,
          url: `https://mn.wikipedia.org/wiki/${encodeURIComponent(p.title)}`,
        });
      }
    }

    // 2) Хэрэв 3 хүрээгүй бол Англи Wikipedia-ийн яг тухайн өдрийн ("December 1" + Mongolia) үйл явдлуудаас нөхөж авна
    if (mongoliaItems.length < 3) {
      const enMngSearchUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        `"${enDateTitle}" Mongolia`,
      )}&gsrlimit=12&prop=pageimages|extracts&piprop=thumbnail&pithumbsize=500&exintro=1&explaintext=1&exsentences=2&format=json&origin=*`;

      const enMngRes = await fetch(enMngSearchUrl);
      if (enMngRes.ok) {
        const enMngData = await enMngRes.json();
        const pages = Object.values(enMngData?.query?.pages || {});

        const validEnPages = pages.filter((p) => {
          if (!p.title || !p.extract) return false;
          if (
            /^December|^January|^February|^March|^April|^May|^June|^July|^August|^September|^October|^November/i.test(
              p.title,
            )
          ) {
            return false;
          }
          const combined = `${p.title} ${p.extract}`;
          return (
            MONGOLIA_KEYWORD_REGEX.test(combined) &&
            exactEnDateRegex.test(combined)
          );
        });

        validEnPages.sort(
          (a, b) => (b.thumbnail ? 1 : 0) - (a.thumbnail ? 1 : 0),
        );

        for (const p of validEnPages) {
          if (mongoliaItems.length >= 3) break;
          if (seenTitles.has(p.title.toLowerCase())) continue;
          seenTitles.add(p.title.toLowerCase());

          const yearMatch = p.extract.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/);
          const yr = yearMatch ? yearMatch[1] : `${monthNum}/${dayNum}`;
          const summaryEn = `${p.title} — ${p.extract}`;
          const summaryMn = await autoTranslate(summaryEn, "en", "mn");

          mongoliaItems.push({
            id: `mng-en-${mm}-${dd}-${mongoliaItems.length}`,
            year: `${monthNum}/${dayNum} • ${yr} он`,
            yearEn: `${monthNum}/${dayNum} • ${yr}`,
            textMn: summaryMn,
            textEn: summaryEn,
            image: p.thumbnail?.source || FALLBACK_MNG_IMG,
            fallbackImage: FALLBACK_MNG_IMG,
            url: `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title)}`,
          });
        }
      }
    }
  } catch (e) {
    console.error("Mongolia OnThisDay fetch error:", e);
  }

  // =========================================================================
  // B. ДЭЛХИЙ (GLOBAL) ТАБ: ДЭЛХИЙ ДАХИНД ТУХАЙН ӨДӨР БОЛСОН 3 ҮЙЛ ЯВДАЛ
  // =========================================================================
  let worldItems = [];
  try {
    const worldRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/${mm}/${dd}`,
    );
    if (worldRes.ok) {
      const worldData = await worldRes.json();
      const allEvents = worldData.events || [];

      // Зурагтай дэлхийн үйл явдлуудыг сонгоно
      const withImages = allEvents.filter((ev) =>
        ev.pages?.some((p) => p.thumbnail?.source),
      );
      const selected = (withImages.length >= 3 ? withImages : allEvents).slice(
        0,
        3,
      );

      worldItems = await Promise.all(
        selected.map(async (ev, idx) => {
          const pageWithImg =
            ev.pages?.find((p) => p.thumbnail?.source) || ev.pages?.[0];
          const textMn = await autoTranslate(ev.text, "en", "mn");
          return {
            id: `wld-${mm}-${dd}-${idx}`,
            year: `${monthNum}/${dayNum} • ${ev.year} он`,
            yearEn: `${monthNum}/${dayNum} • ${ev.year}`,
            textEn: ev.text,
            textMn,
            image: pageWithImg?.thumbnail?.source || FALLBACK_WLD_IMG,
            fallbackImage: FALLBACK_WLD_IMG,
            url:
              pageWithImg?.content_urls?.desktop?.page ||
              `https://en.wikipedia.org/wiki/${encodeURIComponent(enDateTitle)}`,
          };
        }),
      );
    }
  } catch (e) {
    console.error("World OnThisDay error:", e);
  }

  return {
    exactDateLabel,
    shortDate: `${monthNum}/${dayNum}`,
    worldItems,
    mongoliaItems,
  };
}
