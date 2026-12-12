import { useApp } from '../../app/AppContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { AccessRestricted } from '../../components/common/AccessRestricted';
import { RoleBadge } from '../../components/common/StatusBadge';
import { formatDateTime } from '../../utils/format';
import type { UserRole } from '../../types';

const ROLES: UserRole[] = ['Sales', 'Field Technician', 'Support / Backoffice'];

type SensorStatus = 'Online' | 'Degraded' | 'Offline';

interface MockSensorRow {
  id: string;
  sensor: string;
  site: string;
  status: SensorStatus;
  lastCheck: string;
  nextMaintenance: string;
}

const SENSOR_STATUS_CLASS: Record<SensorStatus, string> = {
  Online: 'badge badge-normal',
  Degraded: 'badge badge-approaching',
  Offline: 'badge badge-critical',
};

/** Illustrative connectivity rows — not live telemetry. */
const MOCK_SENSORS: MockSensorRow[] = [
  {
    id: 'sns-vol-n1',
    sensor: 'C-TK-1 volume probe',
    site: 'Site 1 — North Ridge',
    status: 'Online',
    lastCheck: '2026-05-11T14:00:00Z',
    nextMaintenance: '2026-06-15',
  },
  {
    id: 'sns-vol-n2',
    sensor: 'C-TK-2 volume probe',
    site: 'Site 1 — North Ridge',
    status: 'Online',
    lastCheck: '2026-05-11T14:00:00Z',
    nextMaintenance: '2026-07-02',
  },
  {
    id: 'sns-vol-n3',
    sensor: 'C-TK-3 volume probe',
    site: 'Site 1 — North Ridge',
    status: 'Degraded',
    lastCheck: '2026-05-11T12:00:00Z',
    nextMaintenance: '2026-05-20',
  },
  {
    id: 'sns-prod-n1',
    sensor: 'Well-1 production meter',
    site: 'Site 1 — North Ridge',
    status: 'Online',
    lastCheck: '2026-05-11T14:00:00Z',
    nextMaintenance: '2026-08-01',
  },
  {
    id: 'sns-vol-s1',
    sensor: 'C-TK-S1 volume probe',
    site: 'Site 2 — South Basin',
    status: 'Online',
    lastCheck: '2026-05-11T14:00:00Z',
    nextMaintenance: '2026-06-28',
  },
  {
    id: 'sns-prod-s2',
    sensor: 'Well-S2 production meter',
    site: 'Site 2 — South Basin',
    status: 'Offline',
    lastCheck: '2026-05-10T09:00:00Z',
    nextMaintenance: '2026-05-14',
  },
];

export function AdministrationPage() {
  const { data, canAccessAdmin, updateUser, currentUser } = useApp();

  if (!canAccessAdmin) {
    return (
      <AccessRestricted message="Administration is available only to Support / Backoffice." />
    );
  }

  return (
    <div>
      <PageHeader
        title="Administration"
        subtitle="Demo user access and simulated data-source status. No real integration settings."
      />

      <div className="alert alert-info" style={{ marginBottom: '1rem' }}>
        Support access to customer operational data must follow an explicitly
        authorized support policy. Broader operational access is not defined in
        this prototype.
      </div>

      <div className="stack">
        <div className="panel">
          <div className="panel-header">
            <h3>Demo users</h3>
          </div>
          <div className="panel-body table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Active</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      {u.name}
                      {u.id === currentUser.id ? (
                        <span className="muted"> (current)</span>
                      ) : null}
                    </td>
                    <td>
                      <RoleBadge role={u.role} />
                    </td>
                    <td>{u.active ? 'Active' : 'Inactive'}</td>
                    <td>
                      <div className="row">
                        <select
                          className="select-control"
                          aria-label={`Change role for ${u.name}`}
                          value={u.role}
                          onChange={(e) =>
                            updateUser(u.id, {
                              role: e.target.value as UserRole,
                            })
                          }
                        >
                          {ROLES.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() =>
                            updateUser(u.id, { active: !u.active })
                          }
                        >
                          {u.active ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="illust-note" style={{ marginTop: '0.75rem' }}>
              Role changes apply immediately in this demo session. Inactive users
              disappear from the demo role switcher.
            </p>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>
              Data Source Status{' '}
              <span className="title-mock-tag">(Mock)</span>
            </h3>
          </div>
          <div className="panel-body stack">
            <div className="summary-box">
              <p>
                <strong>Feed status:</strong> Demo feed — {data.demoFeedStatus}
              </p>
              <p>
                <strong>Last mock update:</strong>{' '}
                {formatDateTime(data.lastMockUpdateAt)}
              </p>
              <p>
                <strong>Incoming data types (simulated):</strong>
              </p>
              <ul>
                <li>Hourly chemical volume per tank</li>
                <li>Individual production per well</li>
              </ul>
              <p className="muted">
                No live integration endpoint is implemented. Injection rate is
                not claimed as part of the incoming payload.
              </p>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Sensor</th>
                    <th>Site</th>
                    <th>Status</th>
                    <th>Last check</th>
                    <th>Next maintenance scheduled</th>
                  </tr>
                </thead>
                <tbody>
                  {MOCK_SENSORS.map((row) => (
                    <tr key={row.id}>
                      <td>{row.sensor}</td>
                      <td>{row.site}</td>
                      <td>
                        <span className={SENSOR_STATUS_CLASS[row.status]}>
                          {row.status}
                        </span>
                      </td>
                      <td>{formatDateTime(row.lastCheck)}</td>
                      <td>{row.nextMaintenance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="illust-note" style={{ marginTop: '0.75rem' }}>
                Mock sensor connectivity for demo only — not live health checks
                or maintenance scheduling.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
