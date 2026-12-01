import { useState } from "react";
import { useSystemStore } from "../../store/useSystemStore";

export default function AdminCmsPage() {
  const {
    products,
    addProduct,
    deleteProduct,
    toggleProductToday,
    toggleTodaySpecial,
    dailyNews,
    updateDailyNews,
    auction,
    configureAuction,
  } = useSystemStore();

  // 1. Дуудлага худалдааны эхлэх үнэ тохируулах төлөв
  const [auctionTitleMn, setAuctionTitleMn] = useState(
    auction.itemTitle?.mn || "",
  );
  const [startingBidInput, setStartingBidInput] = useState(
    auction.startingBidMnt || 1200000,
  );
  const [minStepInput, setMinStepInput] = useState(
    auction.minIncrementMnt || 50000,
  );

  // 2. Шинэ хоол / мерч нэмэх төлөв
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [type, setType] = useState("food");
  const [isSpecial, setIsSpecial] = useState(true);

  // 3. Edutainment CMS төлөв
  const [mnNews, setMnNews] = useState(dailyNews.mongolia.content.mn);

  const handleSaveAuction = (e) => {
    e.preventDefault();
    configureAuction({
      startingBidMnt: Number(startingBidInput),
      minIncrementMnt: Number(minStepInput),
      titleMn: auctionTitleMn,
    });
    alert(
      `Дуудлага худалдааны эхлэх үнэ ₮${Number(startingBidInput).toLocaleString()} болж шинэчлэгдлээ!`,
    );
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name || !price) return;
    addProduct({
      name,
      price: Number(price),
      type,
      isTodaySpecial: isSpecial,
      description: "Өнөөдрийн шинэ цэс",
    });
    setName("");
    setPrice("");
  };

  return (
    <div className="space-y-8">
      {/* 1. ДУУДЛАГА ХУДАЛДААНЫ ЭХЛЭХ ҮНЭ ТОХИРУУЛАХ (LIVE AUCTION SETUP) */}
      <form
        onSubmit={handleSaveAuction}
        className="bg-zinc-900 border border-orange-500/40 p-5 rounded-2xl space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-orange-400">
              🔨 Дуудлага худалдааны эхлэх үнэ тохируулах (Live Auction)
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Энд оруулсан эхлэх үнэ хэрэглэгчийн &quot;Хоол &amp; Мерч&quot;
              хуудсанд шууд гарч, хэрэглэгчид түүнээс дээш үнэ нэмж оролцоно.
            </p>
          </div>
          <div className="text-right text-xs bg-zinc-800 px-3 py-2 rounded-xl">
            <span className="text-zinc-400 block">Одоогийн дээд санал:</span>
            <span className="text-emerald-400 font-bold text-sm">
              ₮{auction.currentBidMnt.toLocaleString()} ({auction.bids.length}{" "}
              санал)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2">
            <label className="text-xs text-zinc-400 block mb-1">
              Дуудлага худалдааны барааны нэр
            </label>
            <input
              type="text"
              value={auctionTitleMn}
              onChange={(e) => setAuctionTitleMn(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1">
              Эхлэх үнэ (₮)
            </label>
            <input
              type="number"
              min="10000"
              step="10000"
              required
              value={startingBidInput}
              onChange={(e) => setStartingBidInput(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm font-bold text-orange-400"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1">
              Нэмэх доод алхам (₮)
            </label>
            <input
              type="number"
              min="5000"
              step="5000"
              required
              value={minStepInput}
              onChange={(e) => setMinStepInput(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          style={{ backgroundColor: "#ff5708", color: "#ffffff" }}
          className="font-bold rounded-xl px-5 py-2.5 text-sm hover:opacity-95 transition-opacity"
        >
          Эхлэх үнэ хадгалах / Шинээр эхлүүлэх
        </button>
      </form>

      {/* 2. ШИНЭ ХООЛ / МЕРЧ НЭМЭХ */}
      <form
        onSubmit={handleAdd}
        className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl space-y-4"
      >
        <h2 className="text-lg font-bold text-orange-400">
          + Өдрийн цэсэнд шинэ бүтээгдэхүүн нэмэх
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Нэр (жнь: Special BBQ Burger)"
            className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
          />
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Үнэ (₮)"
            className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
          >
            <option value="food">Хоол (Food)</option>
            <option value="merch">Хувцас (Merch)</option>
          </select>
          <button
            type="submit"
            style={{ backgroundColor: "#ff5708", color: "#ffffff" }}
            className="font-bold rounded-xl py-2 text-sm"
          >
            Цэсэнд нэмэх
          </button>
        </div>
        <label className="flex items-center gap-2 text-xs text-zinc-300">
          <input
            type="checkbox"
            checked={isSpecial}
            onChange={(e) => setIsSpecial(e.target.checked)}
          />
          <span>&quot;Today&apos;s Special&quot; онцлох хэсэгт гаргах</span>
        </label>
      </form>

      {/* 3. БҮХ ЦЭСНИЙ ЖАГСААЛТ */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl space-y-3">
        <h2 className="text-lg font-bold">Өдрийн цэс ба Барааны удирдлага</h2>
        {products.map((p) => (
          <div
            key={p.id}
            className="flex flex-wrap items-center justify-between gap-3 bg-zinc-800/60 p-3 rounded-xl"
          >
            <div>
              <p className="font-bold">
                {p.name.mn}{" "}
                <span className="text-xs text-zinc-400">
                  ({p.priceMnt.toLocaleString()}₮)
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={() => toggleProductToday(p.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold ${
                  p.isAvailableToday
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-zinc-700 text-zinc-400"
                }`}
              >
                {p.isAvailableToday ? "Өнөөдөр гарна" : "Хаагдсан"}
              </button>
              <button
                onClick={() => toggleTodaySpecial(p.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold ${
                  p.isTodaySpecial
                    ? "bg-orange-500 text-white"
                    : "bg-zinc-700 text-zinc-300"
                }`}
              >
                🔥 Today&apos;s Special
              </button>
              <button
                onClick={() => deleteProduct(p.id)}
                className="px-2.5 py-1.5 rounded-lg bg-rose-600/20 text-rose-400"
              >
                Устгах
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 4. EDUTAINMENT CMS */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl space-y-3">
        <h2 className="text-lg font-bold">
          Edutainment CMS — &quot;Өнөөдөр түүхэнд (Монгол)&quot; засах
        </h2>
        <textarea
          rows={3}
          value={mnNews}
          onChange={(e) => setMnNews(e.target.value)}
          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 text-sm text-white"
        />
        <button
          onClick={() => {
            updateDailyNews("mongolia", mnNews, mnNews);
            alert("Шинэчлэгдлээ!");
          }}
          className="bg-sky-600 hover:bg-sky-500 text-xs font-bold px-4 py-2 rounded-lg text-white"
        >
          Мэдээлэл хадгалах (Custom Override)
        </button>
      </div>
    </div>
  );
}
