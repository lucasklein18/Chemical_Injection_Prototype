import type { ReactNode } from 'react';
import type { TankThresholdStatus } from '../../types';

const classMap: Record<TankThresholdStatus, string> = {
  Normal: 'badge badge-normal',
  'Approaching 20%': 'badge badge-approaching',
  'At/Below 20%': 'badge badge-critical',
};

export function StatusBadge({ status }: { status: TankThresholdStatus }) {
  return <span className={classMap[status]}>{status}</span>;
}

export function RoleBadge({ role }: { role: string }) {
  return <span className="badge badge-role">{role}</span>;
}

export function NeutralBadge({ children }: { children: ReactNode }) {
  return <span className="badge badge-neutral">{children}</span>;
}
