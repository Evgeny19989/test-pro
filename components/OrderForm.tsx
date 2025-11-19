'use client';

import { useState, useEffect } from 'react';
import { TableCRMAPI } from '@/lib/api';
import type {
  Good,
  Contragent,
  Organization,
  Warehouse,
  Paybox,
  Nomenclature,
  Unit,
} from '@/types/tablecrm';

export default function OrderForm() {
  const [token, setToken] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [api, setApi] = useState<TableCRMAPI | null>(null);
  const [activeTab, setActiveTab] = useState<'clients' | 'accounts' | 'inventory' | 'organizations' | 'order'>('clients');

  const [phone, setPhone] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [allContragents, setAllContragents] = useState<Contragent[]>([]);
  const [contragents, setContragents] = useState<Contragent[]>([]);
  const [contragentsTotal, setContragentsTotal] = useState(0); // Total count from API
  const [selectedContragent, setSelectedContragent] = useState<number | null>(null);
  const [showCreateClient, setShowCreateClient] = useState(false);
  const [showCreateOrder, setShowCreateOrder] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchingOrgs, setIsSearchingOrgs] = useState(false);
  const [isSearchingWarehouses, setIsSearchingWarehouses] = useState(false);
  const [isSearchingPayboxes, setIsSearchingPayboxes] = useState(false);
  const [isSearchingProducts, setIsSearchingProducts] = useState(false);

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [organizationsTotal, setOrganizationsTotal] = useState(0);
  const [selectedOrganization, setSelectedOrganization] = useState<number | null>(null);
  const [orgSearchQuery, setOrgSearchQuery] = useState('');
  const [showOrgDropdown, setShowOrgDropdown] = useState(false);

  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [warehousesTotal, setWarehousesTotal] = useState(0);
  const [selectedWarehouse, setSelectedWarehouse] = useState<number | null>(null);
  const [warehouseSearchQuery, setWarehouseSearchQuery] = useState('');
  const [showWarehouseDropdown, setShowWarehouseDropdown] = useState(false);

  const [payboxes, setPayboxes] = useState<Paybox[]>([]);
  const [payboxesTotal, setPayboxesTotal] = useState(0);
  const [selectedPaybox, setSelectedPaybox] = useState<number | null>(null);
  const [payboxSearchQuery, setPayboxSearchQuery] = useState('');
  const [showPayboxDropdown, setShowPayboxDropdown] = useState(false);

  const [nomenclatures, setNomenclatures] = useState<Nomenclature[]>([]);
  const [nomenclaturesTotal, setNomenclaturesTotal] = useState(0);
  const [productSearchQuery, setProductSearchQuery] = useState('');
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [units, setUnits] = useState<Unit[]>([]);
  const [priceTypes, setPriceTypes] = useState<any[]>([]);
  const [priceTypesTotal, setPriceTypesTotal] = useState(0);
  const [selectedPriceType, setSelectedPriceType] = useState<number | null>(null);
  const [goods, setGoods] = useState<Good[]>([]);

  const [loading, setLoading] = useState(false);
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [loadingConduct, setLoadingConduct] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<any>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Pagination states
  const [clientsPage, setClientsPage] = useState(0);
  const [accountsPage, setAccountsPage] = useState(0);
  const [productsPage, setProductsPage] = useState(0);
  const [warehousesPage, setWarehousesPage] = useState(0);
  const [orgsPage, setOrgsPage] = useState(0);
  const [priceTypesPage, setPriceTypesPage] = useState(0);
  const ITEMS_PER_PAGE = 20;

  // Reset page when search changes
  useEffect(() => {
    setClientsPage(0);
  }, [phone]);

  useEffect(() => {
    setOrgsPage(0);
  }, [orgSearchQuery]);

  useEffect(() => {
    setWarehousesPage(0);
  }, [warehouseSearchQuery]);

  useEffect(() => {
    setAccountsPage(0);
  }, [payboxSearchQuery]);

  useEffect(() => {
    setProductsPage(0);
  }, [productSearchQuery]);

  // Debounced search with API pagination
  useEffect(() => {
    if (!api) return;

    setIsSearching(true);
    const timeoutId = setTimeout(() => {
      loadContragentsPage(clientsPage);
    }, phone.length >= 3 ? 1500 : 0);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [phone, clientsPage, api]);

  // Debounced search for organizations
  useEffect(() => {
    if (!api) return;

    setIsSearchingOrgs(true);
    const timeoutId = setTimeout(() => {
      if (orgSearchQuery.length >= 2 || orgSearchQuery.length === 0) {
        loadOrganizations(api, 0, orgSearchQuery);
      }
    }, 800);

    return () => clearTimeout(timeoutId);
  }, [orgSearchQuery, api]);

  // Debounced search for warehouses
  useEffect(() => {
    if (!api) return;

    setIsSearchingWarehouses(true);
    const timeoutId = setTimeout(() => {
      if (warehouseSearchQuery.length >= 2 || warehouseSearchQuery.length === 0) {
        loadWarehouses(api, 0, warehouseSearchQuery);
      }
    }, 800);

    return () => clearTimeout(timeoutId);
  }, [warehouseSearchQuery, api]);

  // Debounced search for payboxes
  useEffect(() => {
    if (!api) return;

    setIsSearchingPayboxes(true);
    const timeoutId = setTimeout(() => {
      if (payboxSearchQuery.length >= 2 || payboxSearchQuery.length === 0) {
        loadPayboxes(api, 0, payboxSearchQuery);
      }
    }, 800);

    return () => clearTimeout(timeoutId);
  }, [payboxSearchQuery, api]);

  // Debounced search for products
  useEffect(() => {
    if (!api) return;

    setIsSearchingProducts(true);
    const timeoutId = setTimeout(() => {
      if (productSearchQuery.length >= 2 || productSearchQuery.length === 0) {
        loadNomenclatures(api, 0, productSearchQuery);
      }
    }, 800);

    return () => clearTimeout(timeoutId);
  }, [productSearchQuery, api]);

  // Load token from localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('tablecrm_token');
    if (savedToken) {
      setToken(savedToken);
      handleAuthorize(savedToken);
    }
  }, []);

  const handleAuthorize = async (tokenToUse?: string) => {
    const authToken = tokenToUse || token;
    if (!authToken.trim()) {
      setError('Please enter token');
      return;
    }

    setLoading(true);
    setError(null);

    const newApi = new TableCRMAPI(authToken);
    const testResult = await newApi.getOrganizations();
    
    if (!testResult.success) {
      setLoading(false);
      setError('Invalid token');
      localStorage.removeItem('tablecrm_token');
      return;
    }

    setApi(newApi);
    setIsAuthorized(true);
    localStorage.setItem('tablecrm_token', authToken);

    await Promise.all([
      loadAllContragents(newApi),
      loadOrganizations(newApi),
      loadWarehouses(newApi),
      loadPayboxes(newApi),
      loadNomenclatures(newApi),
      loadUnits(newApi),
      loadPriceTypes(newApi),
    ]);
    setLoading(false);
  };

  const loadContragentsPage = async (page: number) => {
    if (!api) return;
    
    setIsSearching(true);
    const result = await api.searchContragent(phone, ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
    setIsSearching(false);
    
    if (result.success && result.data) {
      setContragents(result.data.result);
      setContragentsTotal(result.data.count);
    }
  };

  const loadAllContragents = async (apiClient: TableCRMAPI) => {
    setIsSearching(true);
    const result = await apiClient.searchContragent('', ITEMS_PER_PAGE, 0);
    setIsSearching(false);
    if (result.success && result.data) {
      setAllContragents(result.data.result);
      setContragents(result.data.result);
      setContragentsTotal(result.data.count);
    }
  };

  const loadOrganizations = async (apiClient: TableCRMAPI, page: number = 0, search: string = '') => {
    const result = await apiClient.getOrganizations(ITEMS_PER_PAGE, page * ITEMS_PER_PAGE, search);
    console.log('Organizations loaded:', result);
    if (result.success && result.data) {
      console.log('Organizations data:', result.data);
      setOrganizations(result.data.result);
      setOrganizationsTotal(result.data.count);
      if (result.data.result.length > 0 && !selectedOrganization) setSelectedOrganization(result.data.result[0].id);
    } else {
      console.error('Failed to load organizations:', result.error);
    }
    setIsSearchingOrgs(false);
  };

  const loadWarehouses = async (apiClient: TableCRMAPI, page: number = 0, search: string = '') => {
    const result = await apiClient.getWarehouses(ITEMS_PER_PAGE, page * ITEMS_PER_PAGE, search);
    console.log('Warehouses loaded:', result);
    if (result.success && result.data) {
      setWarehouses(result.data.result);
      setWarehousesTotal(result.data.count);
      if (result.data.result.length > 0 && !selectedWarehouse) setSelectedWarehouse(result.data.result[0].id);
    } else {
      console.error('Failed to load warehouses:', result.error);
    }
    setIsSearchingWarehouses(false);
  };

  const loadPayboxes = async (apiClient: TableCRMAPI, page: number = 0, search: string = '') => {
    const result = await apiClient.getPayboxes(ITEMS_PER_PAGE, page * ITEMS_PER_PAGE, search);
    console.log('Payboxes loaded:', result);
    if (result.success && result.data) {
      setPayboxes(result.data.result);
      setPayboxesTotal(result.data.count);
      if (result.data.result.length > 0 && !selectedPaybox) setSelectedPaybox(result.data.result[0].id);
    } else {
      console.error('Failed to load payboxes:', result.error);
    }
    setIsSearchingPayboxes(false);
  };

  const loadNomenclatures = async (apiClient: TableCRMAPI, page: number = 0, search: string = '') => {
    const result = await apiClient.getNomenclatures(ITEMS_PER_PAGE, page * ITEMS_PER_PAGE, search);
    if (result.success && result.data) {
      setNomenclatures(result.data.result);
      setNomenclaturesTotal(result.data.count);
    }
    setIsSearchingProducts(false);
  };

  const loadUnits = async (apiClient: TableCRMAPI) => {
    const result = await apiClient.getUnits();
    if (result.success && result.data) {
      setUnits(result.data);
    }
  };

  const loadPriceTypes = async (apiClient: TableCRMAPI, page: number = 0) => {
    const result = await apiClient.getPriceTypes(ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
    if (result.success && result.data) {
      setPriceTypes(result.data.result);
      setPriceTypesTotal(result.data.count);
      if (result.data.result.length > 0) setSelectedPriceType(result.data.result[0].id);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('tablecrm_token');
    setToken('');
    setIsAuthorized(false);
    setApi(null);
  };

  const searchClient = async () => {
    if (!api) return;
    loadContragentsPage(0);
  };

  const createNewClient = async () => {
    if (!api || !phone.trim() || !clientName.trim()) {
      setError('Phone and name required');
      return;
    }

    setLoading(true);
    const result = await api.createContragent({
      name: clientName.trim(),
      phone: phone.trim(),
      email: clientEmail.trim() || undefined,
      address: clientAddress.trim() || undefined,
    });
    setLoading(false);

    if (result.success && result.data) {
      setSuccess('Client created!');
      setShowCreateClient(false);
      setClientName('');
      setClientEmail('');
      setClientAddress('');
      loadAllContragents(api);
      setTimeout(() => setSuccess(null), 3000);
    } else {
      setError(result.error || 'Failed');
    }
  };

  const addGood = (nomenclatureId: number) => {
    const nom = nomenclatures.find((n) => n.id === nomenclatureId);
    if (!nom) {
      console.error('Nomenclature not found:', nomenclatureId);
      return;
    }

    console.log('Adding good, nomenclature:', nom);

    // Use unit from nomenclature, or default to first available unit, or 116 as fallback
    const unitId = nom.unit || (units.length > 0 ? units[0].id : 116);

    const newGood: Good = {
      price: nom.price || 0,
      quantity: 1,
      unit: unitId,
      discount: 0,
      sum_discounted: 0,
      nomenclature: nom.id,
    };

    console.log('New good created:', newGood);
    setGoods([...goods, newGood]);
  };

  const removeGood = (index: number) => {
    setGoods(goods.filter((_, i) => i !== index));
  };

  const updateGoodQuantity = (index: number, quantity: number) => {
    const updatedGoods = [...goods];
    updatedGoods[index].quantity = quantity;
    setGoods(updatedGoods);
  };

  const calculateTotal = () => {
    return goods.reduce((sum, good) => sum + good.price * good.quantity, 0);
  };

  const createSaleDraft = async () => {
    console.log('=== CREATE SALE DRAFT START ===');
    if (!api) {
      setError('API not initialized');
      return;
    }

    if (!selectedOrganization || !selectedWarehouse || !selectedPaybox) {
      setError('Заполните организацию, склад и кассу');
      return;
    }

    if (goods.length === 0) {
      setError('Добавьте товары в корзину');
      return;
    }

    const selectedContragentData = contragents.find(c => c.id === selectedContragent);
    
    // Format goods exactly like working example
    console.log('Raw goods array:', goods);
    
    const formattedGoods = goods.map((good, index) => {
      console.log(`Good ${index}:`, good);
      
      const formatted = {
        price: Number(good.price) || 0,
        quantity: Number(good.quantity) || 1,
        unit: Number(good.unit) || 116,  // Use 116 as fallback (from working example)
        discount: Number(good.discount) || 0,
        sum_discounted: Number(good.sum_discounted) || 0,
        nomenclature: Number(good.nomenclature) || 0
      };
      
      console.log(`Formatted good ${index}:`, formatted);
      return formatted;
    });
    
    // DRAFT: Single object (not array), status=false
    const saleData: any = {
      priority: 0,
      dated: Math.floor(Date.now() / 1000),
      operation: 'Заказ',
      tax_included: true,
      tax_active: true,
      goods: formattedGoods,
      settings: {},
      warehouse: selectedWarehouse,
      paybox: selectedPaybox,
      organization: selectedOrganization,
      status: false,
      paid_rubles: 0,
      paid_lt: 0,
    };
    
    if (selectedContragent) {
      saleData.contragent = selectedContragent;
    }
    
    if (selectedContragentData?.loyality_card_id) {
      saleData.loyality_card_id = selectedContragentData.loyality_card_id;
    }

    console.log('Sale DRAFT data (sending as array):', JSON.stringify([saleData], null, 2));

    setLoadingDraft(true);
    setError(null);
    try {
      // DRAFT: Also send as array (API requires list)
      const result = await api.createDocSale([saleData], false);
      setLoadingDraft(false);

      console.log('Sale DRAFT result:', result);

      if (result.success) {
        setSuccess('Продажа создана!');
        setSuccessData(result.data);
        setShowSuccessModal(true);
        setError(null);
        setGoods([]);
        setProductSearchQuery('');
        setTimeout(() => setSuccess(null), 3000);
      } else {
        const errorMsg = typeof result.error === 'string' ? result.error : JSON.stringify(result);
        setError('Ошибка: ' + errorMsg);
        console.error('Sale DRAFT creation failed:', result);
      }
    } catch (err) {
      setLoadingDraft(false);
      setError('Ошибка сети: ' + (err as Error).message);
      console.error('Sale DRAFT error:', err);
    }
  };

  const createAndConductSale = async () => {
    console.log('=== CREATE AND CONDUCT SALE START ===');
    if (!api) {
      setError('API not initialized');
      return;
    }

    if (!selectedOrganization || !selectedWarehouse || !selectedPaybox) {
      setError('Заполните организацию, склад и кассу');
      return;
    }

    if (goods.length === 0) {
      setError('Добавьте товары в корзину');
      return;
    }

    const selectedContragentData = contragents.find(c => c.id === selectedContragent);
    
    // Format goods exactly like working example
    console.log('Raw goods array (CONDUCT):', goods);
    
    const formattedGoods = goods.map((good, index) => {
      console.log(`CONDUCT Good ${index}:`, good);
      
      const formatted = {
        price: Number(good.price) || 0,
        quantity: Number(good.quantity) || 1,
        unit: Number(good.unit) || 116,  // Use 116 as fallback (from working example)
        discount: Number(good.discount) || 0,
        sum_discounted: Number(good.sum_discounted) || 0,
        nomenclature: Number(good.nomenclature) || 0
      };
      
      console.log(`CONDUCT Formatted good ${index}:`, formatted);
      return formatted;
    });
    
    // CONDUCT: Array with status=true and sum field
    const saleData: any = {
      priority: 0,
      dated: Math.floor(Date.now() / 1000),
      operation: 'Заказ',
      tax_included: true,
      tax_active: true,
      goods: formattedGoods,
      settings: {},
      warehouse: selectedWarehouse,
      paybox: selectedPaybox,
      organization: selectedOrganization,
      status: true,  // CONDUCT = true
      paid_rubles: 0,
      paid_lt: 0,
      sum: 0,  // Required for conduct
    };
    
    if (selectedContragent) {
      saleData.contragent = selectedContragent;
    }
    
    if (selectedContragentData?.loyality_card_id) {
      saleData.loyality_card_id = selectedContragentData.loyality_card_id;
    }

    console.log('Sale CONDUCT data (array):', JSON.stringify([saleData], null, 2));

    setLoadingConduct(true);
    setError(null);
    try {
      const result = await api.createDocSale([saleData], true);
      setLoadingConduct(false);

      console.log('Sale CONDUCT result:', result);

      if (result.success) {
        setSuccess('Продажа создана и проведена!');
        setSuccessData(result.data);
        setShowSuccessModal(true);
        setError(null);
        setGoods([]);
        setProductSearchQuery('');
        setTimeout(() => setSuccess(null), 3000);
      } else {
        const errorMsg = typeof result.error === 'string' ? result.error : JSON.stringify(result);
        setError('Ошибка: ' + errorMsg);
        console.error('Sale CONDUCT failed:', result);
      }
    } catch (err) {
      setLoadingConduct(false);
      setError('Ошибка сети: ' + (err as Error).message);
      console.error('Sale CONDUCT error:', err);
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
        <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl mx-auto mb-4 flex items-center justify-center">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">TableCRM</h1>
            <p className="text-gray-600">Mobile Order Management</p>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">API Token</label>
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400"
                placeholder="Enter your API token"
              />
            </div>
            {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl font-semibold">{error}</div>}
            <button
              onClick={() => handleAuthorize()}
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
            >
              {loading ? 'Authorizing...' : 'Authorize'}
            </button>
          </div>
        </div>
  
        {/* Snackbar Notifications */}
        {error && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-md animate-slide-up">
            <div className="bg-red-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <p className="font-bold text-sm">{error}</p>
              </div>
              <button onClick={() => setError(null)} className="flex-shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}
  
        {success && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-md animate-slide-up">
            <div className="bg-green-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <p className="font-bold text-sm">{success}</p>
              </div>
              <button onClick={() => setSuccess(null)} className="flex-shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
      {/* Mobile Container */}
      <div className="w-full max-w-md h-full bg-white shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-white">TableCRM</h1>
            </div>
            <button onClick={handleLogout} className="bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-lg text-sm font-semibold transition-all">
              Exit
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto bg-gray-50">

          {/* Clients Tab */}
          {activeTab === 'clients' && (
            <div className="p-4">
              <div className="mb-4">
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-4 pl-12 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400"
                    placeholder="Search by phone..."
                  />
                  <svg className="w-6 h-6 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  {isSearching && (
                    <svg className="animate-spin w-5 h-5 text-indigo-600 absolute right-4 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  )}
                </div>
              </div>
              <button
                onClick={() => setShowCreateClient(true)}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-2xl font-bold mb-4 shadow-lg hover:shadow-xl transition-all"
              >
                + Новый клиент
              </button>
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b">
                  <h2 className="text-lg font-bold text-gray-900">Клиенты ({contragentsTotal})</h2>
                  <p className="text-xs text-gray-600">Показано {contragents.length} из {contragentsTotal}</p>
                </div>
                <div className="divide-y">
                  {contragents.map((client) => (
                    <div key={client.id} className="p-4 hover:bg-indigo-50 cursor-pointer transition-all" onClick={() => {
                      setSelectedContragent(client.id);
                      setActiveTab('order');
                    }}>
                      <h3 className="font-bold text-gray-900">{client.name}</h3>
                      <p className="text-sm text-indigo-600 font-medium">{client.phone}</p>
                    </div>
                  ))}
                </div>
                {contragentsTotal > ITEMS_PER_PAGE && (
                  <div className="p-4 bg-gray-50 flex justify-between items-center">
                    <button
                      onClick={() => setClientsPage(Math.max(0, clientsPage - 1))}
                      disabled={clientsPage === 0 || isSearching}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      Назад
                    </button>
                    <span className="text-sm font-bold text-gray-700">
                      Стр {clientsPage + 1} из {Math.ceil(contragentsTotal / ITEMS_PER_PAGE)}
                    </span>
                    <button
                      onClick={() => setClientsPage(clientsPage + 1)}
                      disabled={(clientsPage + 1) * ITEMS_PER_PAGE >= contragentsTotal || isSearching}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      Вперед
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Accounts Tab */}
          {activeTab === 'accounts' && (
            <div className="p-4">
              <div className="mb-4">
                <div className="relative">
                  <input
                    type="text"
                    value={payboxSearchQuery}
                    onChange={(e) => setPayboxSearchQuery(e.target.value)}
                    className="w-full px-4 py-4 pl-12 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400"
                    placeholder="Поиск кассы..."
                  />
                  <svg className="w-6 h-6 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  {isSearchingPayboxes && (
                    <svg className="animate-spin w-5 h-5 text-indigo-600 absolute right-4 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  )}
                </div>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Счета / Кассы ({payboxesTotal})</h2>
              <div className="bg-white rounded-2xl shadow-sm divide-y">
                {payboxes.map((pb) => (
                  <div key={pb.id} className="p-4 hover:bg-indigo-50">
                    <h3 className="font-bold text-gray-900">{pb.name}</h3>
                  </div>
                ))}
              </div>
              {payboxesTotal > ITEMS_PER_PAGE && (
                <div className="p-4 bg-gray-50 flex justify-between items-center mt-4 rounded-2xl">
                  <button
                    onClick={() => { setAccountsPage(Math.max(0, accountsPage - 1)); if (api) loadPayboxes(api, Math.max(0, accountsPage - 1), payboxSearchQuery); }}
                    disabled={accountsPage === 0}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-30"
                  >
                    Назад
                  </button>
                  <span className="text-sm font-bold text-gray-700">
                    Стр {accountsPage + 1} из {Math.ceil(payboxesTotal / ITEMS_PER_PAGE)}
                  </span>
                  <button
                    onClick={() => { setAccountsPage(accountsPage + 1); if (api) loadPayboxes(api, accountsPage + 1, payboxSearchQuery); }}
                    disabled={(accountsPage + 1) * ITEMS_PER_PAGE >= payboxesTotal}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-30"
                  >
                    Вперед
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Inventory Tab */}
          {activeTab === 'inventory' && (
            <div className="p-4">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Товары, Склады и Цены</h2>
              <div className="space-y-4">
                <div className="bg-white rounded-2xl shadow-sm p-4">
                  <h3 className="font-bold text-gray-900 mb-3">Склады ({warehousesTotal})</h3>
                  <div className="mb-3">
                    <div className="relative">
                      <input
                        type="text"
                        value={warehouseSearchQuery}
                        onChange={(e) => setWarehouseSearchQuery(e.target.value)}
                        className="w-full px-4 py-3 pr-12 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400"
                        placeholder="Поиск склада..."
                      />
                      {isSearchingWarehouses && (
                        <svg className="animate-spin w-5 h-5 text-indigo-600 absolute right-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    {warehouses.map((wh) => (
                      <div key={wh.id} className="p-3 bg-indigo-50 rounded-xl">
                        <p className="font-semibold text-gray-900">{wh.name}</p>
                      </div>
                    ))}
                  </div>
                  {warehousesTotal > ITEMS_PER_PAGE && (
                    <div className="p-4 bg-gray-50 flex justify-between items-center mt-4 rounded-2xl">
                      <button
                        onClick={() => { setWarehousesPage(Math.max(0, warehousesPage - 1)); if (api) loadWarehouses(api, Math.max(0, warehousesPage - 1), warehouseSearchQuery); }}
                        disabled={warehousesPage === 0}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-30"
                      >
                        Назад
                      </button>
                      <span className="text-xs font-bold text-gray-700">
                        {warehousesPage + 1}/{Math.ceil(warehousesTotal / ITEMS_PER_PAGE)}
                      </span>
                      <button
                        onClick={() => { setWarehousesPage(warehousesPage + 1); if (api) loadWarehouses(api, warehousesPage + 1, warehouseSearchQuery); }}
                        disabled={(warehousesPage + 1) * ITEMS_PER_PAGE >= warehousesTotal}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-30"
                      >
                        Вперед
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="bg-white rounded-2xl shadow-sm p-4">
                  <h3 className="font-bold text-gray-900 mb-3">Виды цен ({priceTypesTotal})</h3>
                  <div className="space-y-2">
                    {priceTypes.map((pt) => (
                      <div key={pt.id} className="p-3 bg-purple-50 rounded-xl">
                        <p className="font-semibold text-gray-900">{pt.name}</p>
                      </div>
                    ))}
                  </div>
                  {priceTypesTotal > ITEMS_PER_PAGE && (
                    <div className="p-4 bg-gray-50 flex justify-between items-center mt-4 rounded-2xl">
                      <button
                        onClick={() => { setPriceTypesPage(Math.max(0, priceTypesPage - 1)); if (api) loadPriceTypes(api, Math.max(0, priceTypesPage - 1)); }}
                        disabled={priceTypesPage === 0}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-30"
                      >
                        Назад
                      </button>
                      <span className="text-xs font-bold text-gray-700">
                        {priceTypesPage + 1}/{Math.ceil(priceTypesTotal / ITEMS_PER_PAGE)}
                      </span>
                      <button
                        onClick={() => { setPriceTypesPage(priceTypesPage + 1); if (api) loadPriceTypes(api, priceTypesPage + 1); }}
                        disabled={(priceTypesPage + 1) * ITEMS_PER_PAGE >= priceTypesTotal}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-30"
                      >
                        Вперед
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="bg-white rounded-2xl shadow-sm p-4">
                  <h3 className="font-bold text-gray-900 mb-3">Товары ({nomenclaturesTotal})</h3>
                  <div className="mb-3">
                    <div className="relative">
                      <input
                        type="text"
                        value={productSearchQuery}
                        onChange={(e) => setProductSearchQuery(e.target.value)}
                        className="w-full px-4 py-3 pr-12 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400"
                        placeholder="Поиск товара..."
                      />
                      {isSearchingProducts && (
                        <svg className="animate-spin w-5 h-5 text-indigo-600 absolute right-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {nomenclatures.map((nom) => (
                      <div key={nom.id} className="p-3 bg-green-50 rounded-xl">
                        <p className="font-semibold text-gray-900">{nom.name}</p>
                        <p className="text-sm text-green-600 font-bold">{nom.price} руб.</p>
                      </div>
                    ))}
                  </div>
                  {nomenclaturesTotal > ITEMS_PER_PAGE && (
                    <div className="p-4 bg-gray-50 flex justify-between items-center mt-4 rounded-2xl">
                      <button
                        onClick={() => { setProductsPage(Math.max(0, productsPage - 1)); if (api) loadNomenclatures(api, Math.max(0, productsPage - 1), productSearchQuery); }}
                        disabled={productsPage === 0}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-30"
                      >
                        Назад
                      </button>
                      <span className="text-xs font-bold text-gray-700">
                        {productsPage + 1}/{Math.ceil(nomenclaturesTotal / ITEMS_PER_PAGE)}
                      </span>
                      <button
                        onClick={() => { setProductsPage(productsPage + 1); if (api) loadNomenclatures(api, productsPage + 1, productSearchQuery); }}
                        disabled={(productsPage + 1) * ITEMS_PER_PAGE >= nomenclaturesTotal}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-30"
                      >
                        Вперед
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Organizations Tab */}
          {activeTab === 'organizations' && (
            <div className="p-4">
              <div className="mb-4">
                <div className="relative">
                  <input
                    type="text"
                    value={orgSearchQuery}
                    onChange={(e) => setOrgSearchQuery(e.target.value)}
                    className="w-full px-4 py-4 pl-12 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400"
                    placeholder="Поиск организации..."
                  />
                  <svg className="w-6 h-6 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  {isSearchingOrgs && (
                    <svg className="animate-spin w-5 h-5 text-indigo-600 absolute right-4 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  )}
                </div>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Организации ({organizationsTotal})</h2>
              <div className="bg-white rounded-2xl shadow-sm divide-y">
                {organizations.map((org) => (
                  <div key={org.id} className="p-4 hover:bg-indigo-50">
                    <h3 className="font-bold text-gray-900">{org.full_name || org.short_name || org.type || `ID: ${org.id}`}</h3>
                    {org.short_name && org.short_name !== org.full_name && (
                      <p className="text-sm text-gray-600">{org.short_name}</p>
                    )}
                    {org.org_type && (
                      <p className="text-xs text-indigo-600">{org.org_type}</p>
                    )}
                  </div>
                ))}
              </div>
              {organizationsTotal > ITEMS_PER_PAGE && (
                <div className="p-4 bg-gray-50 flex justify-between items-center mt-4 rounded-2xl">
                  <button
                    onClick={() => { setOrgsPage(Math.max(0, orgsPage - 1)); if (api) loadOrganizations(api, Math.max(0, orgsPage - 1), orgSearchQuery); }}
                    disabled={orgsPage === 0}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-30"
                  >
                    Назад
                  </button>
                  <span className="text-sm font-bold text-gray-700">
                    Стр {orgsPage + 1} из {Math.ceil(organizationsTotal / ITEMS_PER_PAGE)}
                  </span>
                  <button
                    onClick={() => { setOrgsPage(orgsPage + 1); if (api) loadOrganizations(api, orgsPage + 1, orgSearchQuery); }}
                    disabled={(orgsPage + 1) * ITEMS_PER_PAGE >= organizationsTotal}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-30"
                  >
                    Вперед
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Create Order Tab */}
          {activeTab === 'order' && (
            <div className="p-4">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Создать новый заказ</h2>
              <div className="space-y-4">
                <div className="relative">
                  <label className="block text-sm font-bold text-gray-900 mb-2">Организация *</label>
                  <input
                    type="text"
                    value={orgSearchQuery}
                    onChange={(e) => setOrgSearchQuery(e.target.value)}
                    onFocus={() => setShowOrgDropdown(true)}
                    className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400"
                    placeholder="Поиск организации..."
                  />
                  {showOrgDropdown && (
                    <div className="absolute z-50 w-full mt-2 bg-white border-2 border-gray-300 rounded-2xl shadow-2xl max-h-60 overflow-y-auto">
                      {isSearchingOrgs ? (
                        <div className="p-4 text-center">
                          <svg className="animate-spin w-6 h-6 text-indigo-600 mx-auto" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <p className="text-sm text-gray-600 mt-2">Поиск...</p>
                        </div>
                      ) : organizations.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                          Ничего не найдено
                        </div>
                      ) : (
                        organizations.map((org) => (
                          <div
                            key={org.id}
                            onClick={() => {
                              setSelectedOrganization(org.id);
                              setOrgSearchQuery(org.full_name || org.short_name || org.type || `ID: ${org.id}`);
                              setShowOrgDropdown(false);
                            }}
                            className={`p-3 hover:bg-indigo-50 cursor-pointer border-b border-gray-100 ${
                              selectedOrganization === org.id ? 'bg-indigo-100' : ''
                            }`}
                          >
                            <p className="font-bold text-gray-900">{org.full_name || org.short_name || org.type}</p>
                            {org.org_type && <p className="text-xs text-gray-600">{org.org_type}</p>}
                          </div>
                        ))
                      )}
                      <button
                        type="button"
                        onClick={() => setShowOrgDropdown(false)}
                        className="w-full p-2 text-center text-gray-500 hover:bg-gray-50"
                      >
                        Закрыть
                      </button>
                    </div>
                  )}
                </div>
                <div className="relative">
                  <label className="block text-sm font-bold text-gray-900 mb-2">Склад *</label>
                  <input
                    type="text"
                    value={warehouseSearchQuery}
                    onChange={(e) => setWarehouseSearchQuery(e.target.value)}
                    onFocus={() => setShowWarehouseDropdown(true)}
                    className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400"
                    placeholder="Поиск склада..."
                  />
                  {showWarehouseDropdown && (
                    <div className="absolute z-50 w-full mt-2 bg-white border-2 border-gray-300 rounded-2xl shadow-2xl max-h-60 overflow-y-auto">
                      {isSearchingWarehouses ? (
                        <div className="p-4 text-center">
                          <svg className="animate-spin w-6 h-6 text-indigo-600 mx-auto" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <p className="text-sm text-gray-600 mt-2">Поиск...</p>
                        </div>
                      ) : warehouses.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                          Ничего не найдено
                        </div>
                      ) : (
                        warehouses.map((wh) => (
                          <div
                            key={wh.id}
                            onClick={() => {
                              setSelectedWarehouse(wh.id);
                              setWarehouseSearchQuery(wh.name);
                              setShowWarehouseDropdown(false);
                            }}
                            className={`p-3 hover:bg-indigo-50 cursor-pointer border-b border-gray-100 ${
                              selectedWarehouse === wh.id ? 'bg-indigo-100' : ''
                            }`}
                          >
                            <p className="font-bold text-gray-900">{wh.name}</p>
                          </div>
                        ))
                      )}
                      <button
                        type="button"
                        onClick={() => setShowWarehouseDropdown(false)}
                        className="w-full p-2 text-center text-gray-500 hover:bg-gray-50"
                      >
                        Закрыть
                      </button>
                    </div>
                  )}
                </div>
                <div className="relative">
                  <label className="block text-sm font-bold text-gray-900 mb-2">Касса *</label>
                  <input
                    type="text"
                    value={payboxSearchQuery}
                    onChange={(e) => setPayboxSearchQuery(e.target.value)}
                    onFocus={() => setShowPayboxDropdown(true)}
                    className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400"
                    placeholder="Поиск кассы..."
                  />
                  {showPayboxDropdown && (
                    <div className="absolute z-50 w-full mt-2 bg-white border-2 border-gray-300 rounded-2xl shadow-2xl max-h-60 overflow-y-auto">
                      {isSearchingPayboxes ? (
                        <div className="p-4 text-center">
                          <svg className="animate-spin w-6 h-6 text-indigo-600 mx-auto" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <p className="text-sm text-gray-600 mt-2">Поиск...</p>
                        </div>
                      ) : payboxes.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                          Ничего не найдено
                        </div>
                      ) : (
                        payboxes.map((pb) => (
                          <div
                            key={pb.id}
                            onClick={() => {
                              setSelectedPaybox(pb.id);
                              setPayboxSearchQuery(pb.name);
                              setShowPayboxDropdown(false);
                            }}
                            className={`p-3 hover:bg-indigo-50 cursor-pointer border-b border-gray-100 ${
                              selectedPaybox === pb.id ? 'bg-indigo-100' : ''
                            }`}
                          >
                            <p className="font-bold text-gray-900">{pb.name}</p>
                          </div>
                        ))
                      )}
                      <button
                        type="button"
                        onClick={() => setShowPayboxDropdown(false)}
                        className="w-full p-2 text-center text-gray-500 hover:bg-gray-50"
                      >
                        Закрыть
                      </button>
                    </div>
                  )}
                </div>
                <div className="relative">
                  <label className="block text-sm font-bold text-gray-900 mb-2">Добавить товары</label>
                  <input
                    type="text"
                    value={productSearchQuery}
                    onChange={(e) => setProductSearchQuery(e.target.value)}
                    onFocus={() => setShowProductDropdown(true)}
                    className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400"
                    placeholder="Поиск товара..."
                  />
                  {showProductDropdown && (
                    <div className="absolute z-50 w-full mt-2 bg-white border-2 border-gray-300 rounded-2xl shadow-2xl max-h-60 overflow-y-auto">
                      {isSearchingProducts ? (
                        <div className="p-4 text-center">
                          <svg className="animate-spin w-6 h-6 text-indigo-600 mx-auto" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <p className="text-sm text-gray-600 mt-2">Поиск...</p>
                        </div>
                      ) : nomenclatures.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                          Ничего не найдено
                        </div>
                      ) : (
                        nomenclatures.map((nom) => (
                          <div
                            key={nom.id}
                            onClick={() => {
                              addGood(nom.id);
                              setProductSearchQuery('');
                              setShowProductDropdown(false);
                            }}
                            className="p-3 hover:bg-green-50 cursor-pointer border-b border-gray-100"
                          >
                            <p className="font-bold text-gray-900">{nom.name}</p>
                            <p className="text-sm text-green-600 font-bold">{nom.price} руб.</p>
                          </div>
                        ))
                      )}
                      <button
                        type="button"
                        onClick={() => setShowProductDropdown(false)}
                        className="w-full p-2 text-center text-gray-500 hover:bg-gray-50"
                      >
                        Закрыть
                      </button>
                    </div>
                  )}
                </div>

                {goods.length > 0 && (
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-4">
                    <h3 className="font-bold text-gray-900 mb-3">Корзина ({goods.length})</h3>
                    <div className="space-y-2">
                      {goods.map((good, index) => {
                        const nom = nomenclatures.find((n) => n.id === good.nomenclature);
                        return (
                          <div key={index} className="flex justify-between items-center bg-white p-3 rounded-xl shadow-sm">
                            <div className="flex-1">
                              <p className="font-bold text-gray-900">{nom?.name || 'Товар'}</p>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => updateGoodQuantity(index, Math.max(1, good.quantity - 1))} className="w-10 h-10 bg-gray-200 hover:bg-gray-300 rounded-xl font-bold">-</button>
                              <span className="w-10 text-center font-bold text-lg flex items-center justify-center">{good.quantity}</span>
                              <button onClick={() => updateGoodQuantity(index, good.quantity + 1)} className="w-10 h-10 bg-gray-200 hover:bg-gray-300 rounded-xl font-bold">+</button>
                              <button onClick={() => removeGood(index)} className="w-10 h-10 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold ml-2">×</button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="space-y-3 pt-4">
                  <button 
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('=== DRAFT BUTTON CLICKED ===');
                      createSaleDraft();
                    }}
                    disabled={loadingDraft || loadingConduct}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loadingDraft ? (
                      <>
                        <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Creating Sale...
                      </>
                    ) : (
                      <>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Создать продажу
                      </>
                    )}
                  </button>
                  <button 
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('=== CONDUCT BUTTON CLICKED ===');
                      createAndConductSale();
                    }}
                    disabled={loadingDraft || loadingConduct}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loadingConduct ? (
                      <>
                        <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Creating & Conducting...
                      </>
                    ) : (
                      <>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Создать и провести
                      </>
                    )}
                  </button>
                  <p className="text-xs text-center text-gray-600 mt-2">
                    <strong>Создать продажу:</strong> Черновик<br/>
                    <strong>Создать и провести:</strong> Готово и обработано
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation */}
        <div className="bg-white border-t-2 border-gray-200 px-2 py-3 flex justify-around">
          <button onClick={() => setActiveTab('clients')} className={`flex flex-col items-center px-3 py-2 rounded-xl transition-all ${activeTab === 'clients' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-500'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="text-xs font-bold mt-1">Clients</span>
          </button>
          <button onClick={() => setActiveTab('accounts')} className={`flex flex-col items-center px-3 py-2 rounded-xl transition-all ${activeTab === 'accounts' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-500'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            <span className="text-xs font-bold mt-1">Accounts</span>
          </button>
          <button onClick={() => setActiveTab('inventory')} className={`flex flex-col items-center px-3 py-2 rounded-xl transition-all ${activeTab === 'inventory' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-500'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <span className="text-xs font-bold mt-1">Inventory</span>
          </button>
          <button onClick={() => setActiveTab('organizations')} className={`flex flex-col items-center px-3 py-2 rounded-xl transition-all ${activeTab === 'organizations' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-500'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span className="text-xs font-bold mt-1">Orgs</span>
          </button>
          <button onClick={() => setActiveTab('order')} className={`flex flex-col items-center px-3 py-2 rounded-xl transition-all ${activeTab === 'order' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-500'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <span className="text-xs font-bold mt-1">Order</span>
          </button>
        </div>
      </div>

      {/* Create Client Modal */}
      {showCreateClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Create Client</h2>
              <button onClick={() => setShowCreateClient(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400" placeholder="Phone *" />
              <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400" placeholder="Name *" />
              <input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400" placeholder="Email" />
              <input type="text" value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} className="w-full px-4 py-4 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 text-gray-900 font-medium placeholder-gray-400" placeholder="Address" />
              <button onClick={createNewClient} disabled={loading} className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50">
                {loading ? 'Creating...' : 'Create Client'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && successData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Успешно!</h2>
              </div>
              <button onClick={() => setShowSuccessModal(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-2xl">
                <p className="text-green-800 font-bold text-center">{success}</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl space-y-3">
                <h3 className="font-bold text-gray-900 text-lg mb-3">Данные продажи:</h3>
                
                {successData.result && successData.result[0] && (
                  <>
                    <div className="flex justify-between py-2 border-b border-gray-200">
                      <span className="text-gray-600">№ Документа:</span>
                      <span className="font-bold text-gray-900">#{successData.result[0].id}</span>
                    </div>
                    
                    {successData.result[0].operation && (
                      <div className="flex justify-between py-2 border-b border-gray-200">
                        <span className="text-gray-600">Операция:</span>
                        <span className="font-bold text-gray-900">{successData.result[0].operation}</span>
                      </div>
                    )}
                    
                    {successData.result[0].status !== undefined && (
                      <div className="flex justify-between py-2 border-b border-gray-200">
                        <span className="text-gray-600">Статус:</span>
                        <span className={`font-bold ${successData.result[0].status ? 'text-green-600' : 'text-orange-600'}`}>
                          {successData.result[0].status ? 'Проведен' : 'Черновик'}
                        </span>
                      </div>
                    )}
                    
                    {successData.result[0].goods && (
                      <div className="py-2 border-b border-gray-200">
                        <span className="text-gray-600">Товаров:</span>
                        <span className="font-bold text-gray-900 ml-2">{successData.result[0].goods.length} шт.</span>
                      </div>
                    )}
                    
                    {successData.result[0].dated && (
                      <div className="flex justify-between py-2 border-b border-gray-200">
                        <span className="text-gray-600">Дата:</span>
                        <span className="font-bold text-gray-900">
                          {new Date(successData.result[0].dated * 1000).toLocaleString('ru-RU')}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="bg-indigo-50 p-4 rounded-2xl">
                <p className="text-sm text-indigo-800">
                  <strong>Полный ответ API:</strong>
                </p>
                <pre className="text-xs text-gray-700 mt-2 overflow-x-auto">
                  {JSON.stringify(successData, null, 2)}
                </pre>
              </div>

              <button 
                onClick={() => setShowSuccessModal(false)}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
