import { formatDateTime } from '../../utils/format';
import { useApp } from '../../app/AppContext';

export function DemoBanner() {
  const { data } = useApp();
  return (
    <div className="demo-banner" role="status">
      <span>
        <strong>Simulated data — no live integration.</strong> Demo feed status:{' '}
        {data.demoFeedStatus}.
      </span>
      <span>Last mock update: {formatDateTime(data.lastMockUpdateAt)}</span>
    </div>
  );
}
