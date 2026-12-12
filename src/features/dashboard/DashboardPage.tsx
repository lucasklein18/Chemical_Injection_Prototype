import { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Beaker,
  Cylinder,
  Droplets,
  Factory,
  Gauge,
  Timer,
  AlertTriangle,
  Clock3,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../app/AppContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { MetricCard } from '../../components/common/MetricCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { TankLevelGrid } from '../../components/common/TankLevelVisual';
import { TextSelect } from '../../components/common/FormField';
import type { TankThresholdStatus } from '../../types';
import { fillLevelPercent, formatNumber } from '../../utils/format';
import { getTankThresholdStatus } from '../../utils/tankStatus';
import { buildMock12hFillHistory } from '../../utils/mockHistory';

export function DashboardPage() {
  const {
    currentUser,
    data,
    filteredTanks,
    filteredWells,
    filteredSites,
    selectedSiteId,
    setSelectedSiteId,
  } = useApp();

  const [selectedTankId, setSelectedTankId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<TankThresholdStatus | null>(
    null,
  );
  const isSupport = currentUser.role === 'Support / Backoffice';
  const isSales = currentUser.role === 'Sales';

  const critical = filteredTanks.filter(
    (t) => getTankThresholdStatus(t, data.planningHorizonDays) === 'At/Below 20%',
  );
  const approaching = filteredTanks.filter(
    (t) =>
      getTankThresholdStatus(t, data.planningHorizonDays) === 'Approaching 20%',
  );
  const normal = filteredTanks.filter(
    (t) => getTankThresholdStatus(t, data.planningHorizonDays) === 'Normal',
  );

  const boardTanks = statusFilter
    ? filteredTanks.filter(
        (t) => getTankThresholdStatus(t, data.planningHorizonDays) === statusFilter,
      )
    : filteredTanks;

  function toggleStatusFilter(status: TankThresholdStatus) {
    setStatusFilter((prev) => (prev === status ? null : status));
    setSelectedTankId(null);
  }

  const avgFill =
    filteredTanks.length === 0
      ? 0
      : filteredTanks.reduce(
          (sum, t) => sum + fillLevelPercent(t.chemicalVolume, t.capacity),
          0,
        ) / filteredTanks.length;

  const totalVolume = filteredTanks.reduce((s, t) => s + t.chemicalVolume, 0);
  const avgAutonomy =
    filteredTanks.length === 0
      ? 0
      : filteredTanks.reduce((s, t) => s + t.autonomyDays, 0) / filteredTanks.length;
  const avgInjection =
    filteredTanks.length === 0
      ? 0
      : filteredTanks.reduce((s, t) => s + t.injectionRate, 0) / filteredTanks.length;
  const totalConsumption = filteredWells.reduce(
    (s, w) => s + w.estimatedConsumption,
    0,
  );
  const avgProduction =
    filteredWells.length === 0
      ? 0
      : filteredWells.reduce((s, w) => s + w.production, 0) / filteredWells.length;

  const siteSummaries = (
    selectedSiteId === 'all'
      ? filteredSites
      : filteredSites.filter((s) => s.id === selectedSiteId)
  ).map((site) => {
    const tanks = data.tanks.filter((t) => t.siteId === site.id);
    const wells = data.wells.filter((w) => w.siteId === site.id);
    const below = tanks.filter(
      (t) => getTankThresholdStatus(t, data.planningHorizonDays) === 'At/Below 20%',
    ).length;
    const near = tanks.filter(
      (t) =>
        getTankThresholdStatus(t, data.planningHorizonDays) === 'Approaching 20%',
    ).length;
    const minAutonomy =
      tanks.length === 0 ? 0 : Math.min(...tanks.map((t) => t.autonomyDays));
    return { site, tanks, wells, below, near, minAutonomy };
  });

  const selectedTank =
    filteredTanks.find((t) => t.id === selectedTankId) ??
    data.tanks.find((t) => t.id === selectedTankId) ??
    null;

  const history12h = useMemo(
    () => (selectedTank ? buildMock12hFillHistory(selectedTank) : []),
    [selectedTank],
  );

  const selectedProduct = selectedTank
    ? data.products.find((p) => p.id === selectedTank.productId)
    : undefined;

  function handleSelectTank(tankId: string) {
    setSelectedTankId((prev) => (prev === tankId ? null : tankId));
  }

  if (isSupport) {
    return <Navigate to="/administration" replace />;
  }

  return (
    <div>
      <PageHeader
        title={isSales ? 'Sales Dashboard' : 'Operational Dashboard'}
        subtitle={
          isSales
            ? 'Plan chemical deliveries using tank autonomy to the 20% threshold and estimated well consumption.'
            : 'Monitor tank volumes, autonomy and well consumption using simulated measurements.'
        }
        actions={
          <TextSelect
            id="dashboard-site-filter"
            label="Site filter"
            value={selectedSiteId}
            onChange={(e) =>
              setSelectedSiteId(
                e.target.value === 'all' ? 'all' : e.target.value,
              )
            }
          >
            <option value="all">All Sites</option>
            {data.sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </TextSelect>
        }
      />

      <div className="metric-grid">
        <MetricCard
          icon={<Cylinder size={14} aria-hidden />}
          label="Current Tank Volume"
          value={formatNumber(totalVolume, 0)}
          hint="Sum of latest mock volumes"
        />
        <MetricCard
          icon={<Gauge size={14} aria-hidden />}
          label="Avg Tank Fill Level"
          value={`${formatNumber(avgFill, 1)}%`}
          hint="Volume ÷ registered capacity"
        />
        <MetricCard
          icon={<Timer size={14} aria-hidden />}
          label="Avg Tank Autonomy"
          value={`${formatNumber(avgAutonomy, 1)} d`}
          hint="Illustrative estimate — method not confirmed"
        />
        <MetricCard
          icon={<Droplets size={14} aria-hidden />}
          label="Avg Injection Rate"
          value={formatNumber(avgInjection, 1)}
          hint="Illustrative mock value"
        />
        <MetricCard
          icon={<Beaker size={14} aria-hidden />}
          label="Est. Consumption (Wells)"
          value={formatNumber(totalConsumption, 1)}
          hint="Illustrative — formula not validated"
        />
        <MetricCard
          icon={<Factory size={14} aria-hidden />}
          label="Avg Well Production"
          value={formatNumber(avgProduction, 0)}
          hint="Latest mock production readings"
        />
      </div>

      <div className="metric-grid">
        <MetricCard
          icon={<AlertTriangle size={14} aria-hidden />}
          label="Tanks At/Below 20%"
          value={critical.length}
          hint="Click to filter board"
          tone="critical"
          switchable
          selected={statusFilter === 'At/Below 20%'}
          onClick={() => toggleStatusFilter('At/Below 20%')}
        />
        <MetricCard
          icon={<Clock3 size={14} aria-hidden />}
          label="Approaching 20%"
          value={approaching.length}
          hint="Click to filter board"
          tone="warning"
          switchable
          selected={statusFilter === 'Approaching 20%'}
          onClick={() => toggleStatusFilter('Approaching 20%')}
        />
        <MetricCard
          icon={<CheckCircle2 size={14} aria-hidden />}
          label="Normal Tanks"
          value={normal.length}
          hint="Click to filter board"
          tone="success"
          switchable
          selected={statusFilter === 'Normal'}
          onClick={() => toggleStatusFilter('Normal')}
        />
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3>Tank level board</h3>
          <span className="illust-note">
            {statusFilter
              ? `Filtered: ${statusFilter} — click the KPI again to clear`
              : 'Visual fill vs 20% threshold — click a tank for 12h trend'}
          </span>
        </div>
        <div className="panel-body">
          {boardTanks.length === 0 ? (
            <EmptyState
              title={
                statusFilter
                  ? 'No tanks match this KPI filter.'
                  : 'No tanks in this view.'
              }
            />
          ) : (
            <TankLevelGrid
              tanks={boardTanks}
              products={data.products}
              sites={data.sites}
              planningHorizonDays={data.planningHorizonDays}
              selectedTankId={selectedTankId}
              onSelectTank={handleSelectTank}
            />
          )}
        </div>
      </div>

      {selectedTank ? (
        <div className="panel" style={{ marginTop: '1rem' }}>
          <div className="panel-header">
            <h3>
              {selectedTank.name} — fill level last 12h
              {selectedProduct ? ` (${selectedProduct.name})` : ''}
            </h3>
            <Link
              className="btn btn-secondary"
              to={`/equipment/tanks/${selectedTank.id}`}
            >
              Open tank detail
            </Link>
          </div>
          <div className="panel-body">
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <LineChart data={history12h}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip formatter={(value) => [`${value}%`, 'Fill level']} />
                  <Line
                    type="monotone"
                    dataKey="fill"
                    name="Fill level %"
                    stroke={selectedProduct?.color ?? '#16355a'}
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="illust-note">
              Mock 12-hour trend — illustrative demo series (not live telemetry).
            </p>
          </div>
        </div>
      ) : null}

      <div className="two-col" style={{ marginTop: '1rem' }}>
        <div className="panel">
          <div className="panel-header">
            <h3>Tanks at or approaching 20% threshold</h3>
          </div>
          <div className="panel-body table-wrap">
            {critical.length + approaching.length === 0 ? (
              <EmptyState title="No tanks require attention in this view." />
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tank</th>
                    <th>Site</th>
                    <th>Fill %</th>
                    <th>Autonomy</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...critical, ...approaching].map((t) => {
                    const status = getTankThresholdStatus(
                      t,
                      data.planningHorizonDays,
                    );
                    const site = data.sites.find((s) => s.id === t.siteId);
                    return (
                      <tr key={t.id}>
                        <td>
                          <Link to={`/equipment/tanks/${t.id}`}>{t.name}</Link>
                        </td>
                        <td>{site?.name ?? '—'}</td>
                        <td>
                          {formatNumber(
                            fillLevelPercent(t.chemicalVolume, t.capacity),
                            1,
                          )}
                          %
                        </td>
                        <td>{formatNumber(t.autonomyDays, 0)} d</td>
                        <td>
                          <StatusBadge status={status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            <p className="illust-note" style={{ marginTop: '0.75rem' }}>
              “Approaching 20%” uses a demo planning horizon (
              {data.planningHorizonDays} days).
            </p>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Site-level summary</h3>
          </div>
          <div className="panel-body table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Site</th>
                  <th>Tanks</th>
                  <th>Wells</th>
                  <th>Min autonomy</th>
                  <th>≤20%</th>
                  <th>Approaching</th>
                </tr>
              </thead>
              <tbody>
                {siteSummaries.map(
                  ({ site, tanks, wells, below, near, minAutonomy }) => (
                    <tr key={site.id}>
                      <td>
                        <Link to={`/sites/${site.id}`}>{site.name}</Link>
                      </td>
                      <td>{tanks.length}</td>
                      <td>{wells.length}</td>
                      <td>{formatNumber(minAutonomy, 0)} d</td>
                      <td>{below}</td>
                      <td>{near}</td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
