"use client";

import { useEffect, useState } from "react";

import { FeedbackList } from "@/components/FeedbackList";
import { LoginForm } from "@/components/LoginForm";
import { LogoutButton } from "@/components/LogoutButton";

function SidebarItem({
  icon,
  label,
  active = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-all duration-200 ${
        active
          ? "bg-gradient-to-r from-sky-500/20 to-cyan-500/10 border border-sky-500/30 text-white"
          : "border border-transparent text-slate-400 hover:bg-white/5 hover:text-white"
      }`}
    >
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors duration-200 ${
        active ? "bg-sky-500/20 text-sky-400" : "bg-white/5 text-slate-400 group-hover:bg-white/10 group-hover:text-sky-300"
      }`}>
        {icon}
      </span>
      <span className="text-sm font-medium tracking-wide">{label}</span>
    </button>
  );
}

function UserMenu({
  username,
  isAdmin,
}: {
  username: string;
  isAdmin: boolean;
}) {
  const initials = username.slice(0, 2).toUpperCase();

  return (
    <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-4 shadow-xl shadow-black/20">
      <div className="flex items-center gap-3">
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-base font-bold ring-2 ${
          isAdmin
            ? "bg-gradient-to-br from-amber-500/20 to-orange-500/20 text-amber-400 ring-amber-500/30"
            : "bg-gradient-to-br from-sky-500/20 to-cyan-500/20 text-sky-400 ring-sky-500/30"
        }`}>
          {initials}
        </div>
        <div>
          <p className="font-semibold tracking-wide text-white">{username}</p>
          <p className="text-xs text-slate-400">
            {isAdmin ? "Administrateur" : "Membre"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [currentPage, setCurrentPage] = useState<"dashboard" | "feedbacks" | "stats">("dashboard");
  const [userData, setUserData] = useState<{ username: string; isSuperuser: boolean } | null>(null);

  useEffect(() => {
    const syncAuth = () => {
      const token = window.localStorage.getItem("accessToken");
      const username = window.localStorage.getItem("username");
      const isSuperuser = window.localStorage.getItem("isSuperuser") === "true";
      setIsAuthenticated(Boolean(token));
      if (username) {
        setUserData({ username, isSuperuser: Boolean(isSuperuser) });
      }
    };

    queueMicrotask(syncAuth);
    window.addEventListener("auth-change", syncAuth);
    window.addEventListener("storage", syncAuth);

    return () => {
      window.removeEventListener("auth-change", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("username");
    localStorage.removeItem("isSuperuser");
    setIsAuthenticated(false);
    setUserData(null);
  };

  if (isAuthenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-sky-500" />
          <p className="text-sm font-medium text-slate-400">Chargement...</p>
        </div>
      </div>
    );
  }

  return isAuthenticated ? (
    <div className="mx-auto flex min-h-screen max-w-[1800px] bg-slate-950">
      <aside className="hidden w-72 shrink-0 border-r border-white/5 bg-slate-950/50 backdrop-blur-xl md:flex md:flex-col">
        <div className="p-6">
          <div className="mb-8 rounded-2xl border border-white/10 bg-gradient-to-br from-sky-500/10 via-transparent to-cyan-500/10 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-400 shadow-lg shadow-sky-500/30">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-white">Feedback Ops</h1>
                <p className="text-xs text-slate-400">Gestion des feedbacks</p>
              </div>
            </div>
          </div>

          <nav className="space-y-1.5">
            <SidebarItem
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              }
              label="Dashboard"
              active={currentPage === "dashboard"}
              onClick={() => setCurrentPage("dashboard")}
            />
            <SidebarItem
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              }
              label="Feedbacks"
              active={currentPage === "feedbacks"}
              onClick={() => setCurrentPage("feedbacks")}
            />
            {userData?.isSuperuser && (
              <SidebarItem
                icon={
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                }
                label="Statistiques"
                active={currentPage === "stats"}
                onClick={() => setCurrentPage("stats")}
              />
            )}
          </nav>
        </div>

        <div className="mt-auto p-6">
          {userData && <UserMenu username={userData.username} isAdmin={userData.isSuperuser} />}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Déconnexion
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-white/5 bg-slate-950/50 px-6 py-4 backdrop-blur-md md:px-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {currentPage === "dashboard" && "Vue d'ensemble"}
              {currentPage === "feedbacks" && "Gestion"}
              {currentPage === "stats" && "Administration"}
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-white">
              {currentPage === "dashboard" && "Tableau de bord"}
              {currentPage === "feedbacks" && "Liste des feedbacks"}
              {currentPage === "stats" && "Statistiques"}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-400">
              {userData?.username}
            </span>
          </div>
        </header>

        <main className="flex-1 px-6 py-8 md:px-8">
          {currentPage === "dashboard" && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <div className="group rounded-3xl border border-white/10 bg-gradient-to-br from-sky-500/10 to-transparent p-6 transition-all duration-300 hover:border-sky-500/30 hover:shadow-lg hover:shadow-sky-500/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-400">Total Feedbacks</p>
                    <p className="mt-2 text-3xl font-bold text-white">--</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/20">
                    <svg className="h-6 w-6 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="group rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-500/10 to-transparent p-6 transition-all duration-300 hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-400">Acceptés</p>
                    <p className="mt-2 text-3xl font-bold text-white">--</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20">
                    <svg className="h-6 w-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="group rounded-3xl border border-white/10 bg-gradient-to-br from-amber-500/10 to-transparent p-6 transition-all duration-300 hover:border-amber-500/30 hover:shadow-lg hover:shadow-amber-500/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-400">En attente</p>
                    <p className="mt-2 text-3xl font-bold text-white">--</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/20">
                    <svg className="h-6 w-6 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentPage === "feedbacks" && (
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-6 shadow-2xl shadow-black/20 backdrop-blur md:p-8">
              <FeedbackList />
            </div>
          )}

          {currentPage === "stats" && userData?.isSuperuser && (
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-6 shadow-2xl shadow-black/20 backdrop-blur md:p-8">
              <div className="text-center text-slate-400">
                <svg className="mx-auto h-16 w-16 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p className="mt-4 text-lg font-medium">Module statistiques</p>
                <p className="mt-2 text-sm">Bientôt disponible - graphiques, exports, etc.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  ) : (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-400 shadow-lg shadow-sky-500/30">
            <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Feedback Ops</h1>
          <p className="mt-2 text-sm text-slate-400">Connectez-vous pour continuer</p>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-6 shadow-2xl shadow-black/20 backdrop-blur md:p-8">
          <LoginForm onSuccess={() => {
            setIsAuthenticated(true);
            const username = window.localStorage.getItem("username");
            const isSuperuser = window.localStorage.getItem("isSuperuser") === "true";
            if (username) {
              setUserData({ username, isSuperuser: Boolean(isSuperuser) });
            }
          }} />
        </div>
      </div>
    </div>
  );
}