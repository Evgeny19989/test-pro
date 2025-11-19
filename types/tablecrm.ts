// Types for TableCRM API

export interface Good {
  price: number;
  quantity: number;
  unit: number;
  discount: number;
  sum_discounted: number;
  nomenclature: number; // API expects number, not string!
  price_type?: number | null;
  tax?: number | null;
  status?: any;
}

export interface DocSaleSettings {
  date_next_created: string | null;
}

export interface DocSale {
  dated: number;
  operation: string;
  tax_included: boolean;
  tax_active: boolean;
  goods: Good[];
  settings: DocSaleSettings;
  loyality_card_id?: number;
  warehouse: number;
  contragent: number;
  paybox: number;
  organization: number;
  status: boolean;
  paid_rubles: number;
  paid_lt: number;
}

export interface Contragent {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  loyality_card_id?: number; // Added for loyalty card support
}

export interface Organization {
  id: number;
  type?: string;
  short_name?: string;
  full_name?: string;
  work_name?: string;
  org_type?: string;
}

export interface Warehouse {
  id: number;
  name: string;
}

export interface Paybox {
  id: number;
  name: string;
}

export interface PriceType {
  id: number;
  name: string;
}

export interface Nomenclature {
  id: number; // API returns number
  name: string;
  price: number;
  unit: number;
}

export interface Unit {
  id: number;
  name: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
