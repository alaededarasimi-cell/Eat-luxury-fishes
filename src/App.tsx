import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Search,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Clock,
  ArrowRight,
  SlidersHorizontal,
  Settings,
  X,
} from 'lucide-react';
import type {
  ActivePage,
  AquacultureService,
  BusinessConfig,
  FaqItem,
  GalleryCategory,
  GalleryItem,
  Product,
  ProductCategory,
  TestimonialItem,
} from './types.ts';
import {
  HERO_IMAGE_PATH,
  CATFISH_FRESH_IMAGE_PATH,
  SMOKED_CATFISH_IMAGE_PATH,
  FINGERLINGS_IMAGE_PATH,
  INITIAL_BUSINESS_CONFIG,
  INITIAL_FAQS,
  INITIAL_GALLERY,
  INITIAL_PRODUCTS,
  INITIAL_SERVICES,
  INITIAL_TESTIMONIALS,
} from './data/seedData.ts';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { ResilientImage } from './components/ResilientImage.tsx';
import { ProductCard } from './components/ProductCard.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';
import { ServiceCard } from './components/ServiceCard.tsx';
import { ServiceRequestModal } from './components/ServiceRequestModal.tsx';
import { EnquiryFormSection } from './components/EnquiryFormSection.tsx';
import { WhatsAppModal } from './components/WhatsAppModal.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';

const ALL_PRODUCT_CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Live Catfish',
  'Fresh Catfish',
  'Smoked Catfish',
  'Tilapia',
  'Fingerlings',
  'Juvenile Fish',
  'Fish Feed',
  'Other Aquaculture Products',
];

const ALL_GALLERY_CATEGORIES: ('All' | GalleryCategory)[] = [
  'All',
  'Fish Ponds',
  'Catfish',
  'Tilapia',
  'Fingerlings',
  'Harvesting',
  'Farm Facilities',
  'Training & Consultancy',
];

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>(() => {
    const params = new URLSearchParams(window.location.search);
    const pageParam = params.get('page') as ActivePage | null;
    if (
      pageParam &&
      [
        'home',
        'about',
        'products',
        'services',
        'gallery',
        'faqs',
        'contact',
        'enquire',
        'admin',
      ].includes(pageParam)
    ) {
      return pageParam;
    }
    return 'home';
  });

  const [config, setConfig] = useState<BusinessConfig>(INITIAL_BUSINESS_CONFIG);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [services, setServices] = useState<AquacultureService[]>(INITIAL_SERVICES);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(INITIAL_TESTIMONIALS);
  const [faqs, setFaqs] = useState<FaqItem[]>(INITIAL_FAQS);
  const [isLoadingBootstrap, setIsLoadingBootstrap] = useState<boolean>(true);

  // Product catalogue filter & sort state
  const [productSearch, setProductSearch] = useState('');
  const [selectedProductCategory, setSelectedProductCategory] = useState<'All' | ProductCategory>(
    'All'
  );
  const [productSort, setProductSort] = useState<'featured' | 'name' | 'category'>('featured');

  // Gallery filter & lightbox state
  const [selectedGalleryCategory, setSelectedGalleryCategory] = useState<'All' | GalleryCategory>(
    'All'
  );
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  // FAQ accordion state
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');

  // Modals state
  const [selectedProductModal, setSelectedProductModal] = useState<{
    product: Product;
    focusEnquiry: boolean;
  } | null>(null);
  const [selectedServiceModal, setSelectedServiceModal] = useState<AquacultureService | null>(null);
  const [whatsAppDialog, setWhatsAppDialog] = useState<{
    isOpen: boolean;
    message: string;
    title: string;
  }>({
    isOpen: false,
    message: '',
    title: 'Direct WhatsApp Enquiry',
  });

  const fetchBootstrapData = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (res.ok) {
        const data = await res.json();
        if (data.config) setConfig(data.config);
        if (data.products) setProducts(data.products);
        if (data.services) setServices(data.services);
        if (data.gallery) setGallery(data.gallery);
        if (data.testimonials) setTestimonials(data.testimonials);
        if (data.faqs) setFaqs(data.faqs);
      }
    } catch {
      // Fallback to initial seed data if offline
    } finally {
      setIsLoadingBootstrap(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrapData();
  }, [fetchBootstrapData]);

  // Dynamic SEO page title updates
  useEffect(() => {
    const brand =
      config.businessName && !config.businessName.includes('[')
        ? config.businessName
        : 'Dara Farm';
    const pageTitles: Record<ActivePage, string> = {
      home: `${brand} — Quality Fish Farming & Sustainable Aquaculture`,
      about: `About Us & Farming Methods — ${brand}`,
      products: `Live Catfish, Smoked Fish, Tilapia & Fingerlings — ${brand}`,
      services: `Aquaculture Consultancy, Pond Setup & Training — ${brand}`,
      gallery: `Farm Ponds, Hatchery & Harvest Gallery — ${brand}`,
      faqs: `Frequently Asked Questions — ${brand}`,
      contact: `Contact Sales Desk & Farm Location — ${brand}`,
      enquire: `Request a Bulk Quotation or Product Enquiry — ${brand}`,
      admin: `Admin Dashboard — ${brand}`,
    };
    document.title = pageTitles[activePage] || `${brand} — Aquaculture`;
  }, [activePage, config.businessName]);

  const handleNavigate = (page: ActivePage) => {
    setActivePage(page);
    const url = page === 'home' ? window.location.pathname : `?page=${page}`;
    window.history.pushState({}, '', url);
  };

  const handleOpenWhatsApp = (message: string, title = 'Direct WhatsApp Enquiry') => {
    setWhatsAppDialog({
      isOpen: true,
      message,
      title,
    });
  };

  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);

  const filteredProducts = useMemo(() => {
    const list = products.filter((prod) => {
      if (selectedProductCategory !== 'All' && prod.category !== selectedProductCategory) {
        return false;
      }
      if (productSearch.trim()) {
        const q = productSearch.toLowerCase();
        const match =
          prod.name.toLowerCase().includes(q) ||
          prod.category.toLowerCase().includes(q) ||
          prod.shortDescription.toLowerCase().includes(q) ||
          prod.sizeRange.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (productSort === 'name') return a.name.localeCompare(b.name);
      if (productSort === 'category') return a.category.localeCompare(b.category);
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });
  }, [products, selectedProductCategory, productSearch, productSort]);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.featured).slice(0, 6),
    [products]
  );

  const filteredGallery = useMemo(() => {
    if (selectedGalleryCategory === 'All') return gallery;
    return gallery.filter((g) => g.category === selectedGalleryCategory);
  }, [gallery, selectedGalleryCategory]);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Navigation */}
      <Navbar activePage={activePage} onNavigate={handleNavigate} config={config} />

      {/* Secondary Quick-Access Utility Strip (Gallery, FAQs, Admin, Placeholder Customizer) */}
      <div className="bg-slate-900 text-slate-300 border-b border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-6 py-2 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span>Location: {config.businessLocation}</span>
            <span aria-hidden="true">·</span>
            <span className="hidden sm:inline">Phone: {config.phoneNumber}</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('gallery')}
              className={`hover:text-white transition-colors cursor-pointer ${
                activePage === 'gallery' ? 'text-teal-400 font-semibold' : ''
              }`}
            >
              Gallery
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleNavigate('faqs')}
              className={`hover:text-white transition-colors cursor-pointer ${
                activePage === 'faqs' ? 'text-teal-400 font-semibold' : ''
              }`}
            >
              FAQs
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleNavigate('admin')}
              className={`inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer ${
                activePage === 'admin' ? 'text-teal-400 font-semibold' : 'text-teal-300'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Admin Dashboard</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1">
        {/* ============================================================================ */}
        {/* PAGE A: HOME PAGE */}
        {/* ============================================================================ */}
        {activePage === 'home' && (
          <div>
            {/* 1. Hero Section */}
            <section className="relative bg-slate-950 text-white overflow-hidden">
              <div className="absolute inset-0">
                <ResilientImage
                  src={HERO_IMAGE_PATH}
                  alt="Vibrant healthy fishes in the pond at Dara Farm"
                  className="w-full h-full object-cover opacity-50"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-slate-950/35" />
              </div>

              <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-28">
                <div className="max-w-3xl space-y-6">
                  <div className="text-xs font-medium text-teal-300 tracking-wide flex flex-wrap items-center gap-2">
                    <span>Commercial Fish Farming</span>
                    <span aria-hidden="true">·</span>
                    <span>Live & Smoked Catfish</span>
                    <span aria-hidden="true">·</span>
                    <span>Tilapia & Hatchery Seed Stock</span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-white leading-[1.12]">
                    {config.heroHeadline}
                  </h1>

                  <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                    {config.heroSubheadline}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleNavigate('products')}
                      className="px-6 py-3.5 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Explore Our Products
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate('enquire')}
                      className="px-6 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Make an Enquiry
                    </button>
                  </div>
                </div>

                {/* Full-width 4-column Farm Capabilities Strip below Hero text */}
                <div className="mt-16 pt-8 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
                  <div>
                    <p className="font-mono text-xs text-teal-300">01. Table-Size & Smoked Stock</p>
                    <p className="font-semibold text-white mt-1">
                      Live, Freshly Dressed & Kiln-Dried
                    </p>
                    <p className="text-xs text-slate-300 mt-1">
                      Sorted by weight class for households, hotels, grills, and wholesale buyers.
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-xs text-teal-300">02. Hatchery Seed Supply</p>
                    <p className="font-semibold text-white mt-1">
                      Vigorous Fingerlings & Juveniles
                    </p>
                    <p className="text-xs text-slate-300 mt-1">
                      Shooter-graded batches bred from selected broodstock with oxygenated transit.
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-xs text-teal-300">03. Technical Consultancy</p>
                    <p className="font-semibold text-white mt-1">
                      Pond Setup, Feed & Water Guidance
                    </p>
                    <p className="text-xs text-slate-300 mt-1">
                      End-to-end pond engineering, farm management, and practical farmer training.
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-xs text-teal-300">04. Direct Farm-Gate Commerce</p>
                    <p className="font-semibold text-white mt-1">
                      Scheduled Harvests & Bulk Supply
                    </p>
                    <p className="text-xs text-slate-300 mt-1">
                      Transparent digital scale weighing for farm pickup or coordinated delivery.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Featured Products Section */}
            <section className="max-w-7xl mx-auto px-6 py-20 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <p className="text-xs font-semibold text-teal-800">
                    Farm-Gate Product Catalogue
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    Fresh Fish, Hatchery Seed & Aquaculture Supplies
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Browse our primary aquaculture offerings. Select any item to view weight
                    specifications, minimum order quantities, or submit a quotation enquiry.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleNavigate('products')}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-teal-800 hover:text-teal-950 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>View All {products.length} Products</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {isLoadingBootstrap ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-96 bg-white border border-slate-200 rounded-xl p-6 animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {featuredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onViewDetails={(prod, focusEnquiry) =>
                        setSelectedProductModal({ product: prod, focusEnquiry: Boolean(focusEnquiry) })
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            {/* 3. Why Customers Choose Us & Key Offerings (Asymmetric Bento Grid) */}
            <section className="bg-slate-900 text-white py-20">
              <div className="max-w-7xl mx-auto px-6 space-y-12">
                <div className="max-w-2xl space-y-2">
                  <p className="text-xs font-semibold text-teal-400">
                    Why Partner With {config.businessName}
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white">
                    Disciplined Aquaculture Built for Consistent Quality and Supply Reliability
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Whether you are procuring weekly tonnage for a restaurant, stocking 10,000
                    juveniles in your grow-out ponds, or sourcing sand-free smoked catfish, our
                    production protocols prioritize fish health and buyer confidence.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Span 2 Marquee Card */}
                  <div className="lg:col-span-2 bg-slate-800/70 border border-slate-700/80 rounded-xl p-8 flex flex-col md:flex-row gap-6 items-stretch">
                    <div className="flex-1 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <span className="font-mono text-xs text-teal-400">
                          01. Water Quality & Feed Discipline
                        </span>
                        <h3 className="text-xl font-bold text-white">
                          Clean Oxygenated Ponds & Balanced Extruded Nutrition
                        </h3>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          {config.farmingMethodsText}
                        </p>
                      </div>
                      <div className="pt-2 text-xs text-slate-400">
                        Daily dissolved oxygen & pH monitoring · Zero muddy off-flavor · Pre-harvest
                        purging
                      </div>
                    </div>
                    <div className="w-full md:w-64 aspect-4/3 md:aspect-auto rounded-lg overflow-hidden shrink-0">
                      <ResilientImage
                        src={CATFISH_FRESH_IMAGE_PATH}
                        alt="Healthy live catfish in clean oxygenated holding tank"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Span 1 Card */}
                  <div className="bg-slate-800/70 border border-slate-700/80 rounded-xl p-8 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <span className="font-mono text-xs text-teal-400">
                        02. Uniform Weight Grading
                      </span>
                      <h3 className="text-lg font-bold text-white">
                        Sorted to Match Your Exact Market Specification
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        {config.qualityCommitmentText}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavigate('enquire')}
                      className="text-left text-xs font-semibold text-teal-400 hover:text-teal-300 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Request a Bulk Supply Quote</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Span 1 Card */}
                  <div className="bg-slate-800/70 border border-slate-700/80 rounded-xl p-8 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <span className="font-mono text-xs text-teal-400">
                        03. Bio-Secure Hatchery
                      </span>
                      <h3 className="text-lg font-bold text-white">
                        Shooter-Graded Fingerlings & Hardened Juveniles
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        We hand-sort our nursery tanks to separate shooters before dispatch,
                        protecting fellow fish farmers from pond cannibalism and uneven harvests.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavigate('products')}
                      className="text-left text-xs font-semibold text-teal-400 hover:text-teal-300 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Browse Hatchery Stock</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Span 2 Card */}
                  <div className="lg:col-span-2 bg-slate-800/70 border border-slate-700/80 rounded-xl p-8 flex flex-col md:flex-row gap-6 items-stretch">
                    <div className="w-full md:w-64 aspect-4/3 md:aspect-auto rounded-lg overflow-hidden shrink-0">
                      <ResilientImage
                        src={SMOKED_CATFISH_IMAGE_PATH}
                        alt="Kiln-dried golden-brown smoked catfish on stainless steel tray"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <span className="font-mono text-xs text-teal-400">
                          04. Hygienic Value Addition
                        </span>
                        <h3 className="text-xl font-bold text-white">
                          Sand-Free Stainless Kiln Smoking & Chilled Dressing
                        </h3>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          Our processing unit prepares degutted chilled fish and low-moisture
                          kiln-smoked catfish under clean, controlled conditions—ready for retail
                          shelves, household kitchens, and wholesale distribution.
                        </p>
                      </div>
                      <div className="pt-2 text-xs text-slate-400">
                        Stainless-steel perforated racks · Controlled moisture curing · Bulk carton
                        packaging
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 4. Aquaculture Services Section */}
            <section className="max-w-7xl mx-auto px-6 py-20 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <p className="text-xs font-semibold text-teal-800">
                    Technical & Commercial Services
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    Aquaculture Consultancy, Pond Setup & Bulk Supply Arrangements
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    From constructing leak-free concrete and earthen ponds to training farm staff
                    and coordinating recurring B2B fish supply, request any active service below.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleNavigate('services')}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-teal-800 hover:text-teal-950 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore All {activeServices.length} Services</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {activeServices.slice(0, 6).map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    onRequestService={(srv) => setSelectedServiceModal(srv)}
                  />
                ))}
              </div>
            </section>

            {/* 5. Customer Testimonials (Clearly Identified Sample Content Adjacent to Claims) */}
            <section className="bg-white border-y border-slate-200 py-20">
              <div className="max-w-7xl mx-auto px-6 space-y-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-2 max-w-2xl">
                    <p className="text-xs font-semibold text-amber-800">
                      Buyer & Farmer Feedback (Sample Demonstration Content)
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                      Built for Hospitality Buyers, Wholesalers, and Outgrower Farmers
                    </h2>
                    <p className="text-xs text-slate-500">
                      Note: The cards below contain clearly marked sample testimonials to
                      demonstrate layout structure until genuine customer reviews are supplied.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {testimonials.map((t) => (
                    <blockquote
                      key={t.id}
                      className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
                    >
                      <div className="space-y-3">
                        <div className="text-xs text-teal-800 font-medium">
                          Outcome: {t.outcomeMetric}
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                      </div>
                      <footer className="pt-4 border-t border-slate-200/80 text-xs">
                        <div className="font-bold text-slate-900">{t.authorName}</div>
                        <div className="text-slate-500 mt-0.5">
                          {t.authorRole} · {t.organization}
                        </div>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            </section>

            {/* 6. Farm Gallery Preview */}
            <section className="max-w-7xl mx-auto px-6 py-20 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <p className="text-xs font-semibold text-teal-800">Farm & Operations Gallery</p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    Inside Our Ponds, Hatchery Tanks & Smoking Kilns
                  </h2>
                  <p className="text-sm text-slate-600">
                    Explore our production environment. Sample images can be replaced with authentic
                    farm photos anytime in the Admin Dashboard.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleNavigate('gallery')}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-teal-800 hover:text-teal-950 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Open Full Gallery</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {gallery.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setLightboxItem(item)}
                    className="group bg-white border border-slate-200 rounded-xl overflow-hidden cursor-pointer"
                  >
                    <div className="aspect-4/3 w-full overflow-hidden bg-slate-100">
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.title}
                        fallbackLabel={item.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103"
                      />
                    </div>
                    <div className="p-4 space-y-1">
                      <div className="text-xs text-teal-800 font-medium">{item.category}</div>
                      <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 7. Frequently Asked Questions Preview */}
            <section className="bg-slate-100 border-t border-slate-200 py-20">
              <div className="max-w-4xl mx-auto px-6 space-y-8">
                <div className="text-center space-y-2">
                  <p className="text-xs font-semibold text-teal-800">Helpful Buyer Information</p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    Frequently Asked Questions
                  </h2>
                  <p className="text-sm text-slate-600">
                    Common questions about ordering live or smoked fish, booking fingerlings, farm
                    pickup, delivery, and consultancy.
                  </p>
                </div>

                <div className="space-y-3">
                  {faqs.map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    return (
                      <div
                        key={faq.id}
                        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                          aria-expanded={isOpen}
                          className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                        >
                          <div>
                            <span className="text-xs text-teal-800 font-medium block mb-0.5">
                              {faq.category}
                            </span>
                            <span className="text-sm font-semibold text-slate-900">
                              {faq.question}
                            </span>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 8. Homepage Contact & Enquiry Section */}
            <section className="max-w-7xl mx-auto px-6 py-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className="lg:col-span-5 space-y-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-teal-800">
                      Direct Farm Sales & Enquiries
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                      Request a Quotation or Schedule Your Next Fish Supply
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Submit your product or service enquiry using the form, or reach our sales
                      desk directly by phone, email, or WhatsApp.
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-sm">
                    <div className="flex items-start gap-3">
                      <Phone className="w-4 h-4 text-teal-700 shrink-0 mt-1" />
                      <div>
                        <p className="text-xs text-slate-500">Telephone</p>
                        <p className="font-mono font-semibold text-slate-900">
                          {config.phoneNumber}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MessageCircle className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
                      <div>
                        <p className="text-xs text-slate-500">WhatsApp Sales Desk</p>
                        <button
                          type="button"
                          onClick={() =>
                            handleOpenWhatsApp(
                              `Hello ${config.businessName}, I would like to enquire about your fish products and current farm-gate prices.`,
                              'WhatsApp Sales Desk'
                            )
                          }
                          className="font-mono font-semibold text-emerald-800 hover:underline cursor-pointer"
                        >
                          {config.whatsappNumber} (Click to Message)
                        </button>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Mail className="w-4 h-4 text-teal-700 shrink-0 mt-1" />
                      <div>
                        <p className="text-xs text-slate-500">Email Address</p>
                        <p className="font-mono text-slate-900 break-all">{config.emailAddress}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-teal-700 shrink-0 mt-1" />
                      <div>
                        <p className="text-xs text-slate-500">Farm & Office Location</p>
                        <p className="text-slate-900">
                          {config.businessAddress} · {config.businessLocation}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock className="w-4 h-4 text-teal-700 shrink-0 mt-1" />
                      <div>
                        <p className="text-xs text-slate-500">Operating Hours</p>
                        <p className="text-slate-900">{config.openingHours}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <EnquiryFormSection
                    config={config}
                    products={products}
                    services={services}
                    onOpenWhatsApp={handleOpenWhatsApp}
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ============================================================================ */}
        {/* PAGE B: ABOUT US PAGE */}
        {/* ============================================================================ */}
        {activePage === 'about' && (
          <div className="max-w-7xl mx-auto px-6 py-16 space-y-16">
            {/* Header & Story */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-7 space-y-5 flex flex-col justify-center">
                <div className="text-xs font-semibold text-teal-800">
                  About {config.businessName} · {config.businessLocation}
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
                  Committed to Healthy Fish Production, Transparent Grading, and Sustainable
                  Aquaculture
                </h1>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {config.storyText}
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleNavigate('products')}
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
                  >
                    Browse Our Fish Products
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('enquire')}
                    className="px-5 py-2.5 text-xs font-semibold text-slate-800 bg-slate-200 hover:bg-slate-300 rounded-lg cursor-pointer"
                  >
                    Contact Our Farm Team
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 min-h-[280px]">
                <ResilientImage
                  src={HERO_IMAGE_PATH}
                  alt="Fishes in the pond at Dara Farm"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Mission, Vision, Values */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-7 space-y-2">
                <p className="font-mono text-xs text-teal-700">01. Our Mission</p>
                <h2 className="text-lg font-bold text-slate-900">Dependable Farm-Gate Supply</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{config.missionText}</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-7 space-y-2">
                <p className="font-mono text-xs text-teal-700">02. Our Vision</p>
                <h2 className="text-lg font-bold text-slate-900">Regional Aquaculture Benchmark</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{config.visionText}</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-7 space-y-2">
                <p className="font-mono text-xs text-teal-700">03. Core Values</p>
                <h2 className="text-lg font-bold text-slate-900">
                  Hygiene, Honesty & Sustainability
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  We believe in accurate scale weights, clean chemical-free water management,
                  healthy extruded feed nutrition, and keeping every supply commitment we make.
                </p>
              </div>
            </div>

            {/* Farming Methods & Facilities */}
            <div className="bg-slate-900 text-white rounded-2xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-teal-400">
                    Farming Methods & Facilities
                  </p>
                  <h2 className="text-2xl font-bold text-white">
                    How We Raise, Grade, and Process Our Fish Stock
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {config.farmingMethodsText}
                  </p>
                </div>

                <div className="space-y-2 pt-4 border-t border-slate-800">
                  <h3 className="text-base font-bold text-white">
                    Farm Facilities & Bio-Security Operations
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{config.facilitiesText}</p>
                </div>

                <div className="space-y-2 pt-4 border-t border-slate-800">
                  <h3 className="text-base font-bold text-white">
                    Commitment to Quality & Customer Satisfaction
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {config.qualityCommitmentText}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="aspect-4/3 rounded-xl overflow-hidden border border-slate-700">
                  <ResilientImage
                    src={FINGERLINGS_IMAGE_PATH}
                    alt="Indoor hatchery nursery tanks and filtration system"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs text-slate-400">
                  Bio-secure indoor hatchery nursery tanks and oxygenated water circulation
                  facilities (Editable in Admin).
                </p>
              </div>
            </div>

            {/* Team Members Section (Editable Placeholders) */}
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-teal-800">Farm Management Team</p>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Leadership & Operational Specialists
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavigate('admin')}
                  className="text-xs font-medium text-teal-800 hover:underline cursor-pointer"
                >
                  Customize Team Profiles in Admin Dashboard →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {config.teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-2"
                  >
                    <div className="text-xs text-teal-800 font-medium">{member.role}</div>
                    <h3 className="text-base font-bold text-slate-900">{member.name}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{member.bio}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================================ */}
        {/* PAGE C: PRODUCTS CATALOGUE PAGE */}
        {/* ============================================================================ */}
        {activePage === 'products' && (
          <div className="max-w-7xl mx-auto px-6 py-14 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-teal-800">
                  Interactive Product Catalogue
                </p>
                <h1 className="text-3xl font-bold text-slate-900">
                  Fish Products, Hatchery Seed & Aquaculture Feeds
                </h1>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Filter by category, search by size grade, and click any product to view ordering
                  requirements or submit a prefilled quotation enquiry.
                </p>
              </div>

              {/* Search & Sort Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[240px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search catfish, tilapia, fingerlings..."
                    aria-label="Search products"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-slate-500" />
                  <select
                    value={productSort}
                    onChange={(e) =>
                      setProductSort(e.target.value as 'featured' | 'name' | 'category')
                    }
                    aria-label="Sort products"
                    className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  >
                    <option value="featured">Sort: Featured First</option>
                    <option value="name">Sort: Name (A–Z)</option>
                    <option value="category">Sort: Category</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Interactive Category Filter Tabs */}
            <div
              role="tablist"
              aria-label="Product category filter"
              className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-200/70 rounded-xl"
            >
              {ALL_PRODUCT_CATEGORIES.map((category) => {
                const isSelected = selectedProductCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedProductCategory(category)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-white text-slate-900 font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Sample Data Transparency Notice */}
            {products.some((p) => p.isSampleData) && (
              <div className="p-4 bg-amber-50/90 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
                <p>
                  <span className="font-semibold">Demonstration Catalogue Notice: </span>
                  Sample prices and specifications are shown for demonstration and testing. Confirm
                  current live harvest pricing via quotation enquiry, or customize products in the
                  Admin Dashboard.
                </p>
                <button
                  type="button"
                  onClick={() => handleNavigate('admin')}
                  className="font-semibold underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Edit Catalogue in Admin →
                </button>
              </div>
            )}

            {/* Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
                <p className="text-base font-semibold text-slate-900">
                  No products match your current filter
                </p>
                <p className="text-xs text-slate-500">
                  Try clearing your search term or selecting &ldquo;All&rdquo; categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProductCategory('All');
                    setProductSearch('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onViewDetails={(prod, focusEnquiry) =>
                      setSelectedProductModal({
                        product: prod,
                        focusEnquiry: Boolean(focusEnquiry),
                      })
                    }
                  />
                ))}
              </div>
            )}

            {/* Bulk Order Callout Banner */}
            <div className="bg-slate-900 text-white rounded-xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-2xl">
                <h2 className="text-xl font-bold">
                  Ordering Bulk Tonnage for a Restaurant, Hotel, Coldroom, or Market?
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Request a tailored wholesale quotation or set up a weekly/monthly supply schedule
                  for graded live catfish, chilled dressed fish, or export-grade smoked fish.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleNavigate('enquire')}
                className="px-5 py-3 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Request Wholesale Quote
              </button>
            </div>
          </div>
        )}

        {/* ============================================================================ */}
        {/* PAGE D: SERVICES PAGE */}
        {/* ============================================================================ */}
        {activePage === 'services' && (
          <div className="max-w-7xl mx-auto px-6 py-14 space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-teal-800">
                  Professional Aquaculture Services
                </p>
                <h1 className="text-3xl font-bold text-slate-900">
                  Farm Setup Consultancy, Pond Engineering, Training & Bulk Supply
                </h1>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Select &ldquo;Request This Service&rdquo; on any offering below to open a service
                  request form pre-selected with that service.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleOpenWhatsApp(
                    `Hello ${config.businessName}, I would like to discuss an aquaculture consultancy or farm service project.`,
                    'Consultancy & Service Enquiry'
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Discuss Project on WhatsApp</span>
              </button>
            </div>

            {activeServices.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-800">
                  No active services currently enabled
                </p>
                <p className="text-xs text-slate-500">
                  The farm administrator can activate or add services in the Admin Dashboard.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {activeServices.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    onRequestService={(srv) => setSelectedServiceModal(srv)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================================ */}
        {/* PAGE E: DEDICATED ENQUIRY & QUOTATION PAGE */}
        {/* ============================================================================ */}
        {activePage === 'enquire' && (
          <div className="max-w-5xl mx-auto px-6 py-14 space-y-10">
            <div className="space-y-2 text-center max-w-2xl mx-auto">
              <p className="text-xs font-semibold text-teal-800">
                Quotation & Order Desk · {config.businessName}
              </p>
              <h1 className="text-3xl font-bold text-slate-900">
                Make a Product Enquiry, Bulk Order, or Service Request
              </h1>
              <p className="text-sm text-slate-600">
                Complete the form below. Every submission is validated, saved to our database with
                a unique tracking reference number, and can also be shared directly on WhatsApp.
              </p>
            </div>

            <EnquiryFormSection
              config={config}
              products={products}
              services={services}
              onOpenWhatsApp={handleOpenWhatsApp}
            />
          </div>
        )}

        {/* ============================================================================ */}
        {/* PAGE G: CONTACT PAGE */}
        {/* ============================================================================ */}
        {activePage === 'contact' && (
          <div className="max-w-7xl mx-auto px-6 py-14 space-y-12">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-teal-800">Get in Touch</p>
              <h1 className="text-3xl font-bold text-slate-900">
                Contact {config.businessName}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Reach out for farm-gate pickups, wholesale fish supply, fingerling bookings, or
                aquaculture consultancy in {config.businessLocation}.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 text-sm">
                  <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-3">
                    Central Business Contact Details
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-slate-500">Phone Number</p>
                      <p className="font-mono font-semibold text-slate-900 mt-0.5">
                        {config.phoneNumber}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">WhatsApp Contact</p>
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenWhatsApp(
                            `Hello ${config.businessName}, I am contacting you from your website Contact page.`,
                            'Direct WhatsApp Contact'
                          )
                        }
                        className="font-mono font-semibold text-emerald-800 hover:underline mt-0.5 cursor-pointer"
                      >
                        {config.whatsappNumber} — Open WhatsApp Chat
                      </button>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Email Address</p>
                      <p className="font-mono text-slate-900 mt-0.5 break-all">
                        {config.emailAddress}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Physical Farm & Office Address</p>
                      <p className="text-slate-900 mt-0.5">
                        {config.businessAddress}
                        <br />
                        <span className="text-slate-600">{config.businessLocation}</span>
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Business Opening Hours</p>
                      <p className="text-slate-900 mt-0.5">{config.openingHours}</p>
                    </div>
                  </div>

                  {config.mapEmbedOrLink ? (
                    <div className="pt-3 border-t border-slate-200">
                      <a
                        href={config.mapEmbedOrLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline"
                      >
                        <MapPin className="w-4 h-4" />
                        <span>Open Farm Location on Google Maps</span>
                      </a>
                    </div>
                  ) : (
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
                      <p className="font-medium text-slate-800">Map & Directions Link</p>
                      <p className="mt-0.5">
                        Once your exact farm coordinates or Google Maps link are added in the Admin
                        Dashboard, a direct interactive map link will appear here.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7">
                <EnquiryFormSection
                  config={config}
                  products={products}
                  services={services}
                  onOpenWhatsApp={handleOpenWhatsApp}
                  defaultEnquiryType="General Enquiry"
                />
              </div>
            </div>
          </div>
        )}

        {/* ============================================================================ */}
        {/* PAGE H: GALLERY PAGE */}
        {/* ============================================================================ */}
        {activePage === 'gallery' && (
          <div className="max-w-7xl mx-auto px-6 py-14 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-teal-800">Visual Tour</p>
                <h1 className="text-3xl font-bold text-slate-900">
                  Farm Ponds, Fish Stock, Hatchery & Operations Gallery
                </h1>
                <p className="text-sm text-slate-600">
                  Filter photos by operational category. Sample demonstration images can be
                  replaced with your farm&apos;s authentic photos in the Admin Dashboard.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleNavigate('admin')}
                className="text-xs font-semibold text-teal-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Manage Gallery Photos in Admin →
              </button>
            </div>

            {/* Category Filter Bar */}
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-200/70 rounded-xl w-fit">
              {ALL_GALLERY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedGalleryCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedGalleryCategory === cat
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredGallery.map((item) => (
                <figure
                  key={item.id}
                  onClick={() => setLightboxItem(item)}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden cursor-pointer group"
                >
                  <div className="aspect-4/3 w-full bg-slate-100 overflow-hidden">
                    <ResilientImage
                      src={item.imageUrl}
                      alt={item.title}
                      fallbackLabel={item.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103"
                    />
                  </div>
                  <figcaption className="p-5 space-y-1.5">
                    <div className="text-xs text-teal-800 font-medium">{item.category}</div>
                    <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.caption}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================================ */}
        {/* PAGE I: FAQS PAGE */}
        {/* ============================================================================ */}
        {activePage === 'faqs' && (
          <div className="max-w-4xl mx-auto px-6 py-14 space-y-10">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-teal-800">Customer Support & Ordering Guide</p>
              <h1 className="text-3xl font-bold text-slate-900">
                Frequently Asked Questions
              </h1>
              <p className="text-sm text-slate-600">
                Answers regarding live fish harvests, kiln-smoked catfish, hatchery fingerling
                collection, bulk orders, delivery, and payment confirmation.
              </p>
            </div>

            <div className="space-y-3">
              {faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <div>
                        <span className="text-xs text-teal-800 font-medium block mb-0.5">
                          {faq.category}
                        </span>
                        <span className="text-base font-semibold text-slate-900">
                          {faq.question}
                        </span>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="bg-slate-900 text-white rounded-xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-lg font-bold">Still have a question about an order?</h2>
                <p className="text-xs text-slate-300">
                  Send us an enquiry or chat directly with our farm sales desk on WhatsApp.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => handleNavigate('enquire')}
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-lg cursor-pointer"
                >
                  Make an Enquiry
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleOpenWhatsApp(
                      `Hello ${config.businessName}, I have a question regarding ordering fish products from your farm.`,
                      'Ask a Question on WhatsApp'
                    )
                  }
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 rounded-lg cursor-pointer"
                >
                  WhatsApp Us
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================================ */}
        {/* PAGE J: SECURE ADMIN DASHBOARD */}
        {/* ============================================================================ */}
        {activePage === 'admin' && (
          <AdminDashboard
            config={config}
            products={products}
            services={services}
            gallery={gallery}
            onRefreshPublicData={fetchBootstrapData}
            onOpenWhatsApp={handleOpenWhatsApp}
          />
        )}
      </main>

      {/* Footer */}
      <Footer
        config={config}
        onNavigate={handleNavigate}
        onOpenWhatsApp={handleOpenWhatsApp}
      />

      {/* Floating WhatsApp Button on Every Page */}
      <button
        type="button"
        onClick={() =>
          handleOpenWhatsApp(
            `Hello ${config.businessName}, I am visiting your website and would like to enquire about your fish products and services.`,
            'Chat on WhatsApp'
          )
        }
        aria-label="Contact us on WhatsApp"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-full shadow-lg transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
      >
        <MessageCircle className="w-4 h-4" />
        <span>WhatsApp Enquiry</span>
      </button>

      {/* Product Detail & Prefilled Enquiry Modal */}
      <ProductDetailModal
        product={selectedProductModal?.product ?? null}
        focusEnquiryInitially={selectedProductModal?.focusEnquiry}
        onClose={() => setSelectedProductModal(null)}
        config={config}
        onOpenWhatsApp={handleOpenWhatsApp}
      />

      {/* Service Request Modal */}
      <ServiceRequestModal
        service={selectedServiceModal}
        allServices={services}
        onClose={() => setSelectedServiceModal(null)}
        config={config}
        onOpenWhatsApp={handleOpenWhatsApp}
      />

      {/* WhatsApp Message Review & Launch Modal */}
      <WhatsAppModal
        isOpen={whatsAppDialog.isOpen}
        onClose={() => setWhatsAppDialog((prev) => ({ ...prev, isOpen: false }))}
        config={config}
        initialMessage={whatsAppDialog.message}
        contextTitle={whatsAppDialog.title}
      />

      {/* Gallery Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="bg-white rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900 text-white">
              <div className="text-xs text-slate-300">
                {lightboxItem.category} · {lightboxItem.title}
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close image preview"
                className="text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-16/9 w-full bg-slate-950">
              <ResilientImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="p-5">
              <h3 className="text-base font-bold text-slate-900">{lightboxItem.title}</h3>
              <p className="text-xs text-slate-600 mt-1">{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
