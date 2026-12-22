import React, { useState, useRef, useCallback } from 'react';
import { Bell, Bot, Database, Shield } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';
import PageContainer from '../components/layout/PageContainer';
import Card, { CardHeader } from '../components/ui/Card';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import { useIsMobile } from '../hooks/useMediaQuery';
import { useData } from '../context/DataContext';
import { Link } from 'react-router-dom';

export default function Settings() {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {profile,setProfile}=useData();
  const [notifications, setNotifications] = useState({
    anomalyEmail: true,
    covenantBreaches: true,
    forecastRisks: false,
    weeklyDigest: true,
  });
  const menuTriggerRef = useRef(null);

  const toggle = (key) => setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleSidebarClose = useCallback(() => {
    setSidebarOpen(false);
    menuTriggerRef.current?.focus();
  }, []);

  return (
    <div className="min-h-screen bg-bg flex">
      {!isMobile && <Sidebar />}
      {isMobile && (
        <Sidebar open={sidebarOpen} onClose={handleSidebarClose} />
      )}
      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar onMenuClick={() => setSidebarOpen(true)} menuTriggerRef={menuTriggerRef} />
        <PageContainer title="Settings" description="Company profile, notifications and agent configuration.">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader title="Company profile" subtitle="Used in reports and benchmarks" />
              <div className="space-y-4">
                <Input
                  label="Company name"
                  value={profile.name}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                />
                <Input
                  label="Industry"
                  value={profile.industry}
                  onChange={(e) => setProfile((p) => ({ ...p, industry: e.target.value }))}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Currency"
                    value={profile.currency}
                    readOnly
                  />
                  <Input
                    label="Reporting frequency"
                    value={profile.reportingFrequency}
                    onChange={(e) => setProfile((p) => ({ ...p, reportingFrequency: e.target.value }))}
                  />
                </div>
                <p className="text-xs text-text-muted">Perfil de la sesión actual. Moneda fija por espacio; datos persistentes desde Operations.</p>
              </div>
            </Card>

            <Card>
              <CardHeader title="Notifications" subtitle="Preferencias locales; envío no conectado" action={<Bell size={18} className="text-text-muted" />} />
              <ul className="space-y-3">
                {[
                  { key: 'anomalyEmail', label: 'Anomaly alerts', desc: 'Preferencia local; requiere conectar un proveedor de email.' },
                  { key: 'covenantBreaches', label: 'Covenant breaches', desc: 'Preferencia local; requiere un servicio de alertas.' },
                  { key: 'forecastRisks', label: 'Forecast risks', desc: 'Preferencia local; requiere servicio de alertas.' },
                  { key: 'weeklyDigest', label: 'Weekly digest', desc: 'Preferencia local; resumen programado todavía no conectado.' },
                ].map((item) => (
                  <li key={item.key} className="flex items-start justify-between gap-4 py-2 border-b border-border/60 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-text">{item.label}</p>
                      <p className="text-xs text-text-muted mt-0.5">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={notifications[item.key]}
                      onClick={() => toggle(item.key)}
                      className={`relative h-6 w-11 rounded-full transition-colors shrink-0 ${
                        notifications[item.key] ? 'bg-primary' : 'bg-bg-hover border border-border'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                          notifications[item.key] ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <CardHeader title="Agent configuration" subtitle="Autonomous decisioning scope" action={<Bot size={18} className="text-accent-light" />} />
              <p className="text-sm text-text-muted mb-4">
                Define the actions the autonomous agent is allowed to propose. All actions require human approval before execution.
              </p>
              <div className="flex flex-wrap gap-2">
                {['Reallocate budget', 'Flag vendor for review', 'Adjust forecast assumptions', 'Trigger cash sweep'].map((cap) => (
                  <Badge key={cap} tone="accent">{cap}</Badge>
                ))}
              </div>
              <div className="mt-4">
                <p className="text-xs text-text-muted">Las capacidades de ejecución externa permanecen deshabilitadas en el piloto.</p>
              </div>
            </Card>

            <Card>
              <CardHeader title="Data & security" subtitle="Connectors and access" action={<Shield size={18} className="text-success-light" />} />
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-text"><Database size={16} /> Accounting connector</span>
                  <Badge tone="neutral">Not connected</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-text"><Shield size={16} /> Two-factor auth</span>
                  <Badge tone="neutral">No configurado</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-text"><Database size={16} /> Data residency</span>
                  <Badge tone="neutral">Servidor propio pendiente</Badge>
                </div>
                <Link to="/operations" className="text-primary-light underline">Manage integrations</Link>
              </div>
            </Card>
          </div>
        </PageContainer>
      </div>
    </div>
  );
}
