"use client";

import { useEffect, useState } from "react";

import { FeedbackList } from "@/components/FeedbackList";
import { LoginForm } from "@/components/LoginForm";
import { LogoutButton } from "@/components/LogoutButton";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const syncAuth = () => {
      setIsAuthenticated(Boolean(window.localStorage.getItem("accessToken")));
    };

    queueMicrotask(syncAuth);
    window.addEventListener("auth-change", syncAuth);
    window.addEventListener("storage", syncAuth);

    return () => {
      window.removeEventListener("auth-change", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  if (isAuthenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 text-center">
        <p className="text-sm font-medium text-slate-300">Chargement...</p>
      </div>
    );
  }

  return isAuthenticated ? (
    <div className="mx-auto flex min-h-screen max-w-[1800px]">
      <aside className="hidden w-80 shrink-0 border-r border-white/10 bg-slate-950/75 px-6 py-8 backdrop-blur md:flex md:flex-col">
        <div className="mb-10 rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-sky-950/20">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-400">
            Feedback Ops
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">Workspace</h1>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Manage feedbacks, track priorities and keep the product loop tight.
          </p>
        </div>

        <nav className="space-y-2 text-sm font-medium text-slate-300">
          <a
            href="#dashboard"
            className="flex items-center rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-white transition hover:bg-white/10"
          >
            Dashboard
          </a>
          <a
            href="#feedbacks"
            className="flex items-center rounded-2xl px-4 py-3.5 transition hover:bg-white/10 hover:text-white"
          >
            Feedbacks
          </a>
        </nav>

        <div className="mt-auto rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-4 text-sm text-slate-300 shadow-xl shadow-black/20">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-sky-400/30 bg-slate-900 text-sm font-semibold text-white ring-2 ring-sky-400/15">
              A
            </div>
            <div>
              <p className="font-semibold tracking-wide text-white">Admin</p>
              <p className="text-xs text-slate-400">Connected workspace</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-white/10 bg-slate-950/70 px-6 py-4 backdrop-blur md:px-8">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Overview</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-white">Dashboard</h2>
          </div>

          <LogoutButton />
        </header>

        <main className="flex-1 px-6 py-8 md:px-8">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-sky-950/20 backdrop-blur md:p-8">
            <FeedbackList />
          </div>
        </main>
      </div>
    </div>
  ) : (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-sky-950/20 backdrop-blur md:p-8">
        <LoginForm onSuccess={() => setIsAuthenticated(true)} />
      </div>
    </div>
  );
}
