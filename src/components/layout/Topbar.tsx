import { UserRound } from 'lucide-react';
import { useApp } from '../../app/AppContext';
import { RoleBadge } from '../common/StatusBadge';

export function Topbar() {
  const { data, currentUser, switchDemoUser } = useApp();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="muted" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
          ChemInject Ops
        </span>
      </div>
      <div className="topbar-right">
        <label className="row" style={{ gap: '0.4rem' }}>
          <span className="muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
            Demo role
          </span>
          <select
            className="select-control"
            aria-label="Switch demo user and role"
            value={currentUser.id}
            onChange={(e) => switchDemoUser(e.target.value)}
          >
            {data.users
              .filter((u) => u.active)
              .map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} — {u.role}
                </option>
              ))}
          </select>
        </label>
        <RoleBadge role={currentUser.role} />
        <span className="row muted" style={{ fontSize: '0.85rem' }}>
          <UserRound size={16} aria-hidden />
          {currentUser.name}
        </span>
      </div>
    </header>
  );
}
