import type { ReactNode } from 'react';

type MetricTone = 'default' | 'critical' | 'warning' | 'success';

interface MetricCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  tone?: MetricTone;
  onClick?: () => void;
  selected?: boolean;
  switchable?: boolean;
}

export function MetricCard({
  label,
  value,
  hint,
  icon,
  tone = 'default',
  onClick,
  selected = false,
  switchable = false,
}: MetricCardProps) {
  const className = [
    'metric-card',
    `tone-${tone}`,
    switchable ? 'metric-card-switch' : '',
    selected ? 'selected' : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (switchable || onClick) {
    return (
      <button
        type="button"
        className={className}
        onClick={onClick}
        aria-pressed={selected}
      >
        <div className="label">
          {icon ? <span className="metric-icon">{icon}</span> : null}
          {label}
        </div>
        <div className="value">{value}</div>
        {hint ? <div className="hint">{hint}</div> : null}
      </button>
    );
  }

  return (
    <div className={className}>
      <div className="label">
        {icon ? <span className="metric-icon">{icon}</span> : null}
        {label}
      </div>
      <div className="value">{value}</div>
      {hint ? <div className="hint">{hint}</div> : null}
    </div>
  );
}
