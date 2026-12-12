export type UserRole = 'Sales' | 'Field Technician' | 'Support / Backoffice';

export type SiteStatus = 'Active' | 'Inactive';

export type TankThresholdStatus = 'Normal' | 'Approaching 20%' | 'At/Below 20%';

export interface Site {
  id: string;
  name: string;
  locationLabel: string;
  status: SiteStatus;
}

export interface Tank {
  id: string;
  name: string;
  siteId: string;
  capacity: number;
  constructionMaterial: string;
  /** Chemical product stored in this tank (diagram: one product per tank) */
  productId: string;
  chemicalVolume: number;
  /** Illustrative mock value — formula/source not validated */
  injectionRate: number;
  /** Illustrative mock estimate — forecasting method not confirmed */
  autonomyDays: number;
  lastMeasurementAt: string;
  associatedWellIds: string[];
}

export interface Well {
  id: string;
  name: string;
  siteId: string;
  production: number;
  lastMeasurementAt: string;
  associatedTankIds: string[];
  /** Derived from associated tanks' products; validated by BR-004 / BR-005 */
  chemicalProductIds: string[];
  /** Illustrative mock estimate — formula not validated */
  estimatedConsumption: number;
}

export interface ChemicalProduct {
  id: string;
  name: string;
  /** Short code for legend (A, B, C, D) */
  code: string;
  color: string;
}

export interface TankWellAssociation {
  id: string;
  tankId: string;
  wellId: string;
}

export interface DemoUser {
  id: string;
  name: string;
  role: UserRole;
  active: boolean;
}

export interface AppData {
  sites: Site[];
  tanks: Tank[];
  wells: Well[];
  products: ChemicalProduct[];
  associations: TankWellAssociation[];
  users: DemoUser[];
  lastMockUpdateAt: string;
  demoFeedStatus: 'Simulated';
  /** Demo planning horizon (days) for "approaching" classification */
  planningHorizonDays: number;
}
