import { Link, useParams } from 'react-router-dom';
import { useApp } from '../../app/AppContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { MetricCard } from '../../components/common/MetricCard';
import { fillLevelPercent, formatNumber } from '../../utils/format';
import { getTankThresholdStatus } from '../../utils/tankStatus';

export function SiteDetailPage() {
  const { siteId } = useParams();
  const { data, getProductNames, canManageEquipment } = useApp();
  const site = data.sites.find((s) => s.id === siteId);

  if (!site) {
    return (
      <div className="alert alert-error">
        Site not found. <Link to="/sites">Back to Sites</Link>
      </div>
    );
  }

  const tanks = data.tanks.filter((t) => t.siteId === site.id);
  const wells = data.wells.filter((w) => w.siteId === site.id);
  const totalVolume = tanks.reduce((s, t) => s + t.chemicalVolume, 0);
  const avgFill =
    tanks.length === 0
      ? 0
      : tanks.reduce(
          (s, t) => s + fillLevelPercent(t.chemicalVolume, t.capacity),
          0,
        ) / tanks.length;

  const addTankHref = `/equipment/tanks/new?siteId=${encodeURIComponent(site.id)}&returnTo=site`;
  const addWellHref = `/equipment/wells/new?siteId=${encodeURIComponent(site.id)}&returnTo=site`;

  return (
    <div>
      <PageHeader
        title={site.name}
        subtitle={`${site.locationLabel} · ${site.status}`}
        crumbs={[
          { label: 'Sites', to: '/sites' },
          { label: site.name },
        ]}
      />

      <div className="metric-grid">
        <MetricCard label="Tanks" value={tanks.length} />
        <MetricCard label="Wells" value={wells.length} />
        <MetricCard
          label="Total tank volume"
          value={formatNumber(totalVolume, 0)}
          hint="Sample volume units"
        />
        <MetricCard label="Avg fill level" value={`${formatNumber(avgFill, 1)}%`} />
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3>Tanks at this Site</h3>
          {canManageEquipment ? (
            <Link className="btn btn-secondary" to={addTankHref}>
              Add Tank
            </Link>
          ) : null}
        </div>
        <div className="panel-body table-wrap">
          {tanks.length === 0 ? (
            <p className="muted">
              No tanks yet.
              {canManageEquipment ? (
                <>
                  {' '}
                  <Link to={addTankHref}>Register the first tank</Link>
                </>
              ) : null}
            </p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tank</th>
                  <th>Product</th>
                  <th>Capacity</th>
                  <th>Volume</th>
                  <th>Fill %</th>
                  <th>Autonomy</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {tanks.map((t) => {
                  const product = data.products.find((p) => p.id === t.productId);
                  return (
                    <tr key={t.id}>
                      <td>
                        <Link to={`/equipment/tanks/${t.id}`}>{t.name}</Link>
                      </td>
                      <td>
                        {product ? (
                          <span
                            className="product-pill"
                            style={{ background: product.color }}
                          >
                            {product.code}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>{formatNumber(t.capacity, 0)}</td>
                      <td>{formatNumber(t.chemicalVolume, 0)}</td>
                      <td>
                        {formatNumber(
                          fillLevelPercent(t.chemicalVolume, t.capacity),
                          1,
                        )}
                        %
                      </td>
                      <td>{formatNumber(t.autonomyDays, 0)} d</td>
                      <td>
                        <StatusBadge
                          status={getTankThresholdStatus(
                            t,
                            data.planningHorizonDays,
                          )}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3>Wells at this Site</h3>
          {canManageEquipment ? (
            <Link className="btn btn-secondary" to={addWellHref}>
              Add Well
            </Link>
          ) : null}
        </div>
        <div className="panel-body table-wrap">
          {wells.length === 0 ? (
            <p className="muted">
              No wells yet.
              {canManageEquipment ? (
                <>
                  {' '}
                  <Link to={addWellHref}>Register the first well</Link>
                </>
              ) : null}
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
                    <td>{getProductNames(w.chemicalProductIds).join(', ') || '—'}</td>
                    <td>{formatNumber(w.estimatedConsumption, 1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
