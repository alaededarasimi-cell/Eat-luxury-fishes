export type ProductCategory =
  | 'Live Catfish'
  | 'Fresh Catfish'
  | 'Smoked Catfish'
  | 'Tilapia'
  | 'Fingerlings'
  | 'Juvenile Fish'
  | 'Fish Feed'
  | 'Other Aquaculture Products';

export type AvailabilityStatus =
  | 'Available for Order'
  | 'Seasonal / Pre-Order'
  | 'Bulk Order Only'
  | 'Out of Stock';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  shortDescription: string;
  fullDescription: string;
  sizeRange: string;
  availableSizes: string[];
  priceDisplay: string; // e.g. "₦2,800 / kg (Sample)" or "Request a Quote"
  priceType: 'fixed_sample' | 'quote_only';
  unit: string;
  minimumOrder: string;
  orderingRequirements: string;
  availability: AvailabilityStatus;
  imageUrl: string;
  featured: boolean;
  isSampleData: boolean;
}

export interface AquacultureService {
  id: string;
  codeNumber: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  benefits: string[];
  deliverables: string;
  imageUrl: string;
  active: boolean;
  isSampleData: boolean;
}

export type CustomerType =
  | 'Individual'
  | 'Retailer'
  | 'Wholesaler'
  | 'Restaurant'
  | 'Fish Farmer'
  | 'Distributor'
  | 'Other';

export type EnquiryType =
  | 'Product Enquiry'
  | 'Bulk Purchase'
  | 'Service Request'
  | 'Partnership'
  | 'General Enquiry';

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export type ContactMethod = 'Phone Call' | 'WhatsApp' | 'Email';

export type DeliveryPreference = 'Farm Pickup' | 'Local Delivery' | 'Bulk Freight / Waybill' | 'Not Applicable';

export interface Enquiry {
  id: string;
  referenceNumber: string;
  fullName: string;
  phone: string;
  email: string;
  customerType: CustomerType;
  enquiryType: EnquiryType;
  itemOfInterest: string;
  quantity: string;
  preferredSize: string;
  deliveryPreference: DeliveryPreference;
  location: string;
  preferredContactMethod: ContactMethod;
  estimatedBudget?: string;
  preferredDate?: string;
  message: string;
  status: EnquiryStatus;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
  isSampleData: boolean;
  notificationLog?: string;
}

export type GalleryCategory =
  | 'Fish Ponds'
  | 'Catfish'
  | 'Tilapia'
  | 'Fingerlings'
  | 'Harvesting'
  | 'Farm Facilities'
  | 'Training & Consultancy';

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  caption: string;
  imageUrl: string;
  isSampleData: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  isPlaceholder: boolean;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  authorName: string;
  authorRole: string;
  organization: string;
  location: string;
  outcomeMetric: string;
  isSampleData: boolean;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface BusinessConfig {
  businessName: string;
  businessLocation: string;
  phoneNumber: string;
  whatsappNumber: string;
  emailAddress: string;
  businessAddress: string;
  currencySymbol: string;
  currencyCode: string;
  openingHours: string;
  mapEmbedOrLink: string;
  heroHeadline: string;
  heroSubheadline: string;
  storyText: string;
  missionText: string;
  visionText: string;
  farmingMethodsText: string;
  facilitiesText: string;
  qualityCommitmentText: string;
  socialLinks: {
    facebook: string;
    instagram: string;
    linkedin: string;
    twitter: string;
  };
  teamMembers: TeamMember[];
  showSampleBanner: boolean;
  formspreeEndpoint?: string;
}

export type ActivePage =
  | 'home'
  | 'about'
  | 'products'
  | 'services'
  | 'gallery'
  | 'faqs'
  | 'contact'
  | 'enquire'
  | 'admin';
