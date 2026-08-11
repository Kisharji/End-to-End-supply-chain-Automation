import { Routes, Route, Navigate } from 'react-router'
import { MainLayout } from '@/components/layout'
import { useAuthStore } from '@/stores/authStore'

// ── Layout pages ──────────────────────────────────────────
import LoginPage from '@/features/auth/components/LoginPage'
import DashboardPage from '@/features/dashboard/components/DashboardPage'
import SettingsPage from '@/features/settings/components/SettingsPage'
import PlaceholderPage from '@/components/common/PlaceholderPage'

// ── Feature pages ─────────────────────────────────────────
import DigitalTwinPage from '@/features/digital-twin/components/DigitalTwinPage'
import RFIDPage from '@/features/rfid/components/RFIDPage'
import ScenariosPage from '@/features/scenarios/components/ScenariosPage'
import AIAgentsPage from '@/features/ai-agents/components/AIAgentsPage'
import OptimizePage from '@/features/optimization/components/OptimizationPage'
import ReportsPage from '@/features/reports/components/ReportsPage'
import RAGPage from '@/features/rag/components/RAGPage'
import InventoryPage from '@/features/inventory/components/InventoryPage'
import AuditLogPage from '@/features/audit/pages/AuditLogPage'

// ── Auth guard ────────────────────────────────────────────
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />

        {/* Core */}
        <Route path="dashboard"    element={<DashboardPage />} />
        <Route path="digital-twin" element={<DigitalTwinPage />} />
        <Route path="inventory"    element={<InventoryPage />} />
        <Route path="rfid"         element={<RFIDPage />} />

        {/* Intelligence */}
        <Route path="ai-agents"     element={<AIAgentsPage />} />
        <Route path="optimization"  element={<OptimizePage />} />
        <Route path="rag-assistant" element={<RAGPage />} />

        {/* Simulation */}
        <Route path="scenarios" element={<ScenariosPage />} />

        {/* Analytics */}
        <Route path="reports" element={<ReportsPage />} />
        <Route path="audit"   element={<AuditLogPage />} />

        {/* System */}
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<PlaceholderPage title="404 — Not Found" description="The page you're looking for doesn't exist." milestone={0} />} />
    </Routes>
  )
}
