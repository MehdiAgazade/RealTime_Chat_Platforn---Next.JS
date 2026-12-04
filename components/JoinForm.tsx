"use client";

import { useEffect, useState } from "react";
import { cleanName } from "@/lib/types";

export default function JoinForm({ onJoin }: { onJoin: (name: string) => void }) {
  const [name, setName] = useState("");

  // localStorage yalnız brauzerdə mövcuddur, ona görə hydration-dan sonra oxuyuruq
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sohbet:name");
      if (saved) setName(saved);
    } catch {}
  }, []);

  const submit = () => {
    const clean = cleanName(name);
    if (!clean) return;
    try {
      localStorage.setItem("sohbet:name", clean);
    } catch {}
    onJoin(clean);
  };

  return (
    <main className="join">
      <div className="join-card">
        <h1>Söhbət</h1>
        <p>Otaqlara qoşul, mesajlar anında çatsın. Qeydiyyat tələb olunmur.</p>
        <label htmlFor="name">Adın</label>
        <input
          id="name"
          value={name}
          maxLength={20}
          autoFocus
          placeholder="məsələn, Aysel"
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        <button onClick={submit} disabled={!cleanName(name)}>
          Söhbətə qoşul
        </button>
      </div>
    </main>
  );
}
