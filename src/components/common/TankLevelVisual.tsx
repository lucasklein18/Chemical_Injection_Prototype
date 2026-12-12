import type { ChemicalProduct, Site, Tank, TankThresholdStatus } from '../../types';
import { fillLevelPercent, formatNumber } from '../../utils/format';
import { getTankThresholdStatus } from '../../utils/tankStatus';

interface TankLevelVisualProps {
  tank: Tank;
  product?: ChemicalProduct;
  siteName?: string;
  planningHorizonDays: number;
  selected?: boolean;
  onSelect?: (tankId: string) => void;
  compact?: boolean;
  showTrendHint?: boolean;
}

function toneFromStatus(status: TankThresholdStatus): string {
  if (status === 'At/Below 20%') return 'tone-critical';
  if (status === 'Approaching 20%') return 'tone-warning';
  return 'tone-success';
}

export function TankLevelVisual({
  tank,
  product,
  siteName,
  planningHorizonDays,
  selected = false,
  onSelect,
  compact = false,
  showTrendHint = false,
}: TankLevelVisualProps) {
  const fill = fillLevelPercent(tank.chemicalVolume, tank.capacity);
  const status = getTankThresholdStatus(tank, planningHorizonDays);
  const tone = toneFromStatus(status);
  const color = product?.color ?? '#5b6b7c';
  const thresholdMark = 20;

  const className = [
    'tank-visual',
    tone,
    compact ? 'tank-visual-compact' : '',
    onSelect ? 'tank-visual-button' : '',
    selected ? 'selected' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      <div className="tank-visual-header">
        <span className="tank-visual-name">
          {tank.name}
          {product ? (
            <span className="tank-visual-product" style={{ background: color }}>
              {product.code}
            </span>
          ) : null}
        </span>
      </div>

      <div
        className="tank-shell"
        aria-label={`${tank.name} fill level ${fill}%, status ${status}`}
      >
        <div className="tank-threshold" style={{ bottom: `${thresholdMark}%` }} />
        <div
          className="tank-liquid"
          style={{
            height: `${Math.min(100, Math.max(0, fill))}%`,
            background: `linear-gradient(180deg, ${color}cc, ${color})`,
          }}
        />
        <div className="tank-fill-label">{formatNumber(fill, 0)}%</div>
      </div>

      <div className="tank-visual-meta">
        {siteName ? (
          <div className="tank-visual-site" title={siteName}>
            {siteName}
          </div>
        ) : null}
        <div>
          Vol. <strong>{formatNumber(tank.chemicalVolume, 0)}</strong> /{' '}
          {formatNumber(tank.capacity, 0)}
        </div>
        <div>
          Autonomy <strong>{formatNumber(tank.autonomyDays, 0)} d</strong>
        </div>
        {showTrendHint ? (
          <div className="illust-note">Click for 12h trend</div>
        ) : (
          <div className="illust-note">20% threshold marked</div>
        )}
      </div>
    </>
  );

  if (onSelect) {
    return (
      <button
        type="button"
        className={className}
        onClick={() => onSelect(tank.id)}
      >
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
}

export function TankLevelGrid({
  tanks,
  products,
  sites,
  planningHorizonDays,
  selectedTankId,
  onSelectTank,
}: {
  tanks: Tank[];
  products: ChemicalProduct[];
  sites: Site[];
  planningHorizonDays: number;
  selectedTankId?: string | null;
  onSelectTank?: (tankId: string) => void;
}) {
  return (
    <div
      className="tank-level-grid tank-level-grid-centered"
      style={{ ['--tank-count' as string]: tanks.length }}
      data-tank-count={tanks.length}
    >
      {tanks.map((tank) => (
        <TankLevelVisual
          key={tank.id}
          tank={tank}
          product={products.find((p) => p.id === tank.productId)}
          siteName={sites.find((s) => s.id === tank.siteId)?.name}
          planningHorizonDays={planningHorizonDays}
          selected={selectedTankId === tank.id}
          onSelect={onSelectTank}
          showTrendHint
        />
      ))}
    </div>
  );
}
