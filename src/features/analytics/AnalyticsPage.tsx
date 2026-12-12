import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../../app/AppContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { TextSelect } from '../../components/common/FormField';
import { PaginatedTable } from '../../components/common/PaginatedTable';
import { TankLevels12hChart } from '../../components/charts/TankLevels12hChart';
import { formatNumber } from '../../utils/format';
import {
  buildTankSensorReadings,
  buildWellSensorReadings,
  exportCsv,
} from '../../utils/mockHistory';

export function AnalyticsPage() {
  const {
    currentUser,
    data,
    filteredTanks,
    filteredWells,
    selectedSiteId,
    setSelectedSiteId,
  } = useApp();

  const isTechnical = currentUser.role === 'Field Technician';
  const [tankFilterId, setTankFilterId] = useState<string>('all');
  const [wellFilterId, setWellFilterId] = useState<string>('all');

  const tankReadings = useMemo(
    () => buildTankSensorReadings(filteredTanks, 48),
    [filteredTanks],
  );

  const wellReadings = useMemo(
    () => buildWellSensorReadings(filteredWells, 48),
    [filteredWells],
  );

  const filteredTankReadings = useMemo(
    () =>
      tankFilterId === 'all'
        ? tankReadings
        : tankReadings.filter((r) => r.tankId === tankFilterId),
    [tankReadings, tankFilterId],
  );

  const filteredWellReadings = useMemo(
    () =>
      wellFilterId === 'all'
        ? wellReadings
        : wellReadings.filter((r) => r.wellId === wellFilterId),
    [wellReadings, wellFilterId],
  );

  const tankTableRows = useMemo(
    () =>
      filteredTankReadings.map((r) => [
        r.hourLabel,
        r.tankName,
        formatNumber(r.volume, 0),
        `${formatNumber(r.fillPercent, 1)}%`,
        `${formatNumber(r.autonomyDays, 1)} d`,
        formatNumber(r.injectionRate, 1),
      ]),
    [filteredTankReadings],
  );

  const wellTableRows = useMemo(
    () =>
      filteredWellReadings.map((r) => [
        r.hourLabel,
        r.wellName,
        formatNumber(r.production, 0),
        formatNumber(r.estimatedConsumption, 1),
      ]),
    [filteredWellReadings],
  );

  function handleExportTanks() {
    exportCsv(
      `tank-sensor-readings-${selectedSiteId}.csv`,
      [
        'Timestamp (UTC)',
        'Tank',
        'Volume',
        'Fill %',
        'Autonomy (days)',
        'Injection rate',
      ],
      tankTableRows,
    );
  }

  function handleExportWells() {
    exportCsv(
      `well-sensor-readings-${selectedSiteId}.csv`,
      ['Timestamp (UTC)', 'Well', 'Production', 'Est. consumption'],
      wellTableRows,
    );
  }

  const siteLabel =
    selectedSiteId === 'all'
      ? 'All Sites'
      : (data.sites.find((s) => s.id === selectedSiteId)?.name ?? 'Site');

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Tank fill trends and (for Field Technician) mock sensor reading history."
        actions={
          <TextSelect
            id="analytics-site-filter"
            label="Site filter"
            value={selectedSiteId}
            onChange={(e) => {
              setSelectedSiteId(
                e.target.value === 'all' ? 'all' : e.target.value,
              );
              setTankFilterId('all');
              setWellFilterId('all');
            }}
          >
            <option value="all">All Sites</option>
            {data.sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </TextSelect>
        }
      />

      <div className="panel">
        <div className="panel-header">
          <h3>Tank fill levels — last 12h ({siteLabel})</h3>
        </div>
        <div className="panel-body">
          <TankLevels12hChart tanks={filteredTanks} products={data.products} />
        </div>
      </div>

      {isTechnical ? (
        <div className="stack">
          <PaginatedTable
            title="Tank operational indicators"
            headers={[
              'Timestamp (UTC)',
              'Tank',
              'Volume',
              'Fill %',
              'Autonomy',
              'Injection rate',
            ]}
            rows={tankTableRows}
            pageSize={10}
            emptyMessage="No tank sensor readings for this filter."
            toolbar={
              <div className="row table-toolbar">
                <TextSelect
                  id="analytics-tank-filter"
                  label="Tank filter"
                  value={tankFilterId}
                  onChange={(e) => setTankFilterId(e.target.value)}
                >
                  <option value="all">All tanks</option>
                  {filteredTanks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </TextSelect>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleExportTanks}
                  disabled={tankTableRows.length === 0}
                >
                  <Download size={14} aria-hidden />
                  Export report
                </button>
              </div>
            }
          />

          <PaginatedTable
            title="Well operational indicators"
            headers={[
              'Timestamp (UTC)',
              'Well',
              'Production',
              'Est. consumption',
            ]}
            rows={wellTableRows}
            pageSize={10}
            emptyMessage="No well sensor readings for this filter."
            toolbar={
              <div className="row table-toolbar">
                <TextSelect
                  id="analytics-well-filter"
                  label="Well filter"
                  value={wellFilterId}
                  onChange={(e) => setWellFilterId(e.target.value)}
                >
                  <option value="all">All wells</option>
                  {filteredWells.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </TextSelect>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleExportWells}
                  disabled={wellTableRows.length === 0}
                >
                  <Download size={14} aria-hidden />
                  Export report
                </button>
              </div>
            }
          />

          <p className="illust-note">
            Sensor readings are mock hourly series (last 48 hours). Export
            downloads the filtered rows as CSV for demo reporting.
          </p>
        </div>
      ) : null}
    </div>
  );
}
