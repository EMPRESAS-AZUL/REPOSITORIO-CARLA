import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AgentesPage } from './features/agentes/AgentesPage';
import { AuthPage } from './features/auth/AuthPage';
import { CrmPage } from './features/crm/CrmPage';
import { DiagnosticoPage } from './features/diagnostico/DiagnosticoPage';
import { AppShell } from './features/shell/AppShell';
import { useSession } from './services/session';

/** Só entra no CRM quem está logado e já respondeu o quiz do primeiro acesso. */
function RequireOnboarded({ children }: { children: ReactNode }) {
  const { user } = useSession();
  if (!user || !user.onboarded) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route
        path="/app"
        element={
          <RequireOnboarded>
            <AppShell />
          </RequireOnboarded>
        }
      >
        <Route index element={<Navigate to="diagnostico" replace />} />
        <Route path="diagnostico" element={<DiagnosticoPage />} />
        <Route path="crm" element={<CrmPage />} />
        <Route path="agentes" element={<AgentesPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
