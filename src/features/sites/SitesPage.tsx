import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../app/AppContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { TextInput, TextSelect } from '../../components/common/FormField';
import { getTankThresholdStatus } from '../../utils/tankStatus';
import { formatNumber } from '../../utils/format';

export function SitesPage() {
  const { data, canManageEquipment, addSite } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [locationLabel, setLocationLabel] = useState('');
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const rows = data.sites.map((site) => {
    const tanks = data.tanks.filter((t) => t.siteId === site.id);
    const wells = data.wells.filter((w) => w.siteId === site.id);
    const below = tanks.filter(
      (t) => getTankThresholdStatus(t, data.planningHorizonDays) === 'At/Below 20%',
    ).length;
    const approaching = tanks.filter(
      (t) =>
        getTankThresholdStatus(t, data.planningHorizonDays) === 'Approaching 20%',
    ).length;
    const minAutonomy =
      tanks.length === 0 ? null : Math.min(...tanks.map((t) => t.autonomyDays));
    return { site, tanks: tanks.length, wells: wells.length, below, approaching, minAutonomy };
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    const result = addSite({ name, locationLabel, status });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSuccess(`Site “${result.site.name}” created.`);
    setName('');
    setLocationLabel('');
    setStatus('Active');
    setShowForm(false);
  }

  return (
    <div>
      <PageHeader
        title="Sites"
        subtitle="Organizational structure for multi-Site equipment and associations (BR-001)."
        actions={
          canManageEquipment ? (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setShowForm((v) => !v);
                setError('');
                setSuccess('');
              }}
            >
              {showForm ? 'Cancel' : 'Add Site'}
            </button>
          ) : null
        }
      />

      {success ? <div className="alert alert-success">{success}</div> : null}

      {showForm && canManageEquipment ? (
        <div className="panel">
          <div className="panel-header">
            <h3>Register Site</h3>
          </div>
          <div className="panel-body">
            <form onSubmit={onSubmit} className="stack">
              <div className="form-grid">
                <TextInput
                  id="site-name"
                  label="Site name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <TextInput
                  id="site-location"
                  label="Location label"
                  value={locationLabel}
                  onChange={(e) => setLocationLabel(e.target.value)}
                  hint="Fictional / general label only"
                />
                <TextSelect
                  id="site-status"
                  label="Status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'Active' | 'Inactive')}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </TextSelect>
              </div>
              {error ? <div className="alert alert-error">{error}</div> : null}
              <div className="row">
                <button type="submit" className="btn">
                  Save Site
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <div className="panel">
        <div className="panel-body table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Site</th>
                <th>Location</th>
                <th>Status</th>
                <th>Tanks</th>
                <th>Wells</th>
                <th>Min autonomy</th>
                <th>≤20%</th>
                <th>Approaching</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.site.id}>
                  <td>
                    <Link to={`/sites/${r.site.id}`}>{r.site.name}</Link>
                  </td>
                  <td>{r.site.locationLabel}</td>
                  <td>{r.site.status}</td>
                  <td>{r.tanks}</td>
                  <td>{r.wells}</td>
                  <td>
                    {r.minAutonomy === null
                      ? '—'
                      : `${formatNumber(r.minAutonomy, 0)} d`}
                  </td>
                  <td>{r.below}</td>
                  <td>{r.approaching}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
