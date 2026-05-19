"use client";

import { useState } from "react";

import { api } from "@/lib/api";

type CreateFeedbackFormProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
};

type CreateFeedbackPayload = {
  title: string;
  description: string;
  status: string;
  priority_score: number;
};

const defaultForm: CreateFeedbackPayload = {
  title: "",
  description: "",
  status: "new",
  priority_score: 0,
};

export function CreateFeedbackForm({ isOpen, onClose, onCreated }: CreateFeedbackFormProps) {
  const [form, setForm] = useState<CreateFeedbackPayload>(defaultForm);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isQuotaError, setIsQuotaError] = useState(false);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setIsQuotaError(false);

    try {
      await api.post("/feedbacks/", form);
      onCreated();
      onClose();
    } catch (err: unknown) {
      const axiosError = err as { response?: { status?: number; data?: { detail?: string } } };
      const status = axiosError?.response?.status;
      const detail = axiosError?.response?.data?.detail;

      if (status === 429) {
        setIsQuotaError(true);
        setError(detail ?? "Vous avez atteint la limite de votre plan.");
      } else {
        const errorMessage =
          typeof err === "object" &&
          err !== null &&
          "response" in err &&
          typeof (err as { response?: unknown }).response === "object" &&
          (err as { response?: { data?: unknown } }).response?.data &&
          typeof (err as { response?: { data?: { detail?: unknown } } }).response?.data?.detail ===
            "string"
            ? (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
            : "Impossible de créer le feedback.";
        setError(errorMessage ?? "Impossible de créer le feedback.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur-sm [color-scheme:dark]">
      <div className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-slate-950 p-6 shadow-2xl shadow-black/50 md:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-400">
              Nouveau feedback
            </p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white">
              Créer un feedback
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
          >
            Fermer
          </button>
        </div>

        <form className="grid gap-4" onSubmit={handleSubmit}>
          <label className="grid gap-2">
            <span className="text-sm font-medium text-slate-200">Titre</span>
            <input
              type="text"
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400"
            />
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-medium text-slate-200">Description</span>
            <textarea
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
              className="min-h-36 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400"
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-200">Statut</span>
              <select
                value={form.status}
                onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
                className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-sky-400"
              >
                <option value="new">New</option>
                <option value="in_review">In review</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-200">Score de priorité</span>
              <input
                type="number"
                min={0}
                value={form.priority_score}
                onChange={(event) =>
                  setForm((current) => ({ ...current, priority_score: Number(event.target.value) }))
                }
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-sky-400"
              />
            </label>
          </div>

          {isQuotaError && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-center">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/20 mx-auto">
                <svg
                  className="h-5 w-5 text-amber-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                  />
                </svg>
              </div>
              <p className="mb-4 text-sm text-amber-200">{error}</p>
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-500/30 transition hover:-translate-y-0.5 hover:from-amber-400 hover:to-orange-400"
              >
                <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                  />
                </svg>
                Upgrade Plan
              </button>
            </div>
          )}

          {error && !isQuotaError && (
            <p className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </p>
          )}

          {isLoading && (
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-500 border-t-sky-400" />
              <span className="animate-pulse">Chargement...</span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isLoading || isQuotaError}
              className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/20 transition hover:-translate-y-0.5 hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Création..." : "Créer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}