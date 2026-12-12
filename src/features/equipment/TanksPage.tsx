import { Link } from 'react-router-dom';
import { useApp } from '../../app/AppContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { fillLevelPercent, formatNumber } from '../../utils/format';
import { getTankThresholdStatus } from '../../utils/tankStatus';

export function TanksPage() {
  const { data, filteredTanks, canManageEquipment } = useApp();

  return (
    <div>
      <PageHeader
        title="Tanks"
        subtitle="Chemical injection tanks with capacity, product, volume and threshold status."
        crumbs={[{ label: 'Equipment' }, { label: 'Tanks' }]}
        actions={
          canManageEquipment ? (
            <Link className="btn" to="/equipment/tanks/new">
              Add Tank
            </Link>
          ) : (
            <span className="muted" style={{ fontSize: '0.85rem' }}>
              Only Sales can create tank records.
            </span>
          )
        }
      />

      <div className="panel">
        <div className="panel-body table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tank</th>
                <th>Site</th>
                <th>Product</th>
                <th>Capacity</th>
                <th>Material</th>
                <th>Current Volume</th>
                <th>Fill Level</th>
                <th>Autonomy</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredTanks.map((t) => {
                const site = data.sites.find((s) => s.id === t.siteId);
                const product = data.products.find((p) => p.id === t.productId);
                const fill = fillLevelPercent(t.chemicalVolume, t.capacity);
                return (
                  <tr key={t.id}>
                    <td>
                      <Link to={`/equipment/tanks/${t.id}`}>{t.name}</Link>
                    </td>
                    <td>{site?.name ?? '—'}</td>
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
                    <td>{t.constructionMaterial}</td>
                    <td>{formatNumber(t.chemicalVolume, 0)}</td>
                    <td>{formatNumber(fill, 1)}%</td>
                    <td>{formatNumber(t.autonomyDays, 0)} d</td>
                    <td>
                      <StatusBadge
                        status={getTankThresholdStatus(t, data.planningHorizonDays)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
