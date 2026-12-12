import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../app/AppContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { AssociationDiagram } from '../../components/associations/AssociationDiagram';
import { TextSelect } from '../../components/common/FormField';

export function AssociationsPage() {
  const {
    data,
    canManageAssociations,
    selectedSiteId,
    setSelectedSiteId,
    toggleAssociation,
    getProductNames,
  } = useApp();

  const initialSite =
    selectedSiteId === 'all' ? data.sites[0]?.id ?? '' : selectedSiteId;
  const [siteId, setSiteId] = useState(initialSite);

  const siteTanks = useMemo(
    () => data.tanks.filter((t) => t.siteId === siteId),
    [data.tanks, siteId],
  );
  const siteWells = useMemo(
    () => data.wells.filter((w) => w.siteId === siteId),
    [data.wells, siteId],
  );

  return (
    <div>
      <PageHeader
        title="Tank ↔ Well Associations"
        subtitle={
          canManageAssociations
            ? 'Link chemical tanks to production wells (Sales and Field Technician). Products on each well are derived from linked tanks.'
            : 'Read-only view of tank–well allocations. Switch to Sales or Field Technician to edit associations.'
        }
      />

      {canManageAssociations ? (
        <div className="alert alert-info" style={{ marginBottom: '1rem' }}>
          Rules enforced live: max <strong>3 products</strong> per well;{' '}
          <strong>Product A and Product C</strong> cannot share a well.
        </div>
      ) : null}

      <div className="panel" style={{ marginBottom: '1rem' }}>
        <div className="panel-body form-grid">
          <TextSelect
            id="assoc-site"
            label="Working Site"
            value={siteId}
            onChange={(e) => {
              setSiteId(e.target.value);
              setSelectedSiteId(e.target.value);
            }}
          >
            {data.sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </TextSelect>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3>Injection map (diagram view)</h3>
        </div>
        <div className="panel-body">
          {siteTanks.length === 0 || siteWells.length === 0 ? (
            <p className="muted">
              This Site needs at least one tank and one well. Register equipment
              as Sales first.
            </p>
          ) : (
            <AssociationDiagram
              tanks={siteTanks}
              wells={siteWells}
              products={data.products}
              canEdit={canManageAssociations}
              onToggle={toggleAssociation}
            />
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3>Association table — {data.sites.find((s) => s.id === siteId)?.name}</h3>
        </div>
        <div className="panel-body table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tank</th>
                <th>Tank product</th>
                <th>Well</th>
                <th>Well products (derived)</th>
              </tr>
            </thead>
            <tbody>
              {data.associations
                .filter((a) => {
                  const tank = data.tanks.find((t) => t.id === a.tankId);
                  return tank?.siteId === siteId;
                })
                .map((a) => {
                  const tank = data.tanks.find((t) => t.id === a.tankId);
                  const well = data.wells.find((w) => w.id === a.wellId);
                  const tankProduct = data.products.find(
                    (p) => p.id === tank?.productId,
                  );
                  return (
                    <tr key={a.id}>
                      <td>
                        {tank ? (
                          <Link to={`/equipment/tanks/${tank.id}`}>{tank.name}</Link>
                        ) : (
                          a.tankId
                        )}
                      </td>
                      <td>
                        {tankProduct ? (
                          <span
                            className="product-pill"
                            style={{ background: tankProduct.color }}
                          >
                            {tankProduct.code}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        {well ? (
                          <Link to={`/equipment/wells/${well.id}`}>{well.name}</Link>
                        ) : (
                          a.wellId
                        )}
                      </td>
                      <td>
                        {well
                          ? getProductNames(well.chemicalProductIds).join(', ') ||
                            '—'
                          : '—'}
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
