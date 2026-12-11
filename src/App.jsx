import { Routes, Route, Navigate } from 'react-router-dom'

import AppLayout from '@/components/layout/AppLayout'
import ProtectedRoute from '@/components/layout/ProtectedRoute'

// ── Páginas ───────────────────────────────────────────────────────────────────
import Login           from '@/pages/Login'
import Dashboard       from '@/pages/Dashboard'
import PurchaseOrders  from '@/pages/PurchaseOrders'
import Receiving       from '@/pages/Receiving'
import Orders          from '@/pages/Orders'
import Billing         from '@/pages/Billing'
import Expedition      from '@/pages/Expedition'
import Products        from '@/pages/Products'
import Clients         from '@/pages/Clients'
import MasterData      from '@/pages/MasterData'
import Unauthorized    from '@/pages/Unauthorized'

export default function App() {
  return (
    <Routes>
      {/* Rota pública */}
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Rotas protegidas — envolvidas pelo layout principal */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />

        <Route
          path="purchase-orders"
          element={
            <ProtectedRoute module="purchase_orders">
              <PurchaseOrders />
            </ProtectedRoute>
          }
        />

        <Route
          path="receiving"
          element={
            <ProtectedRoute module="receiving">
              <Receiving />
            </ProtectedRoute>
          }
        />

        <Route
          path="orders"
          element={
            <ProtectedRoute module="orders">
              <Orders />
            </ProtectedRoute>
          }
        />

        <Route
          path="billing"
          element={
            <ProtectedRoute module="billing">
              <Billing />
            </ProtectedRoute>
          }
        />

        <Route
          path="expedition"
          element={
            <ProtectedRoute module="expedition">
              <Expedition />
            </ProtectedRoute>
          }
        />

        <Route
          path="products"
          element={
            <ProtectedRoute module="products">
              <Products />
            </ProtectedRoute>
          }
        />

        <Route
          path="clients"
          element={
            <ProtectedRoute module="clients">
              <Clients />
            </ProtectedRoute>
          }
        />

        <Route
          path="master-data"
          element={
            <ProtectedRoute module="master_data">
              <MasterData />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
