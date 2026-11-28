import React, { useState, useEffect, useMemo } from 'react';
import {
  Lock,
  LogOut,
  Download,
  Plus,
  Trash2,
  Edit3,
  Check,
  Search,
  AlertCircle,
  MessageCircle,
  RefreshCw,
} from 'lucide-react';
import type {
  AquacultureService,
  AvailabilityStatus,
  BusinessConfig,
  Enquiry,
  EnquiryStatus,
  GalleryCategory,
  GalleryItem,
  Product,
  ProductCategory,
} from '../types.ts';
import {
  CATFISH_FRESH_IMAGE_PATH,
  FARM_PANORAMA_IMAGE_PATH,
  FINGERLINGS_IMAGE_PATH,
  FISHES_IN_POND_IMAGE_PATH,
  HERO_IMAGE_PATH,
  SMOKED_CATFISH_IMAGE_PATH,
  TABLE_SIZE_POND_FISH_IMAGE_PATH,
  TILAPIA_IMAGE_PATH,
  UNDERWATER_FISHES_IMAGE_PATH,
} from '../data/seedData.ts';

interface AdminDashboardProps {
  config: BusinessConfig;
  products: Product[];
  services: AquacultureService[];
  gallery: GalleryItem[];
  onRefreshPublicData: () => Promise<void>;
  onOpenWhatsApp: (message: string, title?: string) => void;
}

type AdminTab = 'enquiries' | 'products' | 'services' | 'business' | 'gallery';

const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Live Catfish',
  'Fresh Catfish',
  'Smoked Catfish',
  'Tilapia',
  'Fingerlings',
  'Juvenile Fish',
  'Fish Feed',
  'Other Aquaculture Products',
];

const AVAILABILITY_OPTIONS: AvailabilityStatus[] = [
  'Available for Order',
  'Seasonal / Pre-Order',
  'Bulk Order Only',
  'Out of Stock',
];

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Fish Ponds',
  'Catfish',
  'Tilapia',
  'Fingerlings',
  'Harvesting',
  'Farm Facilities',
  'Training & Consultancy',
];

const PRESET_FARM_IMAGES = [
  { label: 'Underwater Freshwater Fishes (Attached Photo)', url: UNDERWATER_FISHES_IMAGE_PATH },
  { label: 'Table-Size Pond Fish (Attached Photo)', url: TABLE_SIZE_POND_FISH_IMAGE_PATH },
  { label: 'Fishes in the Pond (Surface Feeding)', url: HERO_IMAGE_PATH },
  { label: 'Fishes in Pond Close-Up', url: FISHES_IN_POND_IMAGE_PATH },
  { label: 'Aquaculture Ponds Panorama', url: FARM_PANORAMA_IMAGE_PATH },
  { label: 'Live & Fresh African Catfish', url: CATFISH_FRESH_IMAGE_PATH },
  { label: 'Kiln-Dried Smoked Catfish', url: SMOKED_CATFISH_IMAGE_PATH },
  { label: 'Fresh Whole Nile Tilapia', url: TILAPIA_IMAGE_PATH },
  { label: 'Indoor Hatchery & Fingerlings', url: FINGERLINGS_IMAGE_PATH },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  config,
  products,
  services,
  gallery,
  onRefreshPublicData,
  onOpenWhatsApp,
}) => {
  const [token, setToken] = useState<string>(() => sessionStorage.getItem('aqua_admin_token') || '');
  const [loginEmail, setLoginEmail] = useState('admin@yourfishfarm.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [usingDefaultCreds, setUsingDefaultCreds] = useState(true);

  const [activeTab, setActiveTab] = useState<AdminTab>('enquiries');
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [actionFeedback, setActionFeedback] = useState('');

  // Enquiry filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<string>('');

  // Product Form State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('Live Catfish');
  const [prodShortDesc, setProdShortDesc] = useState('');
  const [prodFullDesc, setProdFullDesc] = useState('');
  const [prodSizeRange, setProdSizeRange] = useState('');
  const [prodSizesText, setProdSizesText] = useState('');
  const [prodPriceDisplay, setProdPriceDisplay] = useState('Request a Quote');
  const [prodUnit, setProdUnit] = useState('kg');
  const [prodMinOrder, setProdMinOrder] = useState('10 kg');
  const [prodRequirements, setProdRequirements] = useState('');
  const [prodAvailability, setProdAvailability] = useState<AvailabilityStatus>('Available for Order');
  const [prodImageUrl, setProdImageUrl] = useState(CATFISH_FRESH_IMAGE_PATH);
  const [prodFeatured, setProdFeatured] = useState(true);
  const [prodIsSample, setProdIsSample] = useState(false);

  // Service Form State
  const [editingService, setEditingService] = useState<AquacultureService | null>(null);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [srvTitle, setSrvTitle] = useState('');
  const [srvShortDesc, setSrvShortDesc] = useState('');
  const [srvFullDesc, setSrvFullDesc] = useState('');
  const [srvBenefitsText, setSrvBenefitsText] = useState('');
  const [srvDeliverables, setSrvDeliverables] = useState('');
  const [srvImageUrl, setSrvImageUrl] = useState(HERO_IMAGE_PATH);
  const [srvActive, setSrvActive] = useState(true);

  // Business Config Editor State
  const [configDraft, setConfigDraft] = useState<BusinessConfig>(config);

  // Gallery Form State
  const [galTitle, setGalTitle] = useState('');
  const [galCategory, setGalCategory] = useState<GalleryCategory>('Fish Ponds');
  const [galCaption, setGalCaption] = useState('');
  const [galImageUrl, setGalImageUrl] = useState(HERO_IMAGE_PATH);

  useEffect(() => {
    setConfigDraft(config);
  }, [config]);

  const showToast = (msg: string) => {
    setActionFeedback(msg);
    setTimeout(() => setActionFeedback(''), 3500);
  };

  const fetchEnquiries = async (currentToken: string) => {
    if (!currentToken) return;
    setLoadingEnquiries(true);
    try {
      const res = await fetch('/api/admin/enquiries', {
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      if (res.status === 401) {
        sessionStorage.removeItem('aqua_admin_token');
        setToken('');
        return;
      }
      const data = await res.json();
      if (data.enquiries) {
        setEnquiries(data.enquiries);
      }
    } catch {
      // handled silently
    } finally {
      setLoadingEnquiries(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchEnquiries(token);
    }
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLoginError(data.error || 'Invalid credentials.');
        return;
      }
      sessionStorage.setItem('aqua_admin_token', data.token);
      setToken(data.token);
      setUsingDefaultCreds(Boolean(data.usingDefaultEnvCredentials));
      setLoginPassword('');
    } catch {
      setLoginError('Unable to reach authentication server.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // ignore
    }
    sessionStorage.removeItem('aqua_admin_token');
    setToken('');
  };

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (typeFilter !== 'ALL' && item.enquiryType !== typeFilter) return false;
      if (dateFilter && !item.createdAt.startsWith(dateFilter)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          item.fullName.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          item.referenceNumber.toLowerCase().includes(q) ||
          item.itemOfInterest.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [enquiries, statusFilter, typeFilter, dateFilter, searchQuery]);

  const selectedEnquiry = useMemo(
    () => enquiries.find((e) => e.id === selectedEnquiryId) || filteredEnquiries[0] || null,
    [enquiries, selectedEnquiryId, filteredEnquiries]
  );

  useEffect(() => {
    if (selectedEnquiry) {
      setNotesDraft(selectedEnquiry.internalNotes || '');
    }
  }, [selectedEnquiry?.id]);

  const customerHistoryCount = useMemo(() => {
    if (!selectedEnquiry) return 0;
    return enquiries.filter(
      (e) =>
        e.email.toLowerCase() === selectedEnquiry.email.toLowerCase() ||
        e.phone === selectedEnquiry.phone
    ).length;
  }, [enquiries, selectedEnquiry]);

  const handleUpdateEnquiry = async (
    id: string,
    updates: { status?: EnquiryStatus; internalNotes?: string }
  ) => {
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (res.ok && data.enquiry) {
        setEnquiries((prev) => prev.map((e) => (e.id === id ? data.enquiry : e)));
        showToast(`Updated enquiry ${data.enquiry.referenceNumber}`);
      }
    } catch {
      showToast('Failed to update enquiry.');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setEnquiries((prev) => prev.filter((e) => e.id !== id));
        showToast('Enquiry deleted.');
      }
    } catch {
      showToast('Failed to delete enquiry.');
    }
  };

  const handleClearSampleEnquiries = async () => {
    try {
      const res = await fetch('/api/admin/clear-sample-enquiries', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setEnquiries(data.enquiries || []);
        showToast('Sample demonstration enquiries removed.');
      }
    } catch {
      showToast('Failed to remove sample enquiries.');
    }
  };

  const handleExportCsv = () => {
    if (filteredEnquiries.length === 0) return;
    const headers = [
      'Reference',
      'Date',
      'Status',
      'Customer Name',
      'Customer Type',
      'Phone',
      'Email',
      'Location',
      'Enquiry Type',
      'Product or Service',
      'Quantity',
      'Preferred Size',
      'Delivery Preference',
      'Preferred Contact',
      'Message',
      'Internal Notes',
    ];
    const escapeCsv = (val: string) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = filteredEnquiries.map((e) =>
      [
        e.referenceNumber,
        e.createdAt,
        e.status,
        e.fullName,
        e.customerType,
        e.phone,
        e.email,
        e.location,
        e.enquiryType,
        e.itemOfInterest,
        e.quantity,
        e.preferredSize,
        e.deliveryPreference,
        e.preferredContactMethod,
        e.message,
        e.internalNotes,
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `fish-farm-enquiries-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Product Form handlers
  const openCreateProduct = () => {
    setEditingProduct(null);
    setProdName('');
    setProdCategory('Live Catfish');
    setProdShortDesc('');
    setProdFullDesc('');
    setProdSizeRange('1.0 kg – 1.5 kg');
    setProdSizesText('Standard Grade (1.0kg – 1.5kg)\nJumbo Grade (1.5kg+)');
    setProdPriceDisplay('Request a Quote');
    setProdUnit('kg');
    setProdMinOrder('10 kg');
    setProdRequirements('Book 24 hours in advance for harvest grading.');
    setProdAvailability('Available for Order');
    setProdImageUrl(CATFISH_FRESH_IMAGE_PATH);
    setProdFeatured(true);
    setProdIsSample(false);
    setShowProductForm(true);
  };

  const openEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProdName(prod.name);
    setProdCategory(prod.category);
    setProdShortDesc(prod.shortDescription);
    setProdFullDesc(prod.fullDescription);
    setProdSizeRange(prod.sizeRange);
    setProdSizesText(prod.availableSizes.join('\n'));
    setProdPriceDisplay(prod.priceDisplay);
    setProdUnit(prod.unit);
    setProdMinOrder(prod.minimumOrder);
    setProdRequirements(prod.orderingRequirements);
    setProdAvailability(prod.availability);
    setProdImageUrl(prod.imageUrl);
    setProdFeatured(prod.featured);
    setProdIsSample(prod.isSampleData);
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: prodName,
      category: prodCategory,
      shortDescription: prodShortDesc,
      fullDescription: prodFullDesc || prodShortDesc,
      sizeRange: prodSizeRange,
      availableSizes: prodSizesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      priceDisplay: prodPriceDisplay,
      priceType: prodPriceDisplay.toLowerCase().includes('quote') ? 'quote_only' : 'fixed_sample',
      unit: prodUnit,
      minimumOrder: prodMinOrder,
      orderingRequirements: prodRequirements,
      availability: prodAvailability,
      imageUrl: prodImageUrl,
      featured: prodFeatured,
      isSampleData: prodIsSample,
    };

    const url = editingProduct
      ? `/api/admin/products/${editingProduct.id}`
      : '/api/admin/products';
    const method = editingProduct ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      await onRefreshPublicData();
      setShowProductForm(false);
      showToast(editingProduct ? 'Product updated.' : 'New product added.');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await onRefreshPublicData();
      showToast('Product deleted.');
    }
  };

  // Service Form handlers
  const openCreateService = () => {
    setEditingService(null);
    setSrvTitle('');
    setSrvShortDesc('');
    setSrvFullDesc('');
    setSrvBenefitsText('Site evaluation and water analysis\nCustom production schedule');
    setSrvDeliverables('Technical consultation report and on-site guidance.');
    setSrvImageUrl(HERO_IMAGE_PATH);
    setSrvActive(true);
    setShowServiceForm(true);
  };

  const openEditService = (srv: AquacultureService) => {
    setEditingService(srv);
    setSrvTitle(srv.title);
    setSrvShortDesc(srv.shortDescription);
    setSrvFullDesc(srv.fullDescription);
    setSrvBenefitsText(srv.benefits.join('\n'));
    setSrvDeliverables(srv.deliverables);
    setSrvImageUrl(srv.imageUrl);
    setSrvActive(srv.active);
    setShowServiceForm(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: srvTitle,
      shortDescription: srvShortDesc,
      fullDescription: srvFullDesc || srvShortDesc,
      benefits: srvBenefitsText
        .split('\n')
        .map((b) => b.trim())
        .filter(Boolean),
      deliverables: srvDeliverables,
      imageUrl: srvImageUrl,
      active: srvActive,
      isSampleData: false,
    };

    const url = editingService
      ? `/api/admin/services/${editingService.id}`
      : '/api/admin/services';
    const method = editingService ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      await onRefreshPublicData();
      setShowServiceForm(false);
      showToast(editingService ? 'Service updated.' : 'New service added.');
    }
  };

  const handleToggleServiceActive = async (srv: AquacultureService) => {
    const res = await fetch(`/api/admin/services/${srv.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ...srv, active: !srv.active }),
    });
    if (res.ok) {
      await onRefreshPublicData();
      showToast(`Service "${srv.title}" marked ${!srv.active ? 'Active' : 'Hidden'}.`);
    }
  };

  const handleDeleteService = async (id: string) => {
    const res = await fetch(`/api/admin/services/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await onRefreshPublicData();
      showToast('Service removed.');
    }
  };

  const handleSaveBusinessConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/config', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(configDraft),
    });
    if (res.ok) {
      await onRefreshPublicData();
      showToast('Business configuration and contact details saved.');
    }
  };

  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galTitle.trim() || !galImageUrl.trim()) return;
    const res = await fetch('/api/admin/gallery', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: galTitle,
        category: galCategory,
        caption: galCaption,
        imageUrl: galImageUrl,
      }),
    });
    if (res.ok) {
      await onRefreshPublicData();
      setGalTitle('');
      setGalCaption('');
      showToast('Gallery photo added.');
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    const res = await fetch(`/api/admin/gallery/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await onRefreshPublicData();
      showToast('Gallery photo deleted.');
    }
  };

  // ============================================================================
  // LOGIN SCREEN IF NOT AUTHENTICATED
  // ============================================================================
  if (!token) {
    return (
      <section className="max-w-md mx-auto my-16 px-6">
        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-slate-900 text-teal-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              Administrator Sign-In
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              Sign in to manage fish products, aquaculture services, customer enquiries, gallery
              photos, and central business placeholders.
            </p>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 space-y-1.5">
            <p className="font-semibold text-slate-900">Initial Setup Credentials:</p>
            <p>
              Email: <span className="font-mono text-teal-800">admin@yourfishfarm.com</span>
            </p>
            <p>
              Password: <span className="font-mono text-teal-800">ChangeMeInProduction2026!</span>
            </p>
            <p className="text-slate-500 pt-1">
              Set <span className="font-mono">ADMIN_EMAIL</span> and{' '}
              <span className="font-mono">ADMIN_PASSWORD</span> in your environment variables before
              production deployment.
            </p>
            <button
              type="button"
              onClick={() => {
                setLoginEmail('admin@yourfishfarm.com');
                setLoginPassword('ChangeMeInProduction2026!');
              }}
              className="text-teal-700 hover:text-teal-900 font-semibold underline underline-offset-2 pt-1 cursor-pointer"
            >
              Fill Setup Credentials
            </button>
          </div>

          {loginError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
            >
              {loggingIn ? 'Verifying...' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  // Stats calculation
  const totalEnquiries = enquiries.length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;
  const pendingCount = enquiries.filter(
    (e) => e.status === 'Contacted' || e.status === 'In Progress'
  ).length;
  const completedCount = enquiries.filter((e) => e.status === 'Completed').length;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <span>Admin Portal</span>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 font-medium">{config.businessName}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Aquaculture Operations & Website Management
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {actionFeedback && (
            <span className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              {actionFeedback}
            </span>
          )}
          <button
            type="button"
            onClick={() => fetchEnquiries(token)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Data</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {usingDefaultCreds && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
          <div>
            <span className="font-semibold">Security Reminder: </span>
            You are signed in with the initial setup credentials. Remember to configure custom{' '}
            <span className="font-mono">ADMIN_EMAIL</span> and{' '}
            <span className="font-mono">ADMIN_PASSWORD</span> environment secrets before publishing.
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('business')}
            className="px-3 py-1.5 bg-amber-900 text-white font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            Customize Business Placeholders
          </button>
        </div>
      )}

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Total Enquiries & Requests</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {totalEnquiries}
          </p>
          <p className="text-xs text-slate-500 mt-1">All logged submissions</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">New Enquiries (Unattended)</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-teal-700 mt-1">
            {newEnquiriesCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">Status: New</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Pending / In Progress</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-amber-700 mt-1">
            {pendingCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">Status: Contacted or In Progress</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Completed Orders & Projects</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 mt-1">
            {completedCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">Status: Completed</p>
        </div>
      </div>

      {/* Segmented Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
        {(
          [
            { id: 'enquiries', label: `Enquiries & Requests (${totalEnquiries})` },
            { id: 'products', label: `Products (${products.length})` },
            { id: 'services', label: `Services (${services.length})` },
            { id: 'business', label: 'Business Info & Placeholders' },
            { id: 'gallery', label: `Gallery (${gallery.length})` },
          ] as { id: AdminTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ============================================================================ */}
      {/* TAB 1: ENQUIRIES & SERVICE REQUESTS */}
      {/* ============================================================================ */}
      {activeTab === 'enquiries' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative min-w-[220px] flex-1 max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search customer, ref #, product..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by enquiry status"
                className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              >
                <option value="ALL">All Statuses</option>
                <option value="New">Status: New</option>
                <option value="Contacted">Status: Contacted</option>
                <option value="In Progress">Status: In Progress</option>
                <option value="Completed">Status: Completed</option>
                <option value="Cancelled">Status: Cancelled</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="Filter by enquiry type"
                className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              >
                <option value="ALL">All Enquiry Types</option>
                <option value="Product Enquiry">Product Enquiry</option>
                <option value="Bulk Purchase">Bulk Purchase</option>
                <option value="Service Request">Service Request</option>
                <option value="Partnership">Partnership</option>
                <option value="General Enquiry">General Enquiry</option>
              </select>

              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by submission date"
                className="px-3 py-1.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>

            <div className="flex items-center gap-2">
              {enquiries.some((e) => e.isSampleData) && (
                <button
                  type="button"
                  onClick={handleClearSampleEnquiries}
                  className="px-3 py-1.5 text-xs font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Clear Sample Enquiries
                </button>
              )}
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={filteredEnquiries.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CSV</span>
              </button>
            </div>
          </div>

          {loadingEnquiries ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              Loading customer enquiries...
            </div>
          ) : filteredEnquiries.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800">
                No matching enquiries or service requests found
              </p>
              <p className="text-xs text-slate-500">
                When customers submit product quotations or service requests on the website, they
                appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Table List */}
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="py-3 px-4">Ref / Date</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Request Item</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs">
                      {filteredEnquiries.map((enq) => {
                        const isSelected = selectedEnquiry?.id === enq.id;
                        return (
                          <tr
                            key={enq.id}
                            onClick={() => setSelectedEnquiryId(enq.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="py-3 px-4 font-mono tabular-nums whitespace-nowrap">
                              <div className="font-semibold text-slate-900">
                                {enq.referenceNumber}
                              </div>
                              <div className="text-slate-500">
                                {new Date(enq.createdAt).toLocaleDateString()}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-slate-900">{enq.fullName}</div>
                              <div className="text-slate-500">
                                {enq.customerType} · {enq.location}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-slate-800 line-clamp-1">
                                {enq.itemOfInterest}
                              </div>
                              <div className="text-slate-500">
                                {enq.enquiryType} · {enq.quantity}
                              </div>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap font-medium">
                              <span
                                className={
                                  enq.status === 'New'
                                    ? 'text-teal-700 font-semibold'
                                    : enq.status === 'Completed'
                                    ? 'text-emerald-700'
                                    : enq.status === 'Cancelled'
                                    ? 'text-red-700'
                                    : 'text-amber-700'
                                }
                              >
                                {enq.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right Inspector Panel */}
              <div className="lg:col-span-5">
                {selectedEnquiry && (
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                    <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                          <span>{selectedEnquiry.referenceNumber}</span>
                          <span aria-hidden="true">·</span>
                          <span>{new Date(selectedEnquiry.createdAt).toLocaleString()}</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 mt-1">
                          {selectedEnquiry.fullName}
                        </h3>
                        <p className="text-xs text-slate-600">
                          {selectedEnquiry.customerType} · {selectedEnquiry.location} ·{' '}
                          {customerHistoryCount} total enquiry record(s) from this customer
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteEnquiry(selectedEnquiry.id)}
                        aria-label="Delete enquiry"
                        className="p-1.5 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <dl className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-lg border border-slate-200">
                      <div>
                        <dt className="text-slate-500">Phone / WhatsApp</dt>
                        <dd className="font-mono font-semibold text-slate-900 mt-0.5">
                          {selectedEnquiry.phone}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Email Address</dt>
                        <dd className="font-mono text-slate-900 mt-0.5 break-all">
                          {selectedEnquiry.email}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Enquiry Type</dt>
                        <dd className="font-medium text-slate-900 mt-0.5">
                          {selectedEnquiry.enquiryType}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Preferred Contact</dt>
                        <dd className="font-medium text-slate-900 mt-0.5">
                          {selectedEnquiry.preferredContactMethod}
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-slate-500">Product or Service of Interest</dt>
                        <dd className="font-semibold text-teal-800 mt-0.5">
                          {selectedEnquiry.itemOfInterest}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Quantity / Budget</dt>
                        <dd className="font-mono text-slate-900 mt-0.5">
                          {selectedEnquiry.quantity}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Preferred Size / Date</dt>
                        <dd className="font-mono text-slate-900 mt-0.5">
                          {selectedEnquiry.preferredSize}
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-slate-500">Fulfillment Preference</dt>
                        <dd className="text-slate-900 mt-0.5">
                          {selectedEnquiry.deliveryPreference}
                        </dd>
                      </div>
                    </dl>

                    <div>
                      <h4 className="text-xs font-semibold text-slate-700 mb-1">
                        Customer Message & Specifications
                      </h4>
                      <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 leading-relaxed whitespace-pre-line">
                        {selectedEnquiry.message}
                      </p>
                    </div>

                    {/* Status Update Controls */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Update Enquiry Status
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            'New',
                            'Contacted',
                            'In Progress',
                            'Completed',
                            'Cancelled',
                          ] as EnquiryStatus[]
                        ).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleUpdateEnquiry(selectedEnquiry.id, { status: st })}
                            className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                              selectedEnquiry.status === st
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Internal Notes */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-700">
                        Internal Farm Notes (Private to Admin)
                      </label>
                      <textarea
                        rows={3}
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Add harvest allocation notes, agreed price per kg, or follow-up dates..."
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenWhatsApp(
                              `Hello ${selectedEnquiry.fullName}, we are following up on your enquiry (${selectedEnquiry.referenceNumber}) regarding ${selectedEnquiry.itemOfInterest} at ${config.businessName}.`,
                              `Follow Up with ${selectedEnquiry.fullName}`
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Reply on WhatsApp</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateEnquiry(selectedEnquiry.id, {
                              internalNotes: notesDraft,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save Notes</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================================ */}
      {/* TAB 2: PRODUCTS CATALOGUE MANAGEMENT */}
      {/* ============================================================================ */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Manage Fish & Aquaculture Products</h2>
              <p className="text-xs text-slate-500">
                Add new products, customize weight grades, update farm-gate prices, or set items to
                Request a Quote.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateProduct}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>

          {showProductForm && (
            <form
              onSubmit={handleSaveProduct}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h3 className="text-base font-bold text-slate-900">
                {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Product'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as ProductCategory)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Price Display or &quot;Request a Quote&quot; *
                  </label>
                  <input
                    type="text"
                    required
                    value={prodPriceDisplay}
                    onChange={(e) => setProdPriceDisplay(e.target.value)}
                    placeholder="e.g. ₦3,000 / kg or Request a Quote"
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Size / Weight Range
                  </label>
                  <input
                    type="text"
                    value={prodSizeRange}
                    onChange={(e) => setProdSizeRange(e.target.value)}
                    placeholder="e.g. 1.0 kg – 2.0 kg"
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Ordering Unit & Minimum Order
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={prodUnit}
                      onChange={(e) => setProdUnit(e.target.value)}
                      placeholder="kg / pieces"
                      className="w-24 px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      value={prodMinOrder}
                      onChange={(e) => setProdMinOrder(e.target.value)}
                      placeholder="Min order e.g. 20 kg"
                      className="flex-1 px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Availability Status
                  </label>
                  <select
                    value={prodAvailability}
                    onChange={(e) => setProdAvailability(e.target.value as AvailabilityStatus)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  >
                    {AVAILABILITY_OPTIONS.map((av) => (
                      <option key={av} value={av}>
                        {av}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Short Description *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={prodShortDesc}
                    onChange={(e) => setProdShortDesc(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Available Size Options (One per line)
                  </label>
                  <textarea
                    rows={2}
                    value={prodSizesText}
                    onChange={(e) => setProdSizesText(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Product Image URL (or select preset below)
                  </label>
                  <input
                    type="text"
                    value={prodImageUrl}
                    onChange={(e) => setProdImageUrl(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg mb-1.5"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_FARM_IMAGES.map((img) => (
                      <button
                        key={img.label}
                        type="button"
                        onClick={() => setProdImageUrl(img.url)}
                        className="px-2 py-1 text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 rounded cursor-pointer"
                      >
                        Use {img.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Ordering Requirements
                  </label>
                  <input
                    type="text"
                    value={prodRequirements}
                    onChange={(e) => setProdRequirements(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                  <div className="flex items-center gap-4 pt-2">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={prodFeatured}
                        onChange={(e) => setProdFeatured(e.target.checked)}
                      />
                      <span>Feature on Homepage</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={prodIsSample}
                        onChange={(e) => setProdIsSample(e.target.checked)}
                      />
                      <span>Mark as Sample Listing</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Size Range</th>
                  <th className="py-3 px-4">Pricing</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {prod.name}
                      {prod.isSampleData && (
                        <span className="ml-2 font-normal text-amber-700">(Sample)</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{prod.category}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-600">
                      {prod.sizeRange}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums font-medium text-slate-900">
                      {prod.priceDisplay}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{prod.availability}</td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditProduct(prod)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(prod.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-red-700 bg-red-50 hover:bg-red-100 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================================ */}
      {/* TAB 3: AQUACULTURE SERVICES MANAGEMENT */}
      {/* ============================================================================ */}
      {activeTab === 'services' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Manage Aquaculture Services</h2>
              <p className="text-xs text-slate-500">
                Toggle active offerings so only services your farm actively provides are displayed to
                customers.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateService}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Service</span>
            </button>
          </div>

          {showServiceForm && (
            <form
              onSubmit={handleSaveService}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h3 className="text-base font-bold text-slate-900">
                {editingService ? `Edit Service: ${editingService.title}` : 'Add New Service'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Service Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={srvTitle}
                    onChange={(e) => setSrvTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Deliverables Summary *
                  </label>
                  <input
                    type="text"
                    required
                    value={srvDeliverables}
                    onChange={(e) => setSrvDeliverables(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Short Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={srvShortDesc}
                    onChange={(e) => setSrvShortDesc(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Key Benefits (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={srvBenefitsText}
                    onChange={(e) => setSrvBenefitsText(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={srvActive}
                    onChange={(e) => setSrvActive(e.target.checked)}
                  />
                  <span>Active Service Offering (Visible on Public Website)</span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowServiceForm(false)}
                    className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
                  >
                    Save Service
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Service Title</th>
                  <th className="py-3 px-4">Deliverables</th>
                  <th className="py-3 px-4">Offering Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {services.map((srv) => (
                  <tr key={srv.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono text-slate-500">{srv.codeNumber}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{srv.title}</td>
                    <td className="py-3 px-4 text-slate-600">{srv.deliverables}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleServiceActive(srv)}
                        className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                          srv.active
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        {srv.active ? 'Active Offering' : 'Hidden / Inactive'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditService(srv)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(srv.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-red-700 bg-red-50 hover:bg-red-100 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================================ */}
      {/* TAB 4: CENTRAL BUSINESS CONFIGURATION & PLACEHOLDERS */}
      {/* ============================================================================ */}
      {activeTab === 'business' && (
        <form
          onSubmit={handleSaveBusinessConfig}
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Central Business Information & Placeholders
              </h2>
              <p className="text-xs text-slate-500">
                Updating these fields immediately updates your business name, WhatsApp number,
                location, and About Us story across the entire website.
              </p>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Save Business Configuration
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Business Name
              </label>
              <input
                type="text"
                value={configDraft.businessName}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, businessName: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Business Location (City, State, Country)
              </label>
              <input
                type="text"
                value={configDraft.businessLocation}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, businessLocation: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={configDraft.phoneNumber}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, phoneNumber: e.target.value })
                }
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                WhatsApp Number (Include country code e.g. +234...)
              </label>
              <input
                type="text"
                value={configDraft.whatsappNumber}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, whatsappNumber: e.target.value })
                }
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Business Email Address
              </label>
              <input
                type="text"
                value={configDraft.emailAddress}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, emailAddress: e.target.value })
                }
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Physical Farm / Office Address
              </label>
              <input
                type="text"
                value={configDraft.businessAddress}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, businessAddress: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Currency Symbol & Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={configDraft.currencySymbol}
                  onChange={(e) =>
                    setConfigDraft({ ...configDraft, currencySymbol: e.target.value })
                  }
                  className="w-20 px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={configDraft.currencyCode}
                  onChange={(e) =>
                    setConfigDraft({ ...configDraft, currencyCode: e.target.value })
                  }
                  className="flex-1 px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Opening Hours
              </label>
              <input
                type="text"
                value={configDraft.openingHours}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, openingHours: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Google Maps Link (Optional)
              </label>
              <input
                type="url"
                value={configDraft.mapEmbedOrLink}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, mapEmbedOrLink: e.target.value })
                }
                placeholder="https://maps.google.com/..."
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Formspree Form Endpoint URL (Forwards all website enquiry & service forms to your email)
              </label>
              <input
                type="url"
                value={configDraft.formspreeEndpoint || ''}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, formspreeEndpoint: e.target.value })
                }
                placeholder="https://formspree.io/f/xqpqdlzr"
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Our Business Story (About Us)
              </label>
              <textarea
                rows={3}
                value={configDraft.storyText}
                onChange={(e) => setConfigDraft({ ...configDraft, storyText: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Our Fish Farming Methods
              </label>
              <textarea
                rows={3}
                value={configDraft.farmingMethodsText}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, farmingMethodsText: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Our Mission
              </label>
              <textarea
                rows={2}
                value={configDraft.missionText}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, missionText: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Our Vision
              </label>
              <textarea
                rows={2}
                value={configDraft.visionText}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, visionText: e.target.value })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-200">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Facebook URL
              </label>
              <input
                type="url"
                value={configDraft.socialLinks.facebook}
                onChange={(e) =>
                  setConfigDraft({
                    ...configDraft,
                    socialLinks: { ...configDraft.socialLinks, facebook: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Instagram URL
              </label>
              <input
                type="url"
                value={configDraft.socialLinks.instagram}
                onChange={(e) =>
                  setConfigDraft({
                    ...configDraft,
                    socialLinks: { ...configDraft.socialLinks, instagram: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={configDraft.socialLinks.linkedin}
                onChange={(e) =>
                  setConfigDraft({
                    ...configDraft,
                    socialLinks: { ...configDraft.socialLinks, linkedin: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                X / Twitter URL
              </label>
              <input
                type="url"
                value={configDraft.socialLinks.twitter}
                onChange={(e) =>
                  setConfigDraft({
                    ...configDraft,
                    socialLinks: { ...configDraft.socialLinks, twitter: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={configDraft.showSampleBanner}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, showSampleBanner: e.target.checked })
                }
              />
              <span>Show placeholder customization notice banner to visitors</span>
            </label>

            <button
              type="submit"
              className="px-6 py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
            >
              Save All Business Details
            </button>
          </div>
        </form>
      )}

      {/* ============================================================================ */}
      {/* TAB 5: GALLERY MANAGEMENT */}
      {/* ============================================================================ */}
      {activeTab === 'gallery' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddGalleryItem}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900">Add Farm Gallery Photo</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Photo Title *
                </label>
                <input
                  type="text"
                  required
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  placeholder="e.g. Concrete Grow-Out Pond 4"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Category *
                </label>
                <select
                  value={galCategory}
                  onChange={(e) => setGalCategory(e.target.value as GalleryCategory)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  {GALLERY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Image URL *
                </label>
                <input
                  type="text"
                  required
                  value={galImageUrl}
                  onChange={(e) => setGalImageUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <input
                type="text"
                value={galCaption}
                onChange={(e) => setGalCaption(e.target.value)}
                placeholder="Brief caption describing this pond, harvest batch, or facility..."
                className="w-full sm:max-w-lg px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add to Gallery</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div className="p-4 space-y-2">
                  <div className="text-xs text-teal-800 font-medium">{item.category}</div>
                  <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600">{item.caption}</p>
                </div>
                <div className="px-4 pb-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDeleteGalleryItem(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-red-700 bg-red-50 hover:bg-red-100 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
