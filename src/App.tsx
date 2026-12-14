import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout.tsx'
import { ToastProvider } from './components/ui.tsx'
import { routerBasename } from './lib/paths.ts'
import { supabase, supabaseConfigError } from './lib/supabase.ts'
import { CustomerDetailPage } from './pages/CustomerDetailPage.tsx'
import { CustomerFormPage } from './pages/CustomerFormPage.tsx'
import { CustomersPage } from './pages/CustomersPage.tsx'
import { GroupsPage } from './pages/GroupsPage.tsx'
import { InventoryPage } from './pages/InventoryPage.tsx'
import { ProductFormPage } from './pages/ProductFormPage.tsx'
import { RepresentativeFormPage } from './pages/RepresentativeFormPage.tsx'
import { RepresentativesPage } from './pages/RepresentativesPage.tsx'
import { SettingsPage } from './pages/SettingsPage.tsx'
import { TransactionFormPage } from './pages/TransactionFormPage.tsx'
import { TransactionsPage } from './pages/TransactionsPage.tsx'

export default function App() {
  if (!supabase) {
    return (
      <main className="boot-error">
        <h1>Não foi possível iniciar</h1>
        <p>{supabaseConfigError}</p>
      </main>
    )
  }

  return (
    <ToastProvider>
      <BrowserRouter basename={routerBasename()}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<InventoryPage />} />
            <Route path="estoque/novo" element={<ProductFormPage />} />
            <Route path="vendas" element={<TransactionsPage />} />
            <Route path="vendas/nova" element={<TransactionFormPage />} />
            <Route path="representantes" element={<RepresentativesPage />} />
            <Route path="representantes/novo" element={<RepresentativeFormPage />} />
            <Route path="clientes" element={<CustomersPage />} />
            <Route path="clientes/novo" element={<CustomerFormPage />} />
            <Route path="clientes/:id" element={<CustomerDetailPage />} />
            <Route path="configuracao" element={<SettingsPage />} />
            <Route path="configuracao/grupos" element={<GroupsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  )
}
