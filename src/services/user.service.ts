
import { api } from './api'

/* ================= TYPES ================= */

export type VerificationStatus =
  | 'NOT_SUBMITTED'
  | 'PENDING'
  | 'VERIFIED'
  | 'REJECTED'

export interface AgentProfileResponse {
  id: number
  status: string
  isActive: boolean
  agentCode: string
  companyName: string | null
  currentBalance: number
  commissionBalance: number
  totalSales: number
  totalCommission: number
  approvedAt: string | null
  initialDepositAt: string | null
}

export interface SubAgentProfileResponse {
  id: number
  employeeCode: string
  department: string | null
  isActive: boolean
  hasEmateaCompensation: boolean
}

export interface UserResponse {
  id: number
  publicId: string
  fullName?: string | null
  phone: string
  email: string

  address?: string | null
  country?: string | null
  province?: string | null
  neighborhood?: string | null
  bio?: string | null

  role: string

  balance: number
  frozenBalance: number

  createdAt: string
  isVerified: boolean
  isBlocked: boolean
  isAgentApproved: boolean

  securityLockoutUntil?: string | null

  verification: {
    status: VerificationStatus
    submittedAt?: string
    reviewedAt?: string
  } | null

  bank: {
    id: number
    bankName: string
    accountNumber: string
    accountName: string
  } | null

  agent: AgentProfileResponse | null

  subAgent: SubAgentProfileResponse | null
}

/* ================= DTO ================= */

export interface UpdateProfileDTO {
  fullName?: string
  phone?: string
  address?: string
  province?: string
  neighborhood?: string
  bio?: string
}

/* ================= SERVICE ================= */

export const UserService = {
  /* ================= GET PROFILE ================= */

  async me(): Promise<UserResponse> {
    const response = await api.get<UserResponse>('/users/me')
    return response.data
  },

  /* ================= UPDATE PROFILE ================= */

  async updateProfile(data: UpdateProfileDTO): Promise<any> {
    const response = await api.put('/users/profile', data)
    return response.data
  },

  /* ================= OTP ================= */

  async sendOtp(
    type: 'WITHDRAW',
    target: string
  ): Promise<void> {
    await api.post('/otp/send', {
      type,
      target
    })
  }
}
