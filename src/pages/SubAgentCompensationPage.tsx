
import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Wallet,
  TrendingUp,
  Award,
  Clock,
  CheckCircle2,
  CalendarDays,
  BriefcaseBusiness,
  UserRound,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
} from "lucide-react";

import SubAgentCompensationService from "../services/SubAgentCompensationService";

import type {
  SubAgentCompensationSummary,
  SubAgentCommission,
  SubAgentCommissionHistory,
} from "../services/SubAgentCompensationService";

const PAGE_SIZE = 10;

function formatAOA(value: number | string | null | undefined) {
  const amount = Number(value ?? 0);

  return new Intl.NumberFormat("pt-AO", {
    style: "currency",
    currency: "AOA",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDate(value: string | null | undefined) {
  if (!value) return "Não definida";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("pt-AO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function getStatusLabel(status: SubAgentCommission["status"]) {
  switch (status) {
    case "PAID":
      return "Pago";
    case "CANCELLED":
      return "Cancelado";
    case "PENDING":
      return "Pendente";
    default:
      return status;
  }
}

function getStatusClass(status: SubAgentCommission["status"]) {
  switch (status) {
    case "PAID":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";

    case "CANCELLED":
      return "border-red-500/20 bg-red-500/10 text-red-400";

    default:
      return "border-amber-500/20 bg-amber-500/10 text-amber-400";
  }
}

/* =========================================================
   SKELETON LOADING
========================================================= */

function SkeletonBlock({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-700/50 ${className}`}
    />
  );
}

function CompensationSkeleton() {
  return (
    <div className="min-h-screen w-full bg-[#07131D] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">

        {/* TÍTULO E BOTÃO */}
        <div className="mb-7 flex items-center justify-between gap-4">
          <SkeletonBlock className="h-8 w-52" />
          <SkeletonBlock className="h-10 w-28 rounded-xl" />
        </div>

        {/* IDENTIFICAÇÃO */}
        <section className="mb-6 rounded-2xl border border-white/[0.07] bg-[#0D202E] p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <SkeletonBlock className="h-10 w-10 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <SkeletonBlock className="h-3 w-28" />
                  <SkeletonBlock className="h-4 w-32" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CARTÕES DE REMUNERAÇÃO */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-white/[0.07] bg-[#102536] p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <SkeletonBlock className="h-4 w-36" />
                <SkeletonBlock className="h-10 w-10 rounded-xl" />
              </div>
              <SkeletonBlock className="mt-6 h-8 w-44" />
              <SkeletonBlock className="mt-3 h-3 w-32" />
            </div>
          ))}
        </section>

        {/* DESEMPENHO */}
        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-white/[0.07] bg-[#102536] p-5"
            >
              <SkeletonBlock className="h-4 w-36" />
              <SkeletonBlock className="mt-6 h-8 w-40" />
            </div>
          ))}
        </section>

        {/* HISTÓRICO */}
        <section className="mt-9 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0D202E]">
          <div className="border-b border-white/[0.07] px-5 py-5 sm:px-6">
            <SkeletonBlock className="h-5 w-48" />
            <SkeletonBlock className="mt-3 h-3 w-32" />
          </div>

          <div className="space-y-5 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4"
              >
                <div className="flex-1 space-y-2">
                  <SkeletonBlock className="h-4 w-32" />
                  <SkeletonBlock className="h-3 w-24" />
                </div>
                <SkeletonBlock className="h-5 w-24" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/* =========================================================
   CARTÃO DE INDICADOR
========================================================= */

function MetricCard({
  label,
  value,
  description,
  icon: Icon,
  accent = "cyan",
}: {
  label: string;
  value: string;
  description?: string;
  icon: React.ElementType;
  accent?: "cyan" | "green" | "blue" | "amber";
}) {
  const accentClasses = {
    cyan: "text-cyan-400 bg-cyan-400/10 border-cyan-400/15",
    green: "text-emerald-400 bg-emerald-400/10 border-emerald-400/15",
    blue: "text-blue-400 bg-blue-400/10 border-blue-400/15",
    amber: "text-amber-400 bg-amber-400/10 border-amber-400/15",
  };

  return (
    <article className="min-w-0 rounded-2xl border border-white/[0.07] bg-[#102536] p-5 shadow-lg shadow-black/10 transition-all duration-200 hover:border-cyan-500/20">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-400">
          {label}
        </span>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${accentClasses[accent]}`}
        >
          <Icon size={19} />
        </div>
      </div>

      <div className="mt-5 break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">
        {value}
      </div>

      {description && (
        <p className="mt-2 text-xs text-slate-500">
          {description}
        </p>
      )}
    </article>
  );
}

/* =========================================================
   DADOS DO FUNCIONÁRIO
========================================================= */

function ProfileItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/10 bg-cyan-500/[0.07] text-cyan-400">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 truncate text-sm font-semibold text-slate-200">
          {value}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   PÁGINA PRINCIPAL
========================================================= */

export default function SubAgentCompensationPage() {
  const [summary, setSummary] =
    useState<SubAgentCompensationSummary | null>(null);

  const [history, setHistory] =
    useState<SubAgentCommissionHistory | null>(null);

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState("");

  /* =======================================================
     CARREGAR RESUMO
  ======================================================= */

  const loadSummary = useCallback(async () => {
    try {
      setError("");

      const data = await SubAgentCompensationService.getSummary();

      setSummary(data);
    } catch (err: unknown) {
      const requestError = err as {
        response?: {
          data?: {
            message?: string;
            error?: string;
          };
        };
        message?: string;
      };

      setError(
        requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          requestError.message ||
          "Não foi possível carregar os dados de remuneração."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  /* =======================================================
     CARREGAR HISTÓRICO
  ======================================================= */

  const loadHistory = useCallback(async (currentPage: number) => {
    setHistoryLoading(true);

    try {
      const data = await SubAgentCompensationService.getHistory({
        page: currentPage,
        limit: PAGE_SIZE,
      });

      setHistory(data);
    } catch (err: unknown) {
      const requestError = err as {
        response?: {
          data?: {
            message?: string;
            error?: string;
          };
        };
        message?: string;
      };

      setError(
        requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          requestError.message ||
          "Não foi possível carregar o histórico."
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  /* =======================================================
     EFEITOS
  ======================================================= */

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    void loadHistory(page);
  }, [page, loadHistory]);

  /* =======================================================
     ATUALIZAR
  ======================================================= */

  const refresh = async () => {
    setLoading(true);

    await Promise.all([
      loadSummary(),
      loadHistory(page),
    ]);
  };

  const totalPages = Math.max(
    history?.pagination?.totalPages ?? 1,
    1
  );

  /* =======================================================
     SKELETON INICIAL
  ======================================================= */

  if (loading && !summary) {
    return <CompensationSkeleton />;
  }

  /* =======================================================
     ERRO DE CARREGAMENTO
  ======================================================= */

  if (!summary) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-[#07131D] px-5">
        <div className="w-full max-w-md rounded-2xl border border-red-500/20 bg-[#102536] p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-400">
            <Wallet size={23} />
          </div>

          <p className="mt-4 text-sm text-red-300">
            {error || "Não foi possível carregar os dados."}
          </p>

          <button
            type="button"
            onClick={refresh}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-[#06202C] transition hover:bg-cyan-400"
          >
            <RefreshCw size={16} />
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  /* =======================================================
     INTERFACE
  ======================================================= */

  return (
    <div className="min-h-full w-full bg-[#07131D] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">

        {/* CABEÇALHO */}
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Minha remuneração
          </h1>

          <button
            type="button"
            onClick={refresh}
            disabled={loading || historyLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-500/20 bg-[#102536] px-4 py-2.5 text-sm font-semibold text-cyan-300 transition hover:border-cyan-400/40 hover:bg-[#15364A] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={
                loading || historyLoading ? "animate-spin" : ""
              }
            />
            Atualizar
          </button>
        </header>

        {error && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <span>{error}</span>

            <button
              type="button"
              onClick={refresh}
              className="shrink-0 font-semibold underline underline-offset-4"
            >
              Repetir
            </button>
          </div>
        )}

        {/* IDENTIFICAÇÃO */}
        <section className="mb-6 rounded-2xl border border-white/[0.07] bg-[#0D202E] p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <ProfileItem
              label="Código de funcionário"
              value={summary.employee.employeeCode}
              icon={UserRound}
            />

            <ProfileItem
              label="Cargo"
              value={summary.employee.position || "Não definido"}
              icon={BriefcaseBusiness}
            />

            <ProfileItem
              label="Departamento"
              value={summary.employee.department || "Não definido"}
              icon={Award}
            />

            <ProfileItem
              label="Data de admissão"
              value={formatDate(summary.employee.hiredAt)}
              icon={CalendarDays}
            />
          </div>
        </section>

        {/* REMUNERAÇÃO */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

          <MetricCard
            label="Salário base"
            value={formatAOA(summary.salary.baseSalary)}
            description={`Pagamento previsto: ${formatDate(
              summary.salary.scheduledPaymentDate
            )}`}
            icon={Wallet}
            accent="blue"
          />

          <MetricCard
            label="Bónus de desempenho"
            value={formatAOA(summary.salary.performanceBonus)}
            description="Valor atualmente atribuído"
            icon={Award}
            accent="amber"
          />

          <article className="relative min-w-0 overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-[#12415A] to-[#102536] p-5 shadow-lg shadow-cyan-950/20 sm:col-span-2 xl:col-span-1">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-cyan-400/10 blur-2xl" />

            <div className="relative flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-cyan-100/80">
                Remuneração esperada
              </span>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-300">
                <CircleDollarSign size={21} />
              </div>
            </div>

            <div className="relative mt-5 break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {formatAOA(summary.salary.expectedTotal)}
            </div>

            <p className="relative mt-2 text-xs text-cyan-100/60">
              Salário base + bónus atribuído
            </p>
          </article>

          <MetricCard
            label="Comissões pendentes"
            value={formatAOA(summary.commissions.pending.amount)}
            description={`${summary.commissions.pending.count} registos por pagar`}
            icon={Clock}
            accent="amber"
          />

          <MetricCard
            label="Comissões pagas"
            value={formatAOA(summary.commissions.paid.amount)}
            description={`${summary.commissions.paid.count} registos pagos`}
            icon={CheckCircle2}
            accent="green"
          />

          <MetricCard
            label="Total de comissões"
            value={formatAOA(summary.commissions.total.amount)}
            description={`${summary.commissions.total.count} registos`}
            icon={TrendingUp}
            accent="cyan"
          />
        </section>

        {/* DESEMPENHO SEMANAL */}
        <section className="mt-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MetricCard
              label="Vendas da semana"
              value={formatAOA(summary.performance.totalSalesWeek)}
              icon={TrendingUp}
              accent="blue"
            />

            <MetricCard
              label="Lucro gerado"
              value={formatAOA(summary.performance.totalProfitWeek)}
              icon={CircleDollarSign}
              accent="green"
            />

            <MetricCard
              label="Lucro da empresa"
              value={formatAOA(summary.performance.companyProfitWeek)}
              icon={Wallet}
              accent="cyan"
            />
          </div>
        </section>

        {/* HISTÓRICO */}
        <section className="mt-9 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0D202E]">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-5 sm:px-6">
            <div>
              <h2 className="text-lg font-bold text-white">
                Histórico de comissões
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {history?.pagination?.total ?? 0} registos encontrados
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/15 bg-cyan-500/[0.07] text-cyan-400">
              <Clock size={18} />
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.07] bg-[#102536]">
                  <th className="px-5 py-4 text-xs font-semibold text-slate-400">
                    Data
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold text-slate-400">
                    Serviço
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold text-slate-400">
                    Descrição
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold text-slate-400">
                    Percentagem
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold text-slate-400">
                    Comissão
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold text-slate-400">
                    Estado
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold text-slate-400">
                    Pagamento
                  </th>
                </tr>
              </thead>

              <tbody>
                {historyLoading ? (
                  Array.from({ length: 4 }).map((_, index) => (
                    <tr
                      key={index}
                      className="border-b border-white/[0.05]"
                    >
                      {Array.from({ length: 7 }).map((__, cellIndex) => (
                        <td key={cellIndex} className="px-5 py-5">
                          <SkeletonBlock className="h-4 w-24" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : history?.items?.length ? (
                  history.items.map((commission) => (
                    <tr
                      key={commission.id}
                      className="border-b border-white/[0.05] transition hover:bg-white/[0.025]"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                        {formatDate(commission.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-300">
                        {commission.service?.name || "—"}
                      </td>

                      <td className="max-w-[220px] px-5 py-4 text-sm text-slate-400">
                        <span className="block truncate">
                          {commission.description || "Comissão"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                        {Number(commission.percentage).toFixed(2)}%
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-white">
                        {formatAOA(commission.amount)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getStatusClass(
                            commission.status
                          )}`}
                        >
                          {getStatusLabel(commission.status)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-400">
                        {formatDate(commission.paidAt)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-14 text-center"
                    >
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-800 text-slate-500">
                        <Wallet size={22} />
                      </div>

                      <p className="mt-4 text-sm font-medium text-slate-300">
                        Ainda não existem comissões no histórico.
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Os seus movimentos serão apresentados aqui.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINAÇÃO */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] px-5 py-4 sm:px-6">
            <p className="text-xs text-slate-500">
              Página{" "}
              <span className="font-semibold text-slate-300">
                {page}
              </span>
              {" "}de{" "}
              <span className="font-semibold text-slate-300">
                {totalPages}
              </span>
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || historyLoading}
                onClick={() =>
                  setPage((current) => Math.max(1, current - 1))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#102536] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-cyan-500/30 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={15} />
                Anterior
              </button>

              <button
                type="button"
                disabled={page >= totalPages || historyLoading}
                onClick={() =>
                  setPage((current) =>
                    Math.min(totalPages, current + 1)
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#102536] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-cyan-500/30 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Seguinte
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
