import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, MessageCircle, AlertCircle } from 'lucide-react';
import { ResilientImage } from './ResilientImage.tsx';
import { DEFAULT_FORMSPREE_ENDPOINT, submitEnquiryWithFormspree } from '../utils/submitEnquiry.ts';
import type {
  BusinessConfig,
  ContactMethod,
  CustomerType,
  DeliveryPreference,
  Product,
} from '../types.ts';

interface ProductDetailModalProps {
  product: Product | null;
  focusEnquiryInitially?: boolean;
  onClose: () => void;
  config: BusinessConfig;
  onOpenWhatsApp: (message: string, title?: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  config,
  onOpenWhatsApp,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [customerType, setCustomerType] = useState<CustomerType>('Individual');
  const [quantity, setQuantity] = useState('');
  const [preferredSize, setPreferredSize] = useState('');
  const [deliveryPreference, setDeliveryPreference] = useState<DeliveryPreference>('Farm Pickup');
  const [location, setLocation] = useState('');
  const [preferredContactMethod, setPreferredContactMethod] = useState<ContactMethod>('WhatsApp');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submittedRef, setSubmittedRef] = useState<{
    referenceNumber: string;
    createdAt: string;
    formspreeDelivered: boolean;
    formspreeError?: string;
  } | null>(null);

  useEffect(() => {
    if (product) {
      setPreferredSize(product.availableSizes[0] || product.sizeRange);
      setQuantity(product.minimumOrder || '');
      setSubmittedRef(null);
      setErrorMessage('');
      setFieldErrors({});
    }
  }, [product]);

  if (!product) return null;

  const validateClient = () => {
    const errs: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name.';
    }
    const cleanPhone = phone.replace(/[\s\-().]/g, '');
    if (!cleanPhone || !/^\+?[0-9]{7,16}$/.test(cleanPhone)) {
      errs.phone = 'Enter a valid phone or WhatsApp number (7–16 digits).';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (!quantity.trim()) {
      errs.quantity = 'Specify the quantity or weight required.';
    }
    if (!location.trim()) {
      errs.location = 'Specify your location or delivery city.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const buildWhatsAppMessage = (refNum?: string) => {
    const lines = [
      `Hello ${config.businessName}, I would like to enquire about the following product:`,
      refNum ? `Reference Number: ${refNum}` : '',
      `Product: ${product.name} (${product.category})`,
      `Quantity Required: ${quantity || 'To be discussed'}`,
      `Preferred Size/Grade: ${preferredSize || product.sizeRange}`,
      `Collection/Delivery: ${deliveryPreference}`,
      `Customer Name: ${fullName || '[Your Name]'} (${customerType})`,
      `Location: ${location || '[Your Location]'}`,
      notes ? `Additional Notes: ${notes}` : '',
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage('');
    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const result = await submitEnquiryWithFormspree(
        {
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          customerType,
          enquiryType:
            customerType === 'Wholesaler' ||
            customerType === 'Distributor' ||
            customerType === 'Restaurant'
              ? 'Bulk Purchase'
              : 'Product Enquiry',
          itemOfInterest: `${product.name} (${product.category})`,
          quantity: quantity.trim(),
          preferredSize: preferredSize.trim(),
          deliveryPreference,
          location: location.trim(),
          preferredContactMethod,
          message:
            notes.trim() ||
            `Product enquiry for ${quantity.trim()} of ${product.name} (${preferredSize.trim()}), ${deliveryPreference}.`,
          website_url: honeypot,
        },
        config.businessName,
        config.formspreeEndpoint
      );

      if (!result.ok || !result.enquiry) {
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        setErrorMessage(
          result.error || 'Could not save your enquiry. Please check your details and try again.'
        );
        return;
      }

      setSubmittedRef({
        referenceNumber: result.enquiry.referenceNumber,
        createdAt: result.enquiry.createdAt,
        formspreeDelivered: result.formspreeDelivered,
        formspreeError: result.formspreeError,
      });
    } catch {
      setErrorMessage(
        'Network error while saving your enquiry. Please check your connection or use the WhatsApp option below.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-4xl w-full my-8 overflow-hidden shadow-xl">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div className="text-xs text-slate-300 flex items-center gap-2">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.availability}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="text-slate-400 hover:text-white transition-colors p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Product Information */}
          <div className="lg:col-span-5 p-6 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 space-y-5">
            <div className="aspect-4/3 w-full rounded-lg overflow-hidden bg-slate-200">
              <ResilientImage
                src={product.imageUrl}
                alt={product.name}
                fallbackLabel={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-2">
              <h2 id="product-modal-title" className="text-xl font-bold text-slate-900">
                {product.name}
              </h2>
              <p className="font-mono text-base font-semibold text-teal-800 tabular-nums">
                {product.priceDisplay}
              </p>
              {product.isSampleData && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
                  Note: This product entry displays sample specifications and pricing for
                  demonstration. Confirm current farm-gate rates via enquiry or update in Admin.
                </p>
              )}
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{product.fullDescription}</p>

            <dl className="space-y-2.5 pt-3 border-t border-slate-200 text-xs">
              <div>
                <dt className="text-slate-500 font-medium">Available Size / Weight Grades</dt>
                <dd className="text-slate-900 mt-1 space-y-1">
                  {product.availableSizes.map((sz) => (
                    <div key={sz} className="font-mono">
                      • {sz}
                    </div>
                  ))}
                </dd>
              </div>
              <div className="flex justify-between pt-1">
                <dt className="text-slate-500 font-medium">Minimum Order:</dt>
                <dd className="font-mono text-slate-900">{product.minimumOrder}</dd>
              </div>
              <div className="pt-1">
                <dt className="text-slate-500 font-medium">Ordering & Harvest Requirements:</dt>
                <dd className="text-slate-700 mt-0.5 leading-relaxed">
                  {product.orderingRequirements}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Column: Prefilled Product Enquiry Form */}
          <div className="lg:col-span-7 p-6">
            {submittedRef ? (
              <div className="py-8 space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-slate-900">
                      {submittedRef.formspreeDelivered
                        ? 'Product Enquiry Saved & Emailed'
                        : 'Product Enquiry Saved & Logged'}
                    </h3>
                    <p className="text-sm text-slate-600">
                      Your quotation request for <span className="font-semibold text-slate-900">{product.name}</span> has been recorded in our database
                      {submittedRef.formspreeDelivered ? ' and forwarded to our Formspree email inbox' : ''}.
                    </p>
                    {!submittedRef.formspreeDelivered && (
                      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3 py-2 mt-2">
                        Note: Enquiry saved with reference{' '}
                        <span className="font-mono font-semibold">{submittedRef.referenceNumber}</span>,
                        but Formspree email forwarding could not be confirmed
                        {submittedRef.formspreeError ? ` (${submittedRef.formspreeError})` : ''}. You can
                        also tap &quot;Also Send via WhatsApp&quot; below.
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Enquiry Reference Number:</span>
                    <span className="font-mono font-bold text-teal-800 tabular-nums">
                      {submittedRef.referenceNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Requested Quantity & Size:</span>
                    <span className="font-mono text-slate-900">
                      {quantity} · {preferredSize}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Fulfillment Preference:</span>
                    <span className="text-slate-900">{deliveryPreference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Email Notification:</span>
                    <span
                      className={`font-medium ${
                        submittedRef.formspreeDelivered ? 'text-emerald-800' : 'text-amber-700'
                      }`}
                    >
                      {submittedRef.formspreeDelivered ? 'Delivered via Formspree' : 'Pending / WhatsApp Recommended'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenWhatsApp(
                        buildWhatsAppMessage(submittedRef.referenceNumber),
                        `WhatsApp Follow-Up (${submittedRef.referenceNumber})`
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Also Send via WhatsApp</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form
                action={config.formspreeEndpoint || DEFAULT_FORMSPREE_ENDPOINT}
                method="POST"
                onSubmit={handleSubmit}
                noValidate
                className="space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Enquire or Request a Quote for This Product
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Specify your desired weight grade, quantity, and collection preference.
                    </p>
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-xs text-red-800">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Honeypot */}
                <input
                  type="text"
                  name="website_url"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      name="fullName"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name or business contact"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                    {fieldErrors.fullName && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Customer Category *
                    </label>
                    <select
                      name="customerType"
                      value={customerType}
                      onChange={(e) => setCustomerType(e.target.value as CustomerType)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    >
                      <option value="Individual">Individual / Household</option>
                      <option value="Restaurant">Restaurant / Hotel / Lounge</option>
                      <option value="Wholesaler">Wholesaler / Coldroom</option>
                      <option value="Retailer">Retailer / Market Trader</option>
                      <option value="Fish Farmer">Fish Farmer (Seed / Feed)</option>
                      <option value="Distributor">Distributor / Exporter</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      name="phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +234 803 123 4567"
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                    {fieldErrors.phone && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                    {fieldErrors.email && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Quantity Required ({product.unit}) *
                    </label>
                    <input
                      name="quantity"
                      type="text"
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder={`e.g. 50 ${product.unit}`}
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                    {fieldErrors.quantity && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.quantity}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Preferred Size / Weight Grade
                    </label>
                    <select
                      name="preferredSize"
                      value={preferredSize}
                      onChange={(e) => setPreferredSize(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    >
                      {product.availableSizes.map((sz) => (
                        <option key={sz} value={sz}>
                          {sz}
                        </option>
                      ))}
                      <option value="Custom / Mixed Grade">Custom / Mixed Grade (Specify in notes)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Delivery or Pickup Preference
                    </label>
                    <select
                      name="deliveryPreference"
                      value={deliveryPreference}
                      onChange={(e) => setDeliveryPreference(e.target.value as DeliveryPreference)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    >
                      <option value="Farm Pickup">Farm-Gate Pickup</option>
                      <option value="Local Delivery">Local Delivery (Request Quote)</option>
                      <option value="Bulk Freight / Waybill">Interstate Waybill / Bulk Freight</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Customer Location (City / State) *
                    </label>
                    <input
                      name="location"
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Ikeja, Lagos"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                    {fieldErrors.location && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.location}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Additional Notes or Delivery Schedule
                  </label>
                  <textarea
                    name="message"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Specify preferred harvest date, dressing/smoking instructions, or recurring supply needs..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenWhatsApp(
                        buildWhatsAppMessage(),
                        `Enquire via WhatsApp: ${product.name}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Enquire on WhatsApp Instead</span>
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {submitting ? 'Submitting Enquiry...' : 'Submit Product Enquiry'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
