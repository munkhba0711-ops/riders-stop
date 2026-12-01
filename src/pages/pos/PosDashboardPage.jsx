import { useState } from "react";
import { useSystemStore } from "../../store/useSystemStore";

export default function PosDashboardPage() {
  const {
    settings,
    updateTruckLocation,
    orders,
    markOrderReady,
    completeOrderManualOverride,
  } = useSystemStore();
  const [newAddress, setNewAddress] = useState(
    settings.truckLocation.addressName,
  );

  const handleSaveLocation = () => {
    updateTruckLocation(47.9212, 106.9155, newAddress);
    alert(
      "Байршил шинэчлэгдэж, 3км радиус доторх хэрэглэгчдэд Geofence мэдэгдэл илгээгдлээ!",
    );
  };

  return (
    <div className="space-y-6">
      {/* Байршил шинэчлэх удирдлага */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-wrap gap-3 items-center justify-between">
        <div className="flex-1 min-w-[240px]">
          <label className="text-xs text-slate-400 block mb-1">
            Явуулын машины одоогийн зогсоол (Live Tracker):
          </label>
          <input
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <button
          onClick={handleSaveLocation}
          className="bg-orange-500 hover:bg-orange-600 text-black font-bold text-sm px-4 py-2.5 rounded-xl"
        >
          Байршил шинэчлэх + 3км Push илгээх
        </button>
      </div>

      {/* Захиалгын удирдлага (Хоол / Мерч ялгасан) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {orders.length === 0 && (
          <p className="text-slate-400 text-sm">
            Одоогоор орж ирсэн захиалга алга байна. Хэрэглэгчийн хэсгээс
            туршилтын захиалга өгч үзнэ үү.
          </p>
        )}
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3"
          >
            <div className="flex justify-between items-center">
              <span className="text-xl font-black text-orange-400">
                {order.ticketNumber}
              </span>
              <span className="text-xs bg-slate-800 px-2.5 py-1 rounded-full">
                Очиж авах: {order.pickupTime} • Принтер:{" "}
                <b>{order.printStatus}</b>
              </span>
            </div>

            {order.foodItems.length > 0 && (
              <div className="bg-slate-800/70 p-3 rounded-xl">
                <p className="text-xs text-amber-400 font-bold mb-1">
                  🍔 Гал тогоо (Thermal Printer):
                </p>
                {order.foodItems.map((f) => (
                  <p key={f.key} className="text-sm">
                    {f.name} × {f.qty}
                  </p>
                ))}
              </div>
            )}

            {order.merchItems.length > 0 && (
              <div className="bg-slate-800/70 p-3 rounded-xl">
                <p className="text-xs text-sky-400 font-bold mb-1">
                  👕 Касс (Мерч олголт):
                </p>
                {order.merchItems.map((m) => (
                  <p key={m.key} className="text-sm">
                    {m.name} × {m.qty}
                  </p>
                ))}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => markOrderReady(order.id)}
                className="flex-1 bg-sky-600 hover:bg-sky-500 text-xs font-bold py-2 rounded-lg"
              >
                Хоол бэлэн болсон
              </button>
              <button
                onClick={() => completeOrderManualOverride(order.id)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-xs font-bold py-2 rounded-lg"
              >
                Олгогдсон (Manual Override)
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
