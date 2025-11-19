// TableCRM API Client

import type {
  DocSale,
  Contragent,
  Organization,
  Warehouse,
  Paybox,
  Nomenclature,
  Unit,
  ApiResponse,
} from '@/types/tablecrm';

const BASE_URL = 'https://app.tablecrm.com/api/v1';

export class TableCRMAPI {
  private token: string;

  constructor(token: string) {
    this.token = token;
  }

  private getUrl(endpoint: string): string {
    return `${BASE_URL}${endpoint}?token=${this.token}`;
  }

  async searchContragent(phone: string, limit: number = 100, offset: number = 0): Promise<ApiResponse<{ count: number; result: Contragent[] }>> {
    try {
      const params = new URLSearchParams({
        phone: phone,
        limit: limit.toString(),
        offset: offset.toString(),
        add_tags: 'true'
      });
      
      const response = await fetch(
        `${BASE_URL}/contragents/?token=${this.token}&${params.toString()}`
      );
      
      if (!response.ok) {
        return { 
          success: false, 
          error: `HTTP ${response.status}: ${response.statusText}` 
        };
      }
      
      const data = await response.json();
      
      // API returns {count: number, result: []} format
      if (data && data.result && Array.isArray(data.result)) {
        return { success: true, data: { count: data.count || 0, result: data.result } };
      }
      
      return { success: true, data: { count: 0, result: [] } };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  async createContragent(contragentData: {
    name: string;
    phone?: string;
    email?: string;
    address?: string;
  }): Promise<ApiResponse<Contragent>> {
    try {
      const response = await fetch(this.getUrl('/contragents/'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contragentData),
      });
      
      if (!response.ok) {
        return { 
          success: false, 
          error: `HTTP ${response.status}: ${response.statusText}` 
        };
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  async getOrganizations(limit: number = 100, offset: number = 0, search?: string): Promise<ApiResponse<{ count: number; result: Organization[] }>> {
    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString(),
      });
      
      if (search) {
        params.append('name', search);  // Changed from 'search' to 'name'
      }
      
      const response = await fetch(`${BASE_URL}/organizations/?token=${this.token}&${params.toString()}`);
      
      if (!response.ok) {
        return { 
          success: false, 
          error: `HTTP ${response.status}: ${response.statusText}` 
        };
      }
      
      const data = await response.json();
      console.log('Organizations API response:', data);
      // API returns {count: number, result: []} format
      if (data && data.result && Array.isArray(data.result)) {
        return { success: true, data: { count: data.count || 0, result: data.result } };
      }
      if (Array.isArray(data)) {
        return { success: true, data: { count: data.length, result: data } };
      }
      return { success: true, data: { count: 0, result: [] } };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  async getWarehouses(limit: number = 100, offset: number = 0, search?: string): Promise<ApiResponse<{ count: number; result: Warehouse[] }>> {
    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString(),
      });
      
      if (search) {
        params.append('name', search);  // Changed from 'search' to 'name'
      }
      
      const response = await fetch(`${BASE_URL}/warehouses/?token=${this.token}&${params.toString()}`);
      
      if (!response.ok) {
        return { 
          success: false, 
          error: `HTTP ${response.status}: ${response.statusText}` 
        };
      }
      
      const data = await response.json();
      // API returns {count: number, result: []} format
      if (data && data.result && Array.isArray(data.result)) {
        return { success: true, data: { count: data.count || 0, result: data.result } };
      }
      if (Array.isArray(data)) {
        return { success: true, data: { count: data.length, result: data } };
      }
      return { success: true, data: { count: 0, result: [] } };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  async getPayboxes(limit: number = 100, offset: number = 0, search?: string): Promise<ApiResponse<{ count: number; result: Paybox[] }>> {
    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString(),
      });
      
      if (search) {
        params.append('name', search);  // Changed from 'search' to 'name'
      }
      
      const response = await fetch(`${BASE_URL}/payboxes/?token=${this.token}&${params.toString()}`);
      
      if (!response.ok) {
        return { 
          success: false, 
          error: `HTTP ${response.status}: ${response.statusText}` 
        };
      }
      
      const data = await response.json();
      // API returns {count: number, result: []} format
      if (data && data.result && Array.isArray(data.result)) {
        return { success: true, data: { count: data.count || 0, result: data.result } };
      }
      if (Array.isArray(data)) {
        return { success: true, data: { count: data.length, result: data } };
      }
      return { success: true, data: { count: 0, result: [] } };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  async getNomenclatures(limit: number = 100, offset: number = 0, search?: string): Promise<ApiResponse<{ count: number; result: Nomenclature[] }>> {
    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString(),
      });
      
      if (search) {
        params.append('name', search);  // Changed from 'search' to 'name'
      }
      
      const response = await fetch(`${BASE_URL}/nomenclature/?token=${this.token}&${params.toString()}`);
      
      if (!response.ok) {
        return { 
          success: false, 
          error: `HTTP ${response.status}: ${response.statusText}` 
        };
      }
      
      const data = await response.json();
      console.log('Nomenclature API response:', data);
      // API returns {count: number, result: []} format
      if (data && data.result && Array.isArray(data.result)) {
        return { success: true, data: { count: data.count || 0, result: data.result } };
      }
      if (Array.isArray(data)) {
        return { success: true, data: { count: data.length, result: data } };
      }
      return { success: true, data: { count: 0, result: [] } };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  async getUnits(): Promise<ApiResponse<Unit[]>> {
    try {
      const response = await fetch(this.getUrl('/units/'));
      
      if (!response.ok) {
        return { 
          success: false, 
          error: `HTTP ${response.status}: ${response.statusText}` 
        };
      }
      
      const data = await response.json();
      // API returns {count: number, result: []} format
      if (data && data.result && Array.isArray(data.result)) {
        return { success: true, data: data.result };
      }
      return { success: true, data: Array.isArray(data) ? data : [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  async getPriceTypes(limit: number = 100, offset: number = 0): Promise<ApiResponse<{ count: number; result: any[] }>> {
    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString(),
      });
      
      const response = await fetch(`${BASE_URL}/price_types/?token=${this.token}&${params.toString()}`);
      
      if (!response.ok) {
        return { 
          success: false, 
          error: `HTTP ${response.status}: ${response.statusText}` 
        };
      }
      
      const data = await response.json();
      // API returns {count: number, result: []} format
      if (data && data.result && Array.isArray(data.result)) {
        return { success: true, data: { count: data.count || 0, result: data.result } };
      }
      if (Array.isArray(data)) {
        return { success: true, data: { count: data.length, result: data } };
      }
      return { success: true, data: { count: 0, result: [] } };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  async createDocSale(
    data: DocSale[] | DocSale,
    conduct: boolean = false
  ): Promise<ApiResponse<any>> {
    try {
      // Build URL with token first, then add conduct parameter
      const baseUrl = `${BASE_URL}/docs_sales/?token=${this.token}`;
      const url = conduct ? `${baseUrl}&conduct=true` : baseUrl;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      return { success: response.ok, data: result };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }
}
