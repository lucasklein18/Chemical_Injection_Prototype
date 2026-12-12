import { useApp } from '../../app/AppContext';

export function SiteSelector() {
  const { data, selectedSiteId, setSelectedSiteId } = useApp();

  return (
    <label className="row" style={{ gap: '0.4rem' }}>
      <span className="muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
        Site
      </span>
      <select
        className="select-control"
        aria-label="Select Site"
        value={selectedSiteId}
        onChange={(e) =>
          setSelectedSiteId(e.target.value === 'all' ? 'all' : e.target.value)
        }
      >
        <option value="all">All Sites</option>
        {data.sites.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
    </label>
  );
}
