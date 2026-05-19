"use client";

import { useState } from "react";

import { api } from "@/lib/api";

type LoginFormProps = {
  onSuccess?: () => void;
};

type LoginResponse = {
  access: string;
  refresh?: string;
  username: string;
  email: string;
  is_superuser: boolean;
};

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await api.post<LoginResponse>("/auth/", {
        username: email,
        password,
      });

      window.localStorage.setItem("accessToken", response.data.access);
      window.localStorage.setItem("refreshToken", response.data.refresh ?? "");
      window.localStorage.setItem("username", response.data.username);
      window.localStorage.setItem("isSuperuser", String(response.data.is_superuser));
      window.dispatchEvent(new Event("auth-change"));
      onSuccess?.();
    } catch {
      setError("Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/40">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-400">
          Authentication
        </p>
        <h3 className="mt-2 text-2xl font-semibold text-white">Login</h3>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Use your credentials to access the dashboard.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-200">Email or Username</span>
          <input
            type="text"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400"
            placeholder="you@example.com"
            autoComplete="username"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-200">Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400"
            placeholder="••••••••"
            autoComplete="current-password"
          />
        </label>

        {error ? (
          <p className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-sky-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Login"}
        </button>
      </form>
    </div>
  );
}