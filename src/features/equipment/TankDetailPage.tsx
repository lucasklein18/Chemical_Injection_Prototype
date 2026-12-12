import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../app/AppContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { MetricCard } from '../../components/common/MetricCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { TankLevelVisual } from '../../components/common/TankLevelVisual';
import { fillLevelPercent, formatDateTime, formatNumber } from '../../utils/format';
import { getTankThresholdStatus } from '../../utils/tankStatus';

export function TankDetailPage() {
  const { tankId } = useParams();
  const navigate = useNavigate();
  const { data, canManageEquipment, deleteTank } = useApp();
  const tank = data.tanks.find((t) => t.id === tankId);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState('');

  if (!tank) {
    return (
      <div className="alert alert-error">
        Tank not found. <Link to="/equipment/tanks">Back to Tanks</Link>
      </div>
    );
  }

  const site = data.sites.find((s) => s.id === tank.siteId);
  const product = data.products.find((p) => p.id === tank.productId);
  const wells = data.wells.filter((w) => tank.associatedWellIds.includes(w.id));
  const fill = fillLevelPercent(tank.chemicalVolume, tank.capacity);
  const status = getTankThresholdStatus(tank, data.planningHorizonDays);

  function onDelete() {
    const result = deleteTank(tank!.id);
    if (!result.ok) {
      setError(result.error);
      setConfirmOpen(false);
      return;
    }
    navigate('/equipment/tanks');
  }

  return (
    <div>
      <PageHeader
        title={tank.name}
        subtitle={`${site?.name ?? 'Unknown Site'} · ${tank.constructionMaterial}`}
        crumbs={[
          { label: 'Equipment' },
          { label: 'Tanks', to: '/equipment/tanks' },
          { label: tank.name },
        ]}
        actions={
          canManageEquipment ? (
            <>
              <Link
                className="btn btn-secondary"
                to={`/equipment/tanks/${tank.id}/edit`}
              >
                Edit Tank
              </Link>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setConfirmOpen(true)}
              >
                Delete
              </button>
            </>
          ) : null
        }
      />

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="row" style={{ marginBottom: '1rem' }}>
        <StatusBadge status={status} />
        {product ? (
          <span className="product-pill" style={{ background: product.color }}>
            {product.name}
          </span>
        ) : null}
        <span className="badge badge-neutral">Simulated measurement data</span>
      </div>

      <div className="two-col">
        <TankLevelVisual
          tank={tank}
          product={product}
          siteName={site?.name}
          planningHorizonDays={data.planningHorizonDays}
        />
        <div className="metric-grid" style={{ marginBottom: 0 }}>
          <MetricCard label="Capacity" value={formatNumber(tank.capacity, 0)} />
          <MetricCard
            label="Current Volume"
            value={formatNumber(tank.chemicalVolume, 0)}
            hint="Latest mock volume reading"
          />
          <MetricCard label="Fill Level" value={`${formatNumber(fill, 1)}%`} />
          <MetricCard
            label="Injection Rate"
            value={formatNumber(tank.injectionRate, 1)}
            hint="Illustrative — source/formula not confirmed"
          />
          <MetricCard
            label="Autonomy"
            value={`${formatNumber(tank.autonomyDays, 0)} days`}
            hint="Illustrative estimate until 20% threshold"
          />
          <MetricCard
            label="Last mock measurement"
            value={formatDateTime(tank.lastMeasurementAt)}
          />
        </div>
      </div>

      <div className="panel" style={{ marginTop: '1rem' }}>
        <div className="panel-header">
          <h3>Associated wells (many-to-many)</h3>
        </div>
        <div className="panel-body table-wrap">
          {wells.length === 0 ? (
            <p className="muted">
              No wells associated.{' '}
              <Link to="/associations">Open Associations</Link>
            </p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Well</th>
                  <th>Production</th>
                  <th>Products</th>
                  <th>Est. consumption</th>
                </tr>
              </thead>
              <tbody>
                {wells.map((w) => (
                  <tr key={w.id}>
                    <td>
                      <Link to={`/equipment/wells/${w.id}`}>{w.name}</Link>
                    </td>
                    <td>{formatNumber(w.production, 0)}</td>
                    <td>
                      <div className="product-chips">
                        {w.chemicalProductIds.map((id) => {
                          const p = data.products.find((x) => x.id === id);
                          return p ? (
                            <span
                              key={id}
                              className="product-pill"
                              style={{ background: p.color }}
                            >
                              {p.code}
                            </span>
                          ) : null;
                        })}
                      </div>
                    </td>
                    <td>{formatNumber(w.estimatedConsumption, 1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="illust-note" style={{ marginTop: '0.75rem' }}>
            One tank may serve multiple wells.
          </p>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete tank?"
        message={`Delete ${tank.name}? Associations to wells will be removed.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setConfirmOpen(false)}
        onConfirm={onDelete}
      />
    </div>
  );
}
