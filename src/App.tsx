import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'
import AgentRoute from './routes/AgentRoute'

/* ===== PUBLIC ===== */
import Login from './pages/Login'
import Register from './pages/Register'
import ResetPassword from './pages/ResetPassword'

/* ===== CORE ===== */
import Home from './pages/Home'
import History from './pages/History'
import Profile from './pages/Profile'
import About from './pages/About'
import Notifications from './pages/Notifications'

import AppLockGate from "./components/AppLockGate";

/* ===== FINANCE ===== */
import Deposit from './pages/Deposit'
import RechargeHistory from './pages/RechargeHistory'
import Withdraw from './pages/Withdraw'
import WithdrawHistory from './pages/WithdrawHistory'
import Dashboard from "./pages/dashboard/Dashboard";

/* ===== PROFILE ===== */
import Bank from './pages/Bank'
import Transactions from './pages/Transactions'
import TransactionDetails from "./pages/TransactionDetails"
import Gift from './pages/Gift'
import Security from './pages/Security'
import Password from './pages/Password'
import KYCPage from './pages/user/KYCPage'
import Settings from './pages/Settings'
import RecargasPage from "./pages/recharges/RecargasPage";
import SubAgentCompensationPage from "./pages/SubAgentCompensationPage";

/* ===== AGENT ===== */
import AgentLayout from "./pages/agent/AgentLayout";
import AgentDashboard from "./pages/agent/AgentDashboard";
import AgentSubAgents from "./pages/agent/AgentSubAgents";
import CreateSubAgent from "./pages/agent/CreateSubAgent";
import EditSubAgent from "./pages/agent/EditSubAgent";
import SubAgentDetails from "./pages/agent/SubAgentDetails";
import AgentCommissions from "./pages/agent/AgentCommissions";
import AgentStatistics from "./pages/agent/AgentStatistics";
import AgentHistory from "./pages/agent/AgentHistory";
import Lucro from "./pages/Lucro"

/* ===== SERVICES ===== */
import Services from './pages/services/Services'

/* ===== TRANSFER ===== */
import { Transfer } from './pages/Transfer'

/* ===== WITHDRAW ===== */
import WithdrawAOA from './pages/WithdrawAOA'

/* ===== LEGAL ===== */
import Terms from './pages/Terms'
import PrivacyPolicy from './pages/PrivacyPolicy'

/* ===== UI ===== */
import { Toaster } from 'react-hot-toast'

/* ===== LAYOUT ===== */
import AppLayout from './layouts/AppLayout'

/* ===== AGENT STATUS ===== */
import AgentPending from "./pages/agent/AgentPending"
import AgentRejected from "./pages/agent/AgentRejected"
import AgentSuspended from "./pages/agent/AgentSuspended"

function App() {
  return (
    <AuthProvider>

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            padding: '16px 20px',
            borderRadius: '16px',
            fontSize: '15px',
            fontWeight: '500'
          }
        }}
      />

      {/* ROTAS PÚBLICAS — NÃO PASSAM PELO APP LOCK */}
      <Routes>

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />

        {/* ================= APP PROTEGIDO ================= */}

        <Route
          element={
            <ProtectedRoute>
              <AppLockGate>
                <AppLayout />
              </AppLockGate>
            </ProtectedRoute>
          }
        >

          <Route
            path="/"
            element={<Navigate to="/home" replace />}
          />

          <Route path="home" element={<Home />} />
          <Route path="history" element={<History />} />

          <Route path="profile" element={<Profile />} />
          <Route path="/about" element={<About />} />
          <Route path="bank" element={<Bank />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="/transactions/service/:id" element={<TransactionDetails />} />
          <Route path="/transactions/:id" element={<TransactionDetails />} />
          <Route path="gift" element={<Gift />} />
          <Route path="security" element={<Security />} />
          <Route path="password" element={<Password />} />
          <Route path="kyc" element={<KYCPage />} />
          <Route path="settings" element={<Settings />} />

          <Route path="services" element={<Services />} />
          <Route path="transfer" element={<Transfer />} />
          <Route path="withdraw/aoa" element={<WithdrawAOA />} />

          <Route path="deposit/*" element={<Deposit />} />

          <Route
            path="recharge-history"
            element={<RechargeHistory />}
          />

          <Route path="withdraw" element={<Withdraw />} />

          <Route
            path="withdraw-history"
            element={<WithdrawHistory />}
          />

          <Route
            path="recharges"
            element={<RecargasPage />}
          />

          <Route
            path="recharges/:providerCode"
            element={<RecargasPage />}
          />

          <Route
            path="/lucro"
            element={<Lucro />}
          />

          <Route
            path="dashboard"
            element={<Dashboard />}
          />

          <Route
            path="notifications"
            element={<Notifications />}
          />

        </Route>

        {/* ================= AGENT ================= */}

        <Route
          path="/agent"
          element={
            <ProtectedRoute>
              <AppLockGate>
                <AgentLayout />
              </AppLockGate>
            </ProtectedRoute>
          }
        >

          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<AgentDashboard />}
          />

          <Route
            path="sub-agents"
            element={<AgentSubAgents />}
          />

          <Route
            path="sub-agents/new"
            element={<CreateSubAgent />}
          />

          <Route
            path="sub-agents/:id"
            element={<SubAgentDetails />}
          />

          <Route
            path="sub-agents/:id/edit"
            element={<EditSubAgent />}
          />

          <Route
            path="commissions"
            element={<AgentCommissions />}
          />

          <Route
            path="compensation"
            element={<SubAgentCompensationPage />}
         />

          <Route
            path="statistics"
            element={<AgentStatistics />}
          />

          <Route
            path="history"
            element={<AgentHistory />}
          />

        </Route>

        <Route
          path="/agent/pending"
          element={
            <AgentRoute>
              <AgentPending />
            </AgentRoute>
          }
        />

        <Route
          path="/agent/rejected"
          element={
            <AgentRoute>
              <AgentRejected />
            </AgentRoute>
          }
        />

        <Route
          path="/agent/suspended"
          element={
            <AgentRoute>
              <AgentSuspended />
            </AgentRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/home" replace />}
        />

      </Routes>

    </AuthProvider>
  )
}

export default App