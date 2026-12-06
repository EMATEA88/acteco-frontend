
import { api } from "./api";

export type CommissionStatus = "PENDING" | "PAID" | "CANCELLED";

export interface SubAgentEmployee {
  employeeCode: string;
  position: string | null;
  department: string | null;
  hiredAt: string | null;
  isActive: boolean;
}

export interface SubAgentSalary {
  baseSalary: number;
  performanceBonus: number;
  scheduledPaymentDate: string | null;
  expectedTotal: number;
}

export interface SubAgentPerformance {
  totalSalesWeek: number;
  totalProfitWeek: number;
  companyProfitWeek: number;
}

export interface CommissionAmountSummary {
  amount: number;
  count: number;
}

export interface SubAgentCommissionSummary {
  total: CommissionAmountSummary;
  pending: CommissionAmountSummary;
  paid: CommissionAmountSummary;
  cancelled: CommissionAmountSummary;
}

export interface SubAgentCompensationSummary {
  employee: SubAgentEmployee;
  salary: SubAgentSalary;
  performance: SubAgentPerformance;
  commissions: SubAgentCommissionSummary;
}

export interface SubAgentCommission {
  id: number;
  amount: number;
  profit: number;
  percentage: number;
  description: string | null;
  status: CommissionStatus;
  paidAt: string | null;
  createdAt: string;
  service: {
    id: number;
    name: string;
  } | null;
}

export interface SubAgentCommissionHistory {
  items: SubAgentCommission[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface HistoryParams {
  page?: number;
  limit?: number;
}

function getAuthConfig() {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Sessão expirada. Inicie sessão novamente.");
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
}

const SubAgentCompensationService = {
  async getSummary(): Promise<SubAgentCompensationSummary> {
    const response = await api.get(
      "/api/sub-agent/compensation/summary",
      getAuthConfig()
    );

    return response.data.data;
  },

  async getHistory(
    params: HistoryParams = {}
  ): Promise<SubAgentCommissionHistory> {
    const response = await api.get(
      "/api/sub-agent/compensation/history",
      {
        ...getAuthConfig(),
        params: {
          page: params.page ?? 1,
          limit: params.limit ?? 10,
        },
      }
    );

    return response.data.data;
  },
};

export default SubAgentCompensationService;
