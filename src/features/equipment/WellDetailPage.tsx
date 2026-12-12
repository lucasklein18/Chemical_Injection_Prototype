import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../app/AppContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { MetricCard } from '../../components/common/MetricCard';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatDateTime, formatNumber } from '../../utils/format';

export function WellDetailPage() {
  const { wellId } = useParams();
  const navigate = useNavigate();
  const { data, canManageEquipment, deleteWell } = useApp();
  const well = data.wells.find((w) => w.id === wellId);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState('');

  if (!well) {
    return (
      <div className="alert alert-error">
        Well not found. <Link to="/equipment/wells">Back to Wells</Link>
      </div>
    );
  }

  const site = data.sites.find((s) => s.id === well.siteId);
  const tanks = data.tanks.filter((t) => well.associatedTankIds.includes(t.id));

  function onDelete() {
    const result = deleteWell(well!.id);
    if (!result.ok) {
      setError(result.error);
      setConfirmOpen(false);
      return;
    }
    navigate('/equipment/wells');
  }

  return (
    <div>
      <PageHeader
        title={well.name}
        subtitle={`${site?.name ?? 'Unknown Site'}`}
        crumbs={[
          { label: 'Equipment' },
          { label: 'Wells', to: '/equipment/wells' },
          { label: well.name },
        ]}
        actions={
          canManageEquipment ? (
            <>
              <Link
                className="btn btn-secondary"
                to={`/equipment/wells/${well.id}/edit`}
              >
                Edit Well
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

      <div className="metric-grid">
        <MetricCard
          label="Latest Production"
          value={formatNumber(well.production, 0)}
          hint="Mock individual production reading"
        />
        <MetricCard
          label="Est. Chemical Consumption"
          value={formatNumber(well.estimatedConsumption, 1)}
          hint="Illustrative — formula not validated"
        />
        <MetricCard
          label="Last mock measurement"
          value={formatDateTime(well.lastMeasurementAt)}
        />
      </div>

      <div className="two-col">
        <div className="panel">
          <div className="panel-header">
            <h3>Associated tanks</h3>
          </div>
          <div className="panel-body">
            {tanks.length === 0 ? (
              <p className="muted">
                No tanks associated.{' '}
                <Link to="/associations">Open Associations</Link>
              </p>
            ) : (
              <ul>
                {tanks.map((t) => {
                  const product = data.products.find((p) => p.id === t.productId);
                  return (
                    <li key={t.id}>
                      <Link to={`/equipment/tanks/${t.id}`}>{t.name}</Link>
                      {product ? (
                        <>
                          {' '}
                          <span
                            className="product-pill"
                            style={{ background: product.color }}
                          >
                            {product.code}
                          </span>
                        </>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
        <div className="panel">
          <div className="panel-header">
            <h3>Chemical products (derived)</h3>
          </div>
          <div className="panel-body">
            {well.chemicalProductIds.length === 0 ? (
              <p className="muted">No products — link tanks via Associations.</p>
            ) : (
              <div className="product-chips">
                {well.chemicalProductIds.map((id) => {
                  const p = data.products.find((x) => x.id === id);
                  return p ? (
                    <span
                      key={id}
                      className="product-pill"
                      style={{ background: p.color }}
                    >
                      {p.name}
                    </span>
                  ) : null;
                })}
              </div>
            )}
            <p className="illust-note" style={{ marginTop: '0.75rem' }}>
              Max 3 products per well. Product A and Product C cannot coexist.
            </p>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete well?"
        message={`Delete ${well.name}? Tank associations to this well will be removed.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setConfirmOpen(false)}
        onConfirm={onDelete}
      />
    </div>
  );
}
