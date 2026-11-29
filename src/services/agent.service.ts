
import { api } from "./api";

/* =====================================================
   TYPES
===================================================== */

export interface PeriodStats {
  sales: number;
  profit: number;
  count: number;
}

export interface PremiumStats {
  overview: {
    today: PeriodStats;
    yesterday: PeriodStats;
    week: PeriodStats;
    month: PeriodStats;
    year: PeriodStats;
    total: PeriodStats;
    totalCommission: number;
    activeAgentsCount: number;
  };
  teamPerformance: Array<{
    id: number;
    name: string;
    email: string | null;
    code: string;
    today: PeriodStats;
    yesterday: PeriodStats;
    week: PeriodStats;
    month: PeriodStats;
    year: PeriodStats;
    total: PeriodStats;
  }>;
  recentSales: Array<{
    date: string;
    sellerName: string;
    sellerRole: "AGENT" | "SUB_AGENT";
    service: string;
    amount: number;
    profit: number;
    reference: string | null;
  }>;
}

export interface AgentDashboard {
  currentBalance: number;
  commissionBalance: number;
  totalSales: number;
  totalCommission: number;
  totalTransactions: number;
  totalSubAgents: number;
  activeSubAgents: number;
  inactiveSubAgents: number;
  totalTeamBalance: number;

  sales: {
    today: number;
    month: number;
  };
}

export interface AgentStatistics {
  todayTransactions: number;
  monthTransactions: number;
  todaySales: number;
  monthSales: number;
}

export interface SubAgent {
  id: number;
  userId: number;
  employeeCode: string;

  workstation?: string | null;
  position?: string | null;
  department?: string | null;
  address?: string | null;
  hiredAt?: string | null;

  isActive: boolean;

  commissionBalance: number;
  totalCommission: number;

  createdAt: string;
  updatedAt: string;

  user: {
    id: number;
    fullName: string;
    phone: string;
    email?: string | null;
    publicId: string;
    balance: number;
    isBlocked: boolean;
    createdAt: string;
  };
}

export interface CreateSubAgentDTO {
  fullName: string;
  phone: string;
  email?: string;
  password: string;
  workstation?: string;
  position?: string;
  department?: string;
  address?: string;
}

export interface UpdateSubAgentDTO {
  fullName?: string;
  phone?: string;
  email?: string;
  workstation?: string;
  position?: string;
  department?: string;
  address?: string;
}

export interface CommissionSummary {
  availableCommission: number;
  totalCommission: number;
  totalSales?: number;

  pending: {
    amount: number;
    count: number;
  };

  paid: {
    amount: number;
    count: number;
  };

  cancelled: {
    amount: number;
    count: number;
  };
}

export interface RedeemCommissionDTO {
  amount: number;
}

export interface RedeemCommissionResponse {
  success: boolean;
  message: string;
  amount: number;
  commissionBalance: number;
  walletBalance: number;
  transactionId: number;
}

export interface SubAgentBalance {
  balance: number;
  frozenBalance: number;
}

/* =====================================================
   SERVICE
===================================================== */

export const AgentService = {

  /* ================= DASHBOARD ================= */

  async dashboard(): Promise<AgentDashboard> {
    const { data } = await api.get("/api/agent/dashboard");
    return data;
  },

  /* ================= STATISTICS ================= */

  async statistics(): Promise<AgentStatistics> {
    const { data } = await api.get("/api/agent/statistics");
    return data;
  },

  /* ================= LIST SUB AGENTS ================= */

  async listSubAgents(): Promise<SubAgent[]> {
    const { data } = await api.get("/api/agent/sub-agents");
    return data;
  },

  /* ================= DETAILS ================= */

  async getSubAgent(id: number): Promise<SubAgent> {
    const { data } = await api.get(
      `/api/agent/sub-agents/${id}`
    );

    return data;
  },

  /* ================= CREATE ================= */

  async createSubAgent(payload: CreateSubAgentDTO) {
    const { data } = await api.post(
      "/api/agent/sub-agents",
      payload
    );

    return data;
  },

  /* ================= UPDATE ================= */

  async updateSubAgent(
    id: number,
    payload: UpdateSubAgentDTO
  ) {
    const { data } = await api.put(
      `/api/agent/sub-agents/${id}`,
      payload
    );

    return data;
  },

  /* ================= BLOCK ================= */

  async blockSubAgent(id: number) {
    const { data } = await api.patch(
      `/api/agent/sub-agents/${id}/block`
    );

    return data;
  },

  /* ================= UNBLOCK ================= */

  async unblockSubAgent(id: number) {
    const { data } = await api.patch(
      `/api/agent/sub-agents/${id}/unblock`
    );

    return data;
  },

  /* ================= SUBAGENT BALANCE ================= */

  async getSubAgentBalance(
    id: number
  ): Promise<SubAgentBalance> {
    const { data } = await api.get(
      `/api/agent/sub-agents/${id}/balance`
    );

    return data;
  },

  /* ================= SUBAGENT HISTORY ================= */

  async getSubAgentHistory(id: number) {
    const { data } = await api.get(
      `/api/agent/sub-agents/${id}/history`
    );

    return data;
  },

  /* ================= TEAM SALES ================= */

  async getTeamSales() {
    const { data } = await api.get(
      "/api/agent/team-sales"
    );

    return data;
  },

  /* ================= COMMISSION SUMMARY ================= */

  async getCommissionSummary(): Promise<CommissionSummary> {
    const { data } = await api.get(
      "/api/agent/commissions/summary"
    );

    return data;
  },

  /* ================= COMMISSION HISTORY ================= */

  async getCommissionHistory(
    page = 1,
    limit = 20
  ) {
    const { data } = await api.get(
      "/api/agent/commissions/history",
      {
        params: {
          page,
          limit,
        },
      }
    );

    return data;
  },

  /* ================= PENDING COMMISSIONS ================= */

  async getPendingCommissions() {
    const { data } = await api.get(
      "/api/agent/commissions/pending"
    );

    return data;
  },

  /* ================= PAID COMMISSIONS ================= */

  async getPaidCommissions() {
    const { data } = await api.get(
      "/api/agent/commissions/paid"
    );

    return data;
  },

  /* ================= LATEST COMMISSIONS ================= */

  async getLatestCommissions() {
    const { data } = await api.get(
      "/api/agent/commissions/latest"
    );

    return data;
  },

  /* ================= REDEEM COMMISSIONS ================= */

  async redeemCommissions(
    payload: RedeemCommissionDTO
  ): Promise<RedeemCommissionResponse> {
    const { data } = await api.post(
      "/api/agent/commissions/redeem",
      payload
    );

    return data;
  },

  /* ================= PREMIUM STATISTICS ================= */

  async getPremiumStatistics(): Promise<PremiumStats> {
    const { data } = await api.get(
      "/api/agent/statistics/premium"
    );

    return data;
  },
};
