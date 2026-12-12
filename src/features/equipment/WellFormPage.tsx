import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useApp } from '../../app/AppContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { AccessRestricted } from '../../components/common/AccessRestricted';
import { TextInput, TextSelect } from '../../components/common/FormField';

export function WellFormPage() {
  const { wellId } = useParams();
  const [searchParams] = useSearchParams();
  const presetSiteId = searchParams.get('siteId');
  const returnToSite = searchParams.get('returnTo') === 'site';
  const isEdit = Boolean(wellId) && wellId !== 'new';
  const navigate = useNavigate();
  const { data, canManageEquipment, addWell, updateWell } = useApp();

  const existing = useMemo(
    () => (isEdit ? data.wells.find((w) => w.id === wellId) : undefined),
    [data.wells, isEdit, wellId],
  );

  const defaultSiteId =
    existing?.siteId ??
    (presetSiteId && data.sites.some((s) => s.id === presetSiteId)
      ? presetSiteId
      : data.sites[0]?.id ?? '');

  const [name, setName] = useState(existing?.name ?? '');
  const [siteId, setSiteId] = useState(defaultSiteId);
  const [production, setProduction] = useState(String(existing?.production ?? '0'));
  const [consumption, setConsumption] = useState(
    String(existing?.estimatedConsumption ?? '0'),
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
        Well not found. <Link to="/equipment/wells">Back to Wells</Link>
      </div>
    );
  }

  function cancelTarget() {
    if (returnToSite && siteId) return `/sites/${siteId}`;
    if (isEdit && existing) return `/equipment/wells/${existing.id}`;
    return '/equipment/wells';
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const prod = Number(production);
    const cons = Number(consumption);

    if (isEdit && existing) {
      const result = updateWell(existing.id, {
        name,
        siteId,
        production: Number.isFinite(prod) ? prod : 0,
        estimatedConsumption: Number.isFinite(cons) ? cons : 0,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      navigate(`/equipment/wells/${existing.id}`);
      return;
    }

    const result = addWell({
      name,
      siteId,
      production: Number.isFinite(prod) ? prod : 0,
      estimatedConsumption: Number.isFinite(cons) ? cons : 0,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate(returnToSite ? `/sites/${siteId}` : `/equipment/wells/${result.well.id}`);
  }

  const crumbs = returnToSite
    ? [
        { label: 'Sites', to: '/sites' },
        {
          label: data.sites.find((s) => s.id === siteId)?.name ?? 'Site',
          to: `/sites/${siteId}`,
        },
        { label: 'Add Well' },
      ]
    : [
        { label: 'Equipment' },
        { label: 'Wells', to: '/equipment/wells' },
        { label: isEdit ? 'Edit' : 'Add Well' },
      ];

  return (
    <div className="form-page">
      <PageHeader
        title={isEdit ? `Edit ${existing?.name}` : 'Add Well'}
        subtitle="Sales-only well master data. Chemical products come from tank associations."
        crumbs={crumbs}
      />

      <div className="panel form-panel">
        <div className="panel-body">
          <form onSubmit={onSubmit} className="stack">
            <div className="form-grid">
              <TextInput
                id="well-name"
                label="Well name / ID"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <TextSelect
                id="well-site"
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
                id="well-production"
                label="Latest production (mock)"
                type="number"
                min={0}
                step="any"
                value={production}
                onChange={(e) => setProduction(e.target.value)}
                hint="Illustrative sample units"
              />
              <TextInput
                id="well-consumption"
                label="Est. consumption (mock)"
                type="number"
                min={0}
                step="any"
                value={consumption}
                onChange={(e) => setConsumption(e.target.value)}
                hint="Illustrative — formula not validated"
              />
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
