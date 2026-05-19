"use client";

import { useEffect, useState } from "react";

import { api } from "@/lib/api";
import { CreateFeedbackForm } from "@/components/CreateFeedbackForm";

type FeedbackItem = {
  id: number;
  title: string;
  status: string;
  priority_score: number;
  created_at: string;
};

type PaginatedResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: FeedbackItem[];
};

const statusStyles: Record<string, string> = {
  new: "border-sky-400/20 bg-sky-400/10 text-sky-200",
  in_review: "border-amber-400/20 bg-amber-400/10 text-amber-200",
  accepted: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  rejected: "border-rose-400/20 bg-rose-400/10 text-rose-200",
};

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

function getStatusClassName(status: string) {
  return statusStyles[status] ?? "border-white/10 bg-white/5 text-slate-200";
}

export function FeedbackList() {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [quotaError, setQuotaError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [planLimit, setPlanLimit] = useState<number | null>(null);
  const [planUsage, setPlanUsage] = useState(0);
  const pageSize = 20;

  const [statusFilter, setStatusFilter] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");

  const loadFeedbacks = async (pageNum: number = 1) => {
    setIsLoading(true);
    setError(null);
    setQuotaError(null);

    const params: Record<string, string | number> = { page: pageNum };
    if (statusFilter) params.status = statusFilter;
    if (searchQuery) params.search = searchQuery;

    try {
      const response = await api.get<PaginatedResponse>("/feedbacks/", {
        params,
      });

      const data = response.data;
      setItems(data.results ?? []);
      setTotalCount(data.count ?? 0);

      const limitHeader = response.headers["x-plan-limit"];
      const usageHeader = response.headers["x-plan-usage"];

      if (limitHeader && limitHeader !== "unlimited") {
        setPlanLimit(parseInt(limitHeader, 10));
      } else {
        setPlanLimit(null);
      }

      if (usageHeader) {
        setPlanUsage(parseInt(usageHeader, 10));
      }
    } catch (err: unknown) {
      const axiosError = err as { response?: { status?: number; data?: { detail?: string } } };
      const status = axiosError?.response?.status;
      const detail = axiosError?.response?.data?.detail;

      if (status === 429) {
        setQuotaError(detail ?? "Vous avez atteint la limite de votre plan.");
        setError(null);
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
            : "Impossible de charger les feedbacks.";
        setError(errorMessage ?? "Impossible de charger les feedbacks.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    queueMicrotask(() => {
      void loadFeedbacks(1);
    });
  }, []);

  const totalPages = Math.ceil(totalCount / pageSize);

  const handlePrevPage = () => {
    if (page > 1) {
      setPage(page - 1);
      void loadFeedbacks(page - 1);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages) {
      setPage(page + 1);
      void loadFeedbacks(page + 1);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[240px] items-center justify-center gap-3 text-sm text-slate-300">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-500 border-t-sky-400" />
        <span className="animate-pulse">Chargement...</span>
      </div>
    );
  }

  if (quotaError) {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/20 mx-auto">
          <svg
            className="h-6 w-6 text-amber-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h3 className="mb-2 text-lg font-semibold text-amber-200">Limite de plan atteinte</h3>
        <p className="mb-6 text-sm text-amber-300/80">{quotaError}</p>
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-500/30 transition hover:-translate-y-0.5 hover:from-amber-400 hover:to-orange-400"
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
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
        {error}
      </div>
    );
  }

  const quotaPercentage = planLimit !== null ? Math.min((planUsage / planLimit) * 100, 100) : 0;

  return (
    <>
      <CreateFeedbackForm
        key={isCreateOpen ? "create-open" : "create-closed"}
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={() => loadFeedbacks(page)}
      />

      <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/70 shadow-2xl shadow-black/20">
        <div className="border-b border-white/10 px-6 py-6 md:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-400">Feedbacks</p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">
                Liste des feedbacks
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center justify-center rounded-full bg-sky-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/20 transition hover:-translate-y-0.5 hover:bg-sky-400"
            >
              + Nouveau Feedback
            </button>
          </div>

          <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <svg className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Rechercher par titre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (setPage(1), void loadFeedbacks(1))}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-12 pr-4 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sky-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
                void loadFeedbacks(1);
              }}
              className="rounded-xl border border-white/10 bg-white/5 py-2.5 px-4 text-sm text-white outline-none transition focus:border-sky-500"
            >
              <option value="">Tous les statuts</option>
              <option value="new">Nouveau</option>
              <option value="in_review">En review</option>
              <option value="accepted">Accepté</option>
              <option value="rejected">Rejeté</option>
            </select>
          </div>

          {planLimit !== null && (
            <div className="mt-6 rounded-xl border border-white/5 bg-white/5 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-300">
                  Plan <span className="text-sky-400">Free</span>
                </span>
                <span className="text-slate-400">
                  {planUsage} / {planLimit} feedbacks utilisés
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    quotaPercentage >= 90
                      ? "bg-gradient-to-r from-rose-500 to-red-500"
                      : quotaPercentage >= 70
                        ? "bg-gradient-to-r from-amber-500 to-orange-500"
                        : "bg-gradient-to-r from-sky-500 to-cyan-400"
                  }`}
                  style={{ width: `${quotaPercentage}%` }}
                />
              </div>
              {quotaPercentage >= 80 && (
                <p className="mt-2 text-xs text-amber-400">
                  {quotaPercentage >= 100
                    ? "Vous avez atteint la limite. Upgradez pour continuer."
                    : "接近 limite. Pensez à upgrader bientôt."}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          {items.length === 0 ? (
            <div className="flex min-h-[260px] items-center justify-center px-6 py-10 text-center text-slate-300 md:px-8">
              <p className="max-w-md text-base leading-7 text-slate-300">
                Aucun feedback pour le moment. Créez-en un !
              </p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-white/10 text-left text-sm">
              <thead className="bg-white/5 text-slate-300">
                <tr>
                  <th className="px-6 py-4 font-medium uppercase tracking-[0.18em]">Titre</th>
                  <th className="px-6 py-4 font-medium uppercase tracking-[0.18em]">Statut</th>
                  <th className="px-6 py-4 font-medium uppercase tracking-[0.18em]">
                    Score de priorité
                  </th>
                  <th className="px-6 py-4 font-medium uppercase tracking-[0.18em]">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-slate-100">
                {items.map((item) => (
                  <tr key={item.id} className="transition hover:bg-white/5">
                    <td className="px-6 py-5 font-medium text-white md:px-8">{item.title}</td>
                    <td className="px-6 py-5 md:px-8">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${getStatusClassName(item.status)}`}
                      >
                        {formatStatus(item.status)}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-slate-300 md:px-8">{item.priority_score}</td>
                    <td className="px-6 py-5 text-slate-300 md:px-8">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-white/10 px-6 py-4 text-sm">
            <span className="text-slate-400">
              Page {page} sur {totalPages} ({totalCount} résultats)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handlePrevPage}
                disabled={page === 1}
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Précédent
              </button>
              <button
                type="button"
                onClick={handleNextPage}
                disabled={page >= totalPages}
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Suivant →
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}