import { Link } from 'react-router-dom';
import { useApp } from '../../app/AppContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { formatNumber } from '../../utils/format';

export function WellsPage() {
  const { data, filteredWells, canManageEquipment } = useApp();

  return (
    <div>
      <PageHeader
        title="Wells"
        subtitle="Production wells with associated tanks and derived chemical products."
        crumbs={[{ label: 'Equipment' }, { label: 'Wells' }]}
        actions={
          canManageEquipment ? (
            <Link className="btn" to="/equipment/wells/new">
              Add Well
            </Link>
          ) : (
            <span className="muted" style={{ fontSize: '0.85rem' }}>
              Only Sales can create well records.
            </span>
          )
        }
      />

      <div className="panel">
        <div className="panel-body table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Well</th>
                <th>Site</th>
                <th>Latest Production</th>
                <th>Associated Tanks</th>
                <th>Chemical Products</th>
                <th>Est. Consumption</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredWells.map((w) => {
                const site = data.sites.find((s) => s.id === w.siteId);
                const tanks = data.tanks
                  .filter((t) => w.associatedTankIds.includes(t.id))
                  .map((t) => t.name);
                return (
                  <tr key={w.id}>
                    <td>
                      <Link to={`/equipment/wells/${w.id}`}>{w.name}</Link>
                    </td>
                    <td>{site?.name ?? '—'}</td>
                    <td>{formatNumber(w.production, 0)}</td>
                    <td>{tanks.join(', ') || '—'}</td>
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
                        {w.chemicalProductIds.length === 0 ? '—' : null}
                      </div>
                    </td>
                    <td>{formatNumber(w.estimatedConsumption, 1)}</td>
                    <td>
                      {canManageEquipment ? (
                        <Link
                          className="btn btn-ghost"
                          to={`/equipment/wells/${w.id}/edit`}
                        >
                          Edit
                        </Link>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="illust-note" style={{ marginTop: '0.75rem' }}>
            Products are derived from linked tanks. Max 3 products; A and C cannot
            coexist.
          </p>
        </div>
      </div>
    </div>
  );
}
