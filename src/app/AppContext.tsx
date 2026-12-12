import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { initialAppData } from '../data/mockData';
import type {
  AppData,
  DemoUser,
  Site,
  Tank,
  UserRole,
  Well,
} from '../types';
import { productsFromTanks } from '../utils/products';
import { validateWellProducts } from '../utils/validation';

export type SelectedSiteId = string | 'all';

type TankInput = {
  name: string;
  siteId: string;
  capacity: number;
  constructionMaterial: string;
  productId: string;
  chemicalVolume?: number;
};

type WellInput = {
  name: string;
  siteId: string;
  production?: number;
  estimatedConsumption?: number;
};

interface AppContextValue {
  data: AppData;
  currentUser: DemoUser;
  selectedSiteId: SelectedSiteId;
  setSelectedSiteId: (id: SelectedSiteId) => void;
  switchDemoUser: (userId: string) => void;
  canManageEquipment: boolean;
  canManageAssociations: boolean;
  canAccessAdmin: boolean;
  filteredTanks: Tank[];
  filteredWells: Well[];
  filteredSites: Site[];
  addTank: (input: TankInput) => { ok: true; tank: Tank } | { ok: false; error: string };
  updateTank: (
    tankId: string,
    patch: Partial<TankInput>,
  ) => { ok: true } | { ok: false; error: string };
  deleteTank: (tankId: string) => { ok: true } | { ok: false; error: string };
  addWell: (input: WellInput) => { ok: true; well: Well } | { ok: false; error: string };
  updateWell: (
    wellId: string,
    patch: Partial<WellInput>,
  ) => { ok: true } | { ok: false; error: string };
  deleteWell: (wellId: string) => { ok: true } | { ok: false; error: string };
  addSite: (input: Omit<Site, 'id'>) => { ok: true; site: Site } | { ok: false; error: string };
  /** Replace all well links for a tank and sync derived well products */
  saveTankWellLinks: (input: {
    tankId: string;
    wellIds: string[];
  }) => { ok: true } | { ok: false; errors: string[] };
  /** Toggle a single tank↔well link with live business-rule checks */
  toggleAssociation: (
    tankId: string,
    wellId: string,
  ) => { ok: true; linked: boolean } | { ok: false; errors: string[] };
  updateUser: (
    userId: string,
    patch: Partial<Pick<DemoUser, 'role' | 'active'>>,
  ) => void;
  getProductNames: (ids: string[]) => string[];
}

const AppContext = createContext<AppContextValue | null>(null);

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function syncWellProducts(wells: Well[], tanks: Tank[]): Well[] {
  return wells.map((w) => ({
    ...w,
    chemicalProductIds: productsFromTanks(w, tanks),
  }));
}

function rebuildAssociations(tanks: Tank[]) {
  return tanks.flatMap((t) =>
    t.associatedWellIds.map((wellId) => ({
      id: nextId('assoc'),
      tankId: t.id,
      wellId,
    })),
  );
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(initialAppData);
  const [currentUserId, setCurrentUserId] = useState('user-sales');
  const [selectedSiteId, setSelectedSiteId] = useState<SelectedSiteId>('all');

  const currentUser =
    data.users.find((u) => u.id === currentUserId) ?? data.users[0];

  const role: UserRole = currentUser.role;
  const canManageEquipment = role === 'Sales';
  const canManageAssociations =
    role === 'Field Technician' || role === 'Sales';
  const canAccessAdmin = role === 'Support / Backoffice';

  const filteredSites = data.sites;
  const filteredTanks = useMemo(
    () =>
      selectedSiteId === 'all'
        ? data.tanks
        : data.tanks.filter((t) => t.siteId === selectedSiteId),
    [data.tanks, selectedSiteId],
  );
  const filteredWells = useMemo(
    () =>
      selectedSiteId === 'all'
        ? data.wells
        : data.wells.filter((w) => w.siteId === selectedSiteId),
    [data.wells, selectedSiteId],
  );

  const switchDemoUser = useCallback((userId: string) => {
    setCurrentUserId(userId);
  }, []);

  const getProductNames = useCallback(
    (ids: string[]) =>
      ids.map((id) => data.products.find((p) => p.id === id)?.name ?? id),
    [data.products],
  );

  const addTank: AppContextValue['addTank'] = useCallback(
    (input) => {
      if (!canManageEquipment) {
        return { ok: false, error: 'Only Sales may create equipment records.' };
      }
      if (!input.name.trim()) return { ok: false, error: 'Tank name is required.' };
      if (!input.siteId) return { ok: false, error: 'Site is required.' };
      if (!(input.capacity > 0)) return { ok: false, error: 'Capacity must be a positive number.' };
      if (!input.constructionMaterial.trim()) {
        return { ok: false, error: 'Construction material is required.' };
      }
      if (!input.productId) return { ok: false, error: 'Chemical product is required.' };
      const volume = input.chemicalVolume ?? 0;
      if (!(volume >= 0)) {
        return { ok: false, error: 'Current volume must be zero or greater.' };
      }
      if (volume > input.capacity) {
        return { ok: false, error: 'Current volume cannot exceed tank capacity.' };
      }

      const tank: Tank = {
        id: nextId('tank'),
        name: input.name.trim(),
        siteId: input.siteId,
        capacity: input.capacity,
        constructionMaterial: input.constructionMaterial.trim(),
        productId: input.productId,
        chemicalVolume: volume,
        injectionRate: 0,
        autonomyDays: 0,
        lastMeasurementAt: data.lastMockUpdateAt,
        associatedWellIds: [],
      };

      setData((prev) => ({ ...prev, tanks: [...prev.tanks, tank] }));
      return { ok: true, tank };
    },
    [canManageEquipment, data.lastMockUpdateAt],
  );

  const updateTank: AppContextValue['updateTank'] = useCallback(
    (tankId, patch) => {
      if (!canManageEquipment) {
        return { ok: false, error: 'Only Sales may maintain equipment records.' };
      }
      if (patch.capacity !== undefined && !(patch.capacity > 0)) {
        return { ok: false, error: 'Capacity must be a positive number.' };
      }

      const tank = data.tanks.find((t) => t.id === tankId);
      if (!tank) return { ok: false, error: 'Tank not found.' };

      const nextCapacity = patch.capacity ?? tank.capacity;
      const nextVolume =
        patch.chemicalVolume !== undefined ? patch.chemicalVolume : tank.chemicalVolume;
      if (!(nextVolume >= 0)) {
        return { ok: false, error: 'Current volume must be zero or greater.' };
      }
      if (nextVolume > nextCapacity) {
        return { ok: false, error: 'Current volume cannot exceed tank capacity.' };
      }

      const nextProductId = patch.productId ?? tank.productId;
      if (patch.productId && patch.productId !== tank.productId) {
        // Changing product must not break BR-004/BR-005 on linked wells
        for (const wellId of tank.associatedWellIds) {
          const well = data.wells.find((w) => w.id === wellId);
          if (!well) continue;
          const previewTanks = data.tanks.map((t) =>
            t.id === tankId ? { ...t, productId: nextProductId } : t,
          );
          const productIds = productsFromTanks(well, previewTanks);
          const check = validateWellProducts(productIds, data.products);
          if (!check.valid) {
            return {
              ok: false,
              error: `${well.name}: ${check.errors.join(' ')}`,
            };
          }
        }
      }

      setData((prev) => {
        const tanks = prev.tanks.map((t) =>
          t.id === tankId
            ? {
                ...t,
                name: patch.name?.trim() ?? t.name,
                siteId: patch.siteId ?? t.siteId,
                capacity: patch.capacity ?? t.capacity,
                constructionMaterial:
                  patch.constructionMaterial?.trim() ?? t.constructionMaterial,
                productId: patch.productId ?? t.productId,
                chemicalVolume:
                  patch.chemicalVolume !== undefined
                    ? patch.chemicalVolume
                    : t.chemicalVolume,
                lastMeasurementAt:
                  patch.chemicalVolume !== undefined
                    ? prev.lastMockUpdateAt
                    : t.lastMeasurementAt,
              }
            : t,
        );
        const wells = syncWellProducts(prev.wells, tanks);
        return { ...prev, tanks, wells };
      });
      return { ok: true };
    },
    [canManageEquipment, data.tanks, data.wells, data.products],
  );

  const deleteTank: AppContextValue['deleteTank'] = useCallback(
    (tankId) => {
      if (!canManageEquipment) {
        return { ok: false, error: 'Only Sales may delete equipment records.' };
      }
      setData((prev) => {
        const tanks = prev.tanks.filter((t) => t.id !== tankId);
        const wells = syncWellProducts(
          prev.wells.map((w) => ({
            ...w,
            associatedTankIds: w.associatedTankIds.filter((id) => id !== tankId),
          })),
          tanks,
        );
        const associations = prev.associations.filter((a) => a.tankId !== tankId);
        return { ...prev, tanks, wells, associations };
      });
      return { ok: true };
    },
    [canManageEquipment],
  );

  const addWell: AppContextValue['addWell'] = useCallback(
    (input) => {
      if (!canManageEquipment) {
        return { ok: false, error: 'Only Sales may create equipment records.' };
      }
      if (!input.name.trim()) return { ok: false, error: 'Well name is required.' };
      if (!input.siteId) return { ok: false, error: 'Site is required.' };

      const well: Well = {
        id: nextId('well'),
        name: input.name.trim(),
        siteId: input.siteId,
        production: input.production ?? 0,
        estimatedConsumption: input.estimatedConsumption ?? 0,
        lastMeasurementAt: data.lastMockUpdateAt,
        associatedTankIds: [],
        chemicalProductIds: [],
      };

      setData((prev) => ({ ...prev, wells: [...prev.wells, well] }));
      return { ok: true, well };
    },
    [canManageEquipment, data.lastMockUpdateAt],
  );

  const updateWell: AppContextValue['updateWell'] = useCallback(
    (wellId, patch) => {
      if (!canManageEquipment) {
        return { ok: false, error: 'Only Sales may maintain equipment records.' };
      }
      setData((prev) => ({
        ...prev,
        wells: prev.wells.map((w) =>
          w.id === wellId
            ? {
                ...w,
                name: patch.name?.trim() ?? w.name,
                siteId: patch.siteId ?? w.siteId,
                production: patch.production ?? w.production,
                estimatedConsumption:
                  patch.estimatedConsumption ?? w.estimatedConsumption,
              }
            : w,
        ),
      }));
      return { ok: true };
    },
    [canManageEquipment],
  );

  const deleteWell: AppContextValue['deleteWell'] = useCallback(
    (wellId) => {
      if (!canManageEquipment) {
        return { ok: false, error: 'Only Sales may delete equipment records.' };
      }
      setData((prev) => {
        const wells = prev.wells.filter((w) => w.id !== wellId);
        const tanks = prev.tanks.map((t) => ({
          ...t,
          associatedWellIds: t.associatedWellIds.filter((id) => id !== wellId),
        }));
        const associations = prev.associations.filter((a) => a.wellId !== wellId);
        return { ...prev, wells, tanks, associations };
      });
      return { ok: true };
    },
    [canManageEquipment],
  );

  const addSite: AppContextValue['addSite'] = useCallback(
    (input) => {
      if (!canManageEquipment) {
        return { ok: false, error: 'Only Sales may create Site records.' };
      }
      if (!input.name.trim()) return { ok: false, error: 'Site name is required.' };
      const site: Site = {
        id: nextId('site'),
        name: input.name.trim(),
        locationLabel: input.locationLabel.trim() || 'Demo Region',
        status: input.status,
      };
      setData((prev) => ({ ...prev, sites: [...prev.sites, site] }));
      return { ok: true, site };
    },
    [canManageEquipment],
  );

  const saveTankWellLinks: AppContextValue['saveTankWellLinks'] = useCallback(
    ({ tankId, wellIds }) => {
      if (!canManageAssociations) {
        return {
          ok: false,
          errors: [
            'Only Sales and Field Technician may create or update tank-to-well associations.',
          ],
        };
      }

      const tank = data.tanks.find((t) => t.id === tankId);
      if (!tank) return { ok: false, errors: ['Selected tank was not found.'] };

      const errors: string[] = [];
      for (const wellId of wellIds) {
        const well = data.wells.find((w) => w.id === wellId);
        if (!well) {
          errors.push(`Well ${wellId} was not found.`);
          continue;
        }
        if (well.siteId !== tank.siteId) {
          errors.push(
            `${well.name} is on a different Site than ${tank.name}. Same-Site association is required.`,
          );
        }
      }

      // Preview resulting products for every affected well
      const previewTanks = data.tanks.map((t) =>
        t.id === tankId ? { ...t, associatedWellIds: [...wellIds] } : t,
      );
      const affectedWellIds = new Set([
        ...tank.associatedWellIds,
        ...wellIds,
      ]);
      for (const wellId of affectedWellIds) {
        const well = data.wells.find((w) => w.id === wellId);
        if (!well) continue;
        const previewWell: Well = {
          ...well,
          associatedTankIds: previewTanks
            .filter((t) => t.associatedWellIds.includes(wellId))
            .map((t) => t.id),
        };
        const productIds = productsFromTanks(previewWell, previewTanks);
        const check = validateWellProducts(productIds, data.products);
        if (!check.valid) {
          errors.push(...check.errors.map((e) => `${well.name}: ${e}`));
        }
      }

      if (errors.length) return { ok: false, errors };

      setData((prev) => {
        const tanks = prev.tanks.map((t) =>
          t.id === tankId ? { ...t, associatedWellIds: [...wellIds] } : t,
        );
        const wells = prev.wells.map((w) => {
          const linked = wellIds.includes(w.id);
          let associatedTankIds = w.associatedTankIds.filter((id) => id !== tankId);
          if (linked) associatedTankIds = [...associatedTankIds, tankId];
          return { ...w, associatedTankIds };
        });
        const synced = syncWellProducts(wells, tanks);
        return {
          ...prev,
          tanks,
          wells: synced,
          associations: rebuildAssociations(tanks),
        };
      });

      return { ok: true };
    },
    [canManageAssociations, data.tanks, data.wells, data.products],
  );

  const toggleAssociation: AppContextValue['toggleAssociation'] = useCallback(
    (tankId, wellId) => {
      if (!canManageAssociations) {
        return {
          ok: false,
          errors: [
            'Only Sales and Field Technician may create or update tank-to-well associations.',
          ],
        };
      }

      const tank = data.tanks.find((t) => t.id === tankId);
      const well = data.wells.find((w) => w.id === wellId);
      if (!tank || !well) return { ok: false, errors: ['Tank or well not found.'] };
      if (tank.siteId !== well.siteId) {
        return {
          ok: false,
          errors: ['Tank and well must belong to the same Site.'],
        };
      }

      const currentlyLinked = tank.associatedWellIds.includes(wellId);
      const nextWellIds = currentlyLinked
        ? tank.associatedWellIds.filter((id) => id !== wellId)
        : [...tank.associatedWellIds, wellId];

      const result = saveTankWellLinks({ tankId, wellIds: nextWellIds });
      if (!result.ok) return result;
      return { ok: true, linked: !currentlyLinked };
    },
    [canManageAssociations, data.tanks, data.wells, saveTankWellLinks],
  );

  const updateUser: AppContextValue['updateUser'] = useCallback((userId, patch) => {
    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, ...patch } : u)),
    }));
  }, []);

  const value: AppContextValue = {
    data,
    currentUser,
    selectedSiteId,
    setSelectedSiteId,
    switchDemoUser,
    canManageEquipment,
    canManageAssociations,
    canAccessAdmin,
    filteredTanks,
    filteredWells,
    filteredSites,
    addTank,
    updateTank,
    deleteTank,
    addWell,
    updateWell,
    deleteWell,
    addSite,
    saveTankWellLinks,
    toggleAssociation,
    updateUser,
    getProductNames,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
