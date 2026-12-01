import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSystemStore } from "../store/useSystemStore";

export default function LoginPage() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const setRole = useSystemStore((s) => s.setRole);
  const navigate = useNavigate();

  // Жишээ PIN кодууд: POS = 1111, Admin = 9999
  const handleLogin = (e) => {
    e.preventDefault();
    if (pin === "1111") {
      setRole("pos");
      navigate("/pos");
    } else if (pin === "9999") {
      setRole("admin");
      navigate("/admin");
    } else {
      setError("Буруу PIN код! (Туршилт: POS = 1111, Admin = 9999)");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex items-center justify-center p-4">
      <form
        onSubmit={handleLogin}
        className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl w-full max-w-sm space-y-4"
      >
        <h2 className="text-xl font-bold text-orange-500">Системд нэвтрэх</h2>
        <p className="text-xs text-neutral-400">
          POS (1111) эсвэл Админ (9999) эрхийн код оруулна уу.
        </p>
        <input
          type="password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="PIN код..."
          className="w-full bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-white"
        />
        {error && <p className="text-xs text-rose-400">{error}</p>}
        <button
          type="submit"
          className="w-full bg-orange-500 hover:bg-orange-600 text-black font-bold py-3 rounded-xl"
        >
          Нэвтрэх
        </button>
        <button
          type="button"
          onClick={() => {
            setRole("customer");
            navigate("/");
          }}
          className="w-full text-xs text-neutral-400 hover:text-white pt-1"
        >
          ← Хэрэглэгчийн хуудас руу буцах
        </button>
      </form>
    </div>
  );
}
