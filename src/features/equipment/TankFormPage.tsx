import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useApp } from '../../app/AppContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { AccessRestricted } from '../../components/common/AccessRestricted';
import { TextInput, TextSelect } from '../../components/common/FormField';

export function TankFormPage() {
  const { tankId } = useParams();
  const [searchParams] = useSearchParams();
  const presetSiteId = searchParams.get('siteId');
  const returnToSite = searchParams.get('returnTo') === 'site';
  const isEdit = Boolean(tankId) && tankId !== 'new';
  const navigate = useNavigate();
  const { data, canManageEquipment, addTank, updateTank } = useApp();

  const existing = useMemo(
    () => (isEdit ? data.tanks.find((t) => t.id === tankId) : undefined),
    [data.tanks, isEdit, tankId],
  );

  const defaultSiteId =
    existing?.siteId ??
    (presetSiteId && data.sites.some((s) => s.id === presetSiteId)
      ? presetSiteId
      : data.sites[0]?.id ?? '');

  const [name, setName] = useState(existing?.name ?? '');
  const [siteId, setSiteId] = useState(defaultSiteId);
  const [capacity, setCapacity] = useState(String(existing?.capacity ?? ''));
  const [volume, setVolume] = useState(String(existing?.chemicalVolume ?? '0'));
  const [material, setMaterial] = useState(existing?.constructionMaterial ?? '');
  const [productId, setProductId] = useState(
    existing?.productId ?? data.products[0]?.id ?? '',
  );
  const [error, setError] = useState('');

  const siteLocked = Boolean(presetSiteId) && !isEdit;

  if (!canManageEquipment) {
    return (
      <AccessRestricted message="Only Sales may create or maintain equipment records." />
    );
  }

  if (isEdit && !existing) {
    return (
      <div className="alert alert-error">
        Tank not found. <Link to="/equipment/tanks">Back to Tanks</Link>
      </div>
    );
  }

  function cancelTarget() {
    if (returnToSite && siteId) return `/sites/${siteId}`;
    if (isEdit && existing) return `/equipment/tanks/${existing.id}`;
    return '/equipment/tanks';
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const cap = Number(capacity);
    const vol = Number(volume);
    if (!Number.isFinite(vol) || vol < 0) {
      setError('Current volume (last mock reading) must be zero or greater.');
      return;
    }
    if (Number.isFinite(cap) && vol > cap) {
      setError('Current volume cannot exceed tank capacity.');
      return;
    }
    if (isEdit && existing) {
      const result = updateTank(existing.id, {
        name,
        siteId,
        capacity: cap,
        constructionMaterial: material,
        productId,
        chemicalVolume: vol,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      navigate(`/equipment/tanks/${existing.id}`);
      return;
    }

    const result = addTank({
      name,
      siteId,
      capacity: cap,
      constructionMaterial: material,
      productId,
      chemicalVolume: vol,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate(returnToSite ? `/sites/${siteId}` : `/equipment/tanks/${result.tank.id}`);
  }

  const crumbs = returnToSite
    ? [
        { label: 'Sites', to: '/sites' },
        {
          label: data.sites.find((s) => s.id === siteId)?.name ?? 'Site',
          to: `/sites/${siteId}`,
        },
        { label: 'Add Tank' },
      ]
    : [
        { label: 'Equipment' },
        { label: 'Tanks', to: '/equipment/tanks' },
        { label: isEdit ? 'Edit' : 'Add Tank' },
      ];

  return (
    <div className="form-page">
      <PageHeader
        title={isEdit ? `Edit ${existing?.name}` : 'Add Tank'}
        subtitle="Sales-only equipment master data. Capacity, construction material and chemical product are required."
        crumbs={crumbs}
      />

      <div className="panel form-panel">
        <div className="panel-body">
          <form onSubmit={onSubmit} className="stack">
            <div className="form-grid">
              <TextInput
                id="tank-name"
                label="Tank name / ID"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <TextSelect
                id="tank-site"
                label="Site"
                value={siteId}
                onChange={(e) => setSiteId(e.target.value)}
                required
                disabled={siteLocked}
              >
                {data.sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </TextSelect>
              <TextInput
                id="tank-capacity"
                label="Capacity"
                type="number"
                min={1}
                step="any"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                hint="Must be a positive number (sample units)"
                required
              />
              <TextInput
                id="tank-volume"
                label="Current volume (last mock reading)"
                type="number"
                min={0}
                step="any"
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
                hint="Simulated latest sensor reading — must not exceed capacity"
                required
              />
              <TextInput
                id="tank-material"
                label="Construction material"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                required
              />
              <TextSelect
                id="tank-product"
                label="Chemical product in tank"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                hint="One product per tank (diagram model)."
                required
              >
                {data.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </TextSelect>
            </div>

            {error ? <div className="alert alert-error">{error}</div> : null}

            <div className="row">
              <button type="submit" className="btn">
                Save
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate(cancelTarget())}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
