import { useEffect, useMemo, useRef, useState } from 'react';
import { Cylinder, Droplets } from 'lucide-react';
import type { ChemicalProduct, Tank, Well } from '../../types';
import { fillLevelPercent, formatNumber } from '../../utils/format';
import { validateWellProducts } from '../../utils/validation';

interface AssociationDiagramProps {
  tanks: Tank[];
  wells: Well[];
  products: ChemicalProduct[];
  canEdit: boolean;
  onToggle: (
    tankId: string,
    wellId: string,
  ) => { ok: true; linked: boolean } | { ok: false; errors: string[] };
}

export function AssociationDiagram({
  tanks,
  wells,
  products,
  canEdit,
  onToggle,
}: AssociationDiagramProps) {
  const [selectedTankId, setSelectedTankId] = useState<string | null>(
    tanks[0]?.id ?? null,
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [layoutTick, setLayoutTick] = useState(0);
  const tankRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const wellRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const wrapRef = useRef<HTMLDivElement>(null);

  const productMap = useMemo(
    () => Object.fromEntries(products.map((p) => [p.id, p])),
    [products],
  );

  const selectedTank = tanks.find((t) => t.id === selectedTankId) ?? null;

  useEffect(() => {
    if (tanks.length && !tanks.find((t) => t.id === selectedTankId)) {
      setSelectedTankId(tanks[0].id);
    }
  }, [tanks, selectedTankId]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setLayoutTick((n) => n + 1));
    const onResize = () => setLayoutTick((n) => n + 1);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', onResize);
    };
  }, [tanks, wells, selectedTankId]);

  function getCenters() {
    void layoutTick;
    const wrap = wrapRef.current?.getBoundingClientRect();
    if (!wrap) return { tankPts: {}, wellPts: {} };

    const tankPts: Record<string, { x: number; y: number; color: string }> = {};
    const wellPts: Record<string, { x: number; y: number }> = {};

    for (const t of tanks) {
      const el = tankRefs.current[t.id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      tankPts[t.id] = {
        x: r.left - wrap.left + r.width / 2,
        y: r.bottom - wrap.top,
        color: productMap[t.productId]?.color ?? '#5b6b7c',
      };
    }
    for (const w of wells) {
      const el = wellRefs.current[w.id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      wellPts[w.id] = {
        x: r.left - wrap.left + r.width / 2,
        y: r.top - wrap.top,
      };
    }
    return { tankPts, wellPts };
  }

  const { tankPts, wellPts } = getCenters();

  function handleWellClick(wellId: string) {
    if (!canEdit) return;
    if (!selectedTankId) {
      setErrors(['Select a chemical tank first.']);
      return;
    }
    setMessage('');
    const result = onToggle(selectedTankId, wellId);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors([]);
    setMessage(
      result.linked
        ? `Linked ${selectedTank?.name} → well.`
        : `Removed link from ${selectedTank?.name}.`,
    );
    requestAnimationFrame(() => setLayoutTick((n) => n + 1));
  }

  function previewForWell(well: Well): { ok: boolean; errors: string[] } {
    if (!selectedTank) return { ok: true, errors: [] };
    const already = selectedTank.associatedWellIds.includes(well.id);
    if (already) return { ok: true, errors: [] };

    const tankIds = [...new Set([...well.associatedTankIds, selectedTank.id])];
    const productIds = [
      ...new Set(
        tankIds
          .map((id) => tanks.find((t) => t.id === id)?.productId)
          .filter((id): id is string => Boolean(id)),
      ),
    ];
    const check = validateWellProducts(productIds, products);
    return { ok: check.valid, errors: check.errors };
  }

  return (
    <div className="assoc-diagram">
      <div className="assoc-legend">
        {products.map((p) => (
          <span key={p.id} className="assoc-legend-item">
            <span className="swatch" style={{ background: p.color }} />
            {p.name}
          </span>
        ))}
      </div>

      <p className="muted assoc-hint">
        {canEdit
          ? 'Select a tank, then click a well to link/unlink. Colored pipes show product injection paths.'
          : 'Read-only: select a tank to highlight its connections. Allocation editing is available to Sales and Field Technician.'}
      </p>

      {errors.length > 0 ? (
        <div className="alert alert-error">
          <strong>Association blocked by business rules:</strong>
          <ul>
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {message ? <div className="alert alert-success">{message}</div> : null}

      <div className="assoc-canvas" ref={wrapRef}>
        <svg className="assoc-svg" aria-hidden>
          {tanks.flatMap((tank) =>
            tank.associatedWellIds.map((wellId) => {
              const a = tankPts[tank.id];
              const b = wellPts[wellId];
              if (!a || !b) return null;
              const midY = (a.y + b.y) / 2;
              return (
                <path
                  key={`${tank.id}-${wellId}`}
                  d={`M ${a.x} ${a.y} C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`}
                  fill="none"
                  stroke={a.color}
                  strokeWidth={selectedTankId === tank.id ? 3.5 : 2}
                  opacity={
                    selectedTankId && selectedTankId !== tank.id ? 0.22 : 0.85
                  }
                />
              );
            }),
          )}
        </svg>

        <div className="assoc-row assoc-tanks">
          <div className="assoc-row-label">Chemical tanks</div>
          <div className="assoc-nodes">
            {tanks.map((tank) => {
              const product = productMap[tank.productId];
              const fill = fillLevelPercent(tank.chemicalVolume, tank.capacity);
              const selected = selectedTankId === tank.id;
              return (
                <button
                  key={tank.id}
                  type="button"
                  className={`assoc-node tank-node${selected ? ' selected' : ''}`}
                  ref={(el) => {
                    tankRefs.current[tank.id] = el;
                  }}
                  onClick={() => {
                    setSelectedTankId(tank.id);
                    setErrors([]);
                    setMessage('');
                  }}
                  style={{ borderColor: product?.color }}
                >
                  <Cylinder size={16} aria-hidden />
                  <div
                    className="mini-tank"
                    style={{
                      background: `linear-gradient(180deg, #eef2f7 ${100 - fill}%, ${product?.color ?? '#888'} ${100 - fill}%)`,
                    }}
                  />
                  <strong>{tank.name}</strong>
                  <span
                    className="product-pill"
                    style={{ background: product?.color }}
                  >
                    {product?.code ?? '?'}
                  </span>
                  <span className="muted">
                    {formatNumber(fill, 0)}% · {tank.associatedWellIds.length}{' '}
                    well(s)
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="assoc-row assoc-wells">
          <div className="assoc-row-label">Production wells</div>
          <div className="assoc-nodes">
            {wells.map((well) => {
              const linked =
                selectedTank?.associatedWellIds.includes(well.id) ?? false;
              const preview = canEdit && selectedTank
                ? previewForWell(well)
                : { ok: true, errors: [] };
              const wellProducts = well.chemicalProductIds
                .map((id) => productMap[id])
                .filter(Boolean);

              return (
                <button
                  key={well.id}
                  type="button"
                  className={`assoc-node well-node${linked ? ' linked' : ''}${
                    !preview.ok && !linked ? ' invalid-preview' : ''
                  }${canEdit ? '' : ' read-only'}`}
                  ref={(el) => {
                    wellRefs.current[well.id] = el;
                  }}
                  onClick={() => handleWellClick(well.id)}
                  title={
                    !canEdit
                      ? linked
                        ? 'Linked to selected tank (read-only)'
                        : 'Not linked (read-only)'
                      : !preview.ok && !linked
                        ? preview.errors.join(' ')
                        : linked
                          ? 'Click to unlink'
                          : 'Click to link selected tank'
                  }
                >
                  <Droplets size={16} aria-hidden />
                  <strong>{well.name}</strong>
                  <div className="product-chips">
                    {wellProducts.length === 0 ? (
                      <span className="muted">No products</span>
                    ) : (
                      wellProducts.map((p) => (
                        <span
                          key={p!.id}
                          className="product-pill"
                          style={{ background: p!.color }}
                        >
                          {p!.code}
                        </span>
                      ))
                    )}
                  </div>
                  <span className="muted">
                    {well.associatedTankIds.length} tank(s) · prod{' '}
                    {formatNumber(well.production, 0)}
                  </span>
                  {canEdit && !preview.ok && !linked ? (
                    <span className="badge badge-critical">Would violate rules</span>
                  ) : null}
                  {linked ? <span className="badge badge-normal">Linked</span> : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
