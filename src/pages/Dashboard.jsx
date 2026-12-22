import React, { useMemo, useState, useRef, useCallback } from 'react';
import { DollarSign, TrendingUp, Wallet, Percent } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';
import PageContainer from '../components/layout/PageContainer';
import MetricCard from '../components/charts/MetricCard';
import LineChart from '../components/charts/LineChart';
import BarChart from '../components/charts/BarChart';
import Card, { CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useIsMobile } from '../hooks/useMediaQuery';
import { fmt } from '../utils/formatters';
import { monthlyCSV } from '../services/core/WorkspaceData';
import { useData } from '../context/DataContext';
import { KPICalculator } from '../services/financial/KPICalculator';
import { CashFlowService } from '../services/financial/CashFlowService';

export default function Dashboard() {
  const {data,workspace,profile,hasData} = useData();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const menuTriggerRef = useRef(null);

  const kpis = useMemo(() => KPICalculator.fromMonthly(data), [data]);
  const cashSeries = useMemo(
    () => CashFlowService.monthlyNetFlow(data),
    [data],
  );

  const revenueSeries = data.map((d) => ({
    label: d.month.slice(5),
    revenue: d.revenue,
    expenses: d.expenses,
  }));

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
        <PageContainer
          title={'Financial overview · '+profile.name}
          description="Latest KPIs and monthly performance. Cash balance is imported, not bank-reconciled."
          actions={<Button variant="secondary" size="sm" disabled={!hasData} onClick={()=>{const url=URL.createObjectURL(new Blob([monthlyCSV(data)],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download=workspace+'-financials.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}}>Export</Button>}
        >
          {!hasData && <p className="mb-4 text-text-muted">Sin datos financieros. Importa un CSV o conecta el servidor desde Operations.</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <MetricCard label="Total revenue" currency={profile.currency} value={hasData?kpis.totalRevenue:null} icon={DollarSign} tone="primary" delta={kpis.revenueGrowth} />
            <MetricCard label="Net margin" value={hasData?kpis.netMargin:null} format="percent" icon={Percent} tone="success" delta={kpis.marginDelta} deltaUnit="pp" />
            <MetricCard label="Cash position" currency={profile.currency} value={hasData?kpis.cashPosition:null} icon={Wallet} tone="accent" />
            <MetricCard label="Cash runway" value={hasData?kpis.runwayMonths:null} format="months" icon={TrendingUp} tone="neutral" hint="months at current burn" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            <Card>
              <CardHeader title="Revenue vs expenses" subtitle={profile.currency+' · períodos importados'} />
              <BarChart data={revenueSeries} series={[{ key: 'revenue', name: 'Revenue' }, { key: 'expenses', name: 'Expenses' }]} showLegend />
            </Card>
            <Card>
              <CardHeader title="Cash position" subtitle={profile.currency+' · cierre mensual'} />
              <LineChart
                data={data.map((d) => ({ label: d.month.slice(5), cash: d.cash }))}
                series={[{ key: 'cash', name: 'Cash', color: '#10B981' }]}
                valueFormatter={fmt.compact}
              />
            </Card>
          </div>

          <Card>
            <CardHeader title="Ingresos menos gastos" subtitle="Proxy mensual; no flujo bancario conciliado" />
            <BarChart
              data={cashSeries}
              series={[{ key: 'net', name: 'Net flow', color: '#8B5CF6' }]}
            />
          </Card>
        </PageContainer>
      </div>
    </div>
  );
}
