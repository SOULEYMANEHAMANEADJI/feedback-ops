"use client";

import { useEffect, useState } from "react";

export function LogoutButton() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const syncAuth = () => setIsAuthenticated(Boolean(window.localStorage.getItem("accessToken")));

    queueMicrotask(syncAuth);
    window.addEventListener("auth-change", syncAuth);
    window.addEventListener("storage", syncAuth);

    return () => {
      window.removeEventListener("auth-change", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  const handleClick = () => {
    window.localStorage.removeItem("accessToken");
    window.dispatchEvent(new Event("auth-change"));
  };

  if (!isAuthenticated) {
    return <div className="h-11 w-11 rounded-full border border-white/10 bg-white/5 shadow-inner shadow-black/20" />;
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="rounded-full bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/20 transition hover:-translate-y-0.5 hover:bg-sky-400"
    >
      Déconnexion
    </button>
  );
}
