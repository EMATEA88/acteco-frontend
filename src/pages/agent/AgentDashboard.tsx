
import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  Wallet,
  BadgeDollarSign,
  Users,
  BarChart3,
  TrendingUp,
  UserCheck,
  UserX,
  RefreshCw,
  Activity,
} from "lucide-react";

import { UserService } from "../../services/user.service";
import { AgentService } from "../../services/agent.service";
import { useAuth } from "../../contexts/AuthContext";

interface DashboardData {
  currentBalance: number;
  commissionBalance: number;
  totalSales: number;
  totalSubAgents: number;
  activeSubAgents: number;
  inactiveSubAgents: number;
  totalTransactions: number;
  totalCommission: number;
  totalTeamBalance: number;
  sales: {
    today: number;
    month: number;
  };
}

interface SubAgentDashboardData {
  currentBalance: number;
  commissionBalance: number;
  totalCommission: number;
}

const numberValue = (value: unknown): number => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

const currency = (value: unknown) =>
  new Intl.NumberFormat("pt-AO", {
    style: "currency",
    currency: "AOA",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numberValue(value));

export default function AgentDashboard() {
  const { user } = useAuth();

  const isSubAgent = user?.role === "SUB_AGENT";

  const [agentData, setAgentData] = useState<DashboardData | null>(null);
  const [subAgentData, setSubAgentData] =
    useState<SubAgentDashboardData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const [userResult, commissionResult] = await Promise.all([
        UserService.me(),
        AgentService.getCommissionSummary(),
      ]);

      const userData = userResult as { balance?: number | string };

      if (isSubAgent) {
        setAgentData(null);

        setSubAgentData({
          currentBalance: numberValue(userData.balance),
          commissionBalance: numberValue(
            commissionResult.availableCommission
          ),
          totalCommission: numberValue(
            commissionResult.totalCommission
          ),
        });

        return;
      }

      const dashboardResult = await AgentService.dashboard();

      setSubAgentData(null);

      setAgentData({
        currentBalance: numberValue(userData.balance),
        commissionBalance: numberValue(
          dashboardResult.commissionBalance
        ),
        totalSales: numberValue(dashboardResult.totalSales),
        totalSubAgents: numberValue(dashboardResult.totalSubAgents),
        activeSubAgents: numberValue(dashboardResult.activeSubAgents),
        inactiveSubAgents: numberValue(dashboardResult.inactiveSubAgents),
        totalTransactions: numberValue(
          dashboardResult.totalTransactions
        ),
        totalCommission: numberValue(
          dashboardResult.totalCommission
        ),
        totalTeamBalance: numberValue(
          dashboardResult.totalTeamBalance
        ),
        sales: {
          today: numberValue(dashboardResult.sales?.today),
          month: numberValue(dashboardResult.sales?.month),
        },
      });
    } catch (err) {
      console.error("Erro ao carregar dashboard:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [isSubAgent]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const balance = isSubAgent
    ? subAgentData?.currentBalance ?? 0
    : agentData?.currentBalance ?? 0;

  const commission = isSubAgent
    ? subAgentData?.commissionBalance ?? 0
    : agentData?.commissionBalance ?? 0;

  const totalCommission = isSubAgent
    ? subAgentData?.totalCommission ?? 0
    : agentData?.totalCommission ?? 0;

  return (
    <main className="mx-auto max-w-7xl space-y-7 p-4 text-[#EAECEF] md:p-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
            EMATEA · {isSubAgent ? "Área do subagente" : "Área do agente"}
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            {isSubAgent
              ? "Resumo da sua carteira e das suas comissões."
              : "Resumo financeiro e desempenho da sua rede."}
          </p>
        </div>

        <button
          onClick={() => void loadDashboard()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-gray-200 hover:bg-white/[0.08] disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Atualizar dados
        </button>
      </header>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/[0.06] p-4 text-sm text-rose-300">
          Não foi possível carregar os dados do dashboard.

          <button
            onClick={() => void loadDashboard()}
            className="font-bold underline underline-offset-4"
          >
            Tentar novamente
          </button>
        </div>
      )}

      <section className="relative overflow-hidden rounded-3xl border border-emerald-400/15 bg-gradient-to-br from-emerald-500/[0.12] via-[#151A1F] to-[#151A1F] p-6 md:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-emerald-400/[0.06] blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
              <Wallet size={19} />
              Saldo disponível na carteira
            </div>

            {loading ? (
              <div className="mt-4 h-10 w-56 animate-pulse rounded-lg bg-white/10" />
            ) : (
              <p className="mt-3 break-words text-3xl font-bold tracking-tight text-white md:text-4xl">
                {currency(balance)}
              </p>
            )}
          </div>

          <div className="flex h-16 w-16 shrink-0 items-center justify-center self-start rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300 sm:self-center">
            <Wallet size={30} />
          </div>
        </div>
      </section>

      <section
        className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
          isSubAgent ? "xl:grid-cols-2" : "xl:grid-cols-3"
        }`}
      >
        <MetricCard
          title="Comissão disponível"
          value={currency(commission)}
          detail="Valor disponível para resgate"
          icon={<BadgeDollarSign size={21} />}
          color="cyan"
          loading={loading}
        />

        <MetricCard
          title="Comissão acumulada"
          value={currency(totalCommission)}
          detail="Total registado em comissões"
          icon={<TrendingUp size={21} />}
          color="purple"
          loading={loading}
        />

        {!isSubAgent && (
          <MetricCard
            title="Vendas totais"
            value={currency(agentData?.totalSales ?? 0)}
            detail="Volume de vendas registado"
            icon={<BarChart3 size={21} />}
            color="blue"
            loading={loading}
          />
        )}
      </section>

      {!isSubAgent && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <MetricCard
              title="Total de subagentes"
              value={String(agentData?.totalSubAgents ?? 0)}
              detail="Subagentes da sua rede"
              icon={<Users size={21} />}
              color="blue"
              loading={loading}
            />

            <MetricCard
              title="Subagentes ativos"
              value={String(agentData?.activeSubAgents ?? 0)}
              detail="Contas ativas"
              icon={<UserCheck size={21} />}
              color="emerald"
              loading={loading}
            />

            <MetricCard
              title="Subagentes inativos"
              value={String(agentData?.inactiveSubAgents ?? 0)}
              detail="Contas inativas"
              icon={<UserX size={21} />}
              color="amber"
              loading={loading}
            />
          </section>

          <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.07] bg-[#15191E] p-5 md:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/[0.08] text-emerald-400">
                  <Activity size={20} />
                </div>

                <div>
                  <h2 className="font-bold text-white">
                    Atividade da rede
                  </h2>
                  <p className="text-xs text-gray-500">
                    Resumo dos subagentes
                  </p>
                </div>
              </div>

              <InfoRow
                label="Subagentes ativos"
                value={agentData?.activeSubAgents ?? 0}
              />

              <InfoRow
                label="Subagentes inativos"
                value={agentData?.inactiveSubAgents ?? 0}
              />

              <InfoRow
                label="Total de transações"
                value={agentData?.totalTransactions ?? 0}
              />
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#15191E] p-5 md:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/[0.08] text-cyan-400">
                  <TrendingUp size={20} />
                </div>

                <div>
                  <h2 className="font-bold text-white">
                    Resumo financeiro
                  </h2>
                  <p className="text-xs text-gray-500">
                    Indicadores das operações
                  </p>
                </div>
              </div>

              <InfoRow
                label="Vendas de hoje"
                value={currency(agentData?.sales.today ?? 0)}
              />

              <InfoRow
                label="Vendas deste mês"
                value={currency(agentData?.sales.month ?? 0)}
              />

              <InfoRow
                label="Saldo total da equipa"
                value={currency(agentData?.totalTeamBalance ?? 0)}
              />
            </div>
          </section>
        </>
      )}
    </main>
  );
}

function MetricCard({
  title,
  value,
  detail,
  icon,
  color,
  loading,
}: {
  title: string;
  value: string;
  detail: string;
  icon: ReactNode;
  color: "cyan" | "blue" | "purple" | "emerald" | "amber";
  loading: boolean;
}) {
  const styles = {
    cyan: "bg-cyan-400/[0.08] text-cyan-300 border-cyan-400/15",
    blue: "bg-blue-400/[0.08] text-blue-300 border-blue-400/15",
    purple: "bg-purple-400/[0.08] text-purple-300 border-purple-400/15",
    emerald: "bg-emerald-400/[0.08] text-emerald-300 border-emerald-400/15",
    amber: "bg-amber-400/[0.08] text-amber-300 border-amber-400/15",
  };

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#15191E] p-5 transition hover:border-white/[0.14]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-gray-400">{title}</p>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${styles[color]}`}
        >
          {icon}
        </div>
      </div>

      {loading ? (
        <div className="mt-5 h-7 w-36 animate-pulse rounded bg-white/[0.07]" />
      ) : (
        <p className="mt-5 break-words text-xl font-bold text-white">
          {value}
        </p>
      )}

      <p className="mt-3 text-xs text-gray-500">{detail}</p>
    </div>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/[0.05] py-3 last:border-0">
      <span className="text-sm text-gray-400">{label}</span>
      <span className="text-right text-sm font-semibold text-white">
        {value}
      </span>
    </div>
  );
}
