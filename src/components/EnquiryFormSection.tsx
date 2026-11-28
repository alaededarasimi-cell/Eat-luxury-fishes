import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, AlertCircle } from 'lucide-react';
import { DEFAULT_FORMSPREE_ENDPOINT, submitEnquiryWithFormspree } from '../utils/submitEnquiry.ts';
import type {
  AquacultureService,
  BusinessConfig,
  ContactMethod,
  CustomerType,
  DeliveryPreference,
  EnquiryType,
  Product,
} from '../types.ts';

interface EnquiryFormSectionProps {
  config: BusinessConfig;
  products: Product[];
  services: AquacultureService[];
  onOpenWhatsApp: (message: string, title?: string) => void;
  defaultEnquiryType?: EnquiryType;
  defaultItemOfInterest?: string;
}

export const EnquiryFormSection: React.FC<EnquiryFormSectionProps> = ({
  config,
  products,
  services,
  onOpenWhatsApp,
  defaultEnquiryType = 'Product Enquiry',
  defaultItemOfInterest = '',
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [customerType, setCustomerType] = useState<CustomerType>('Individual');
  const [enquiryType, setEnquiryType] = useState<EnquiryType>(defaultEnquiryType);
  const [itemOfInterest, setItemOfInterest] = useState(
    defaultItemOfInterest || (products[0]?.name ?? 'Table-Size Live African Catfish')
  );
  const [quantity, setQuantity] = useState('');
  const [preferredSize, setPreferredSize] = useState('');
  const [deliveryPreference, setDeliveryPreference] = useState<DeliveryPreference>('Farm Pickup');
  const [location, setLocation] = useState('');
  const [preferredContactMethod, setPreferredContactMethod] = useState<ContactMethod>('WhatsApp');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submittedRecord, setSubmittedRecord] = useState<{
    referenceNumber: string;
    enquiryType: string;
    itemOfInterest: string;
    status: string;
    createdAt: string;
    formspreeDelivered: boolean;
    formspreeError?: string;
  } | null>(null);

  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name (minimum 2 characters).';
    }
    const cleanPhone = phone.replace(/[\s\-().]/g, '');
    if (!cleanPhone || !/^\+?[0-9]{7,16}$/.test(cleanPhone)) {
      errs.phone = 'Please enter a valid phone or WhatsApp number (7–16 digits).';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!itemOfInterest.trim()) {
      errs.itemOfInterest = 'Please select or enter a product or service of interest.';
    }
    if (!location.trim() || location.trim().length < 2) {
      errs.location = 'Please enter your city, state, or delivery destination.';
    }
    if (!message.trim() || message.trim().length < 5) {
      errs.message = 'Please enter your message, specifications, or quotation requirements.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const buildWhatsAppSummary = (refNum?: string) => {
    return [
      `Hello ${config.businessName}, I am contacting you regarding a ${enquiryType}:`,
      refNum ? `Enquiry Reference: ${refNum}` : '',
      `Name: ${fullName || '[Your Name]'} (${customerType})`,
      `Phone: ${phone || '[Your Phone]'}`,
      `Product / Service of Interest: ${itemOfInterest}`,
      quantity ? `Quantity Required: ${quantity}` : '',
      preferredSize ? `Preferred Size / Grade: ${preferredSize}` : '',
      `Delivery / Collection: ${deliveryPreference}`,
      `Customer Location: ${location || '[Your Location]'}`,
      `Preferred Contact Method: ${preferredContactMethod}`,
      `Details: ${message || '[Your Message]'}`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage('');
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const result = await submitEnquiryWithFormspree(
        {
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          customerType,
          enquiryType,
          itemOfInterest: itemOfInterest.trim(),
          quantity: quantity.trim() || 'Not specified',
          preferredSize: preferredSize.trim() || 'Standard / Any',
          deliveryPreference,
          location: location.trim(),
          preferredContactMethod,
          message: message.trim(),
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
          result.error ||
            'We could not complete your submission. Please verify the highlighted fields and try again.'
        );
        return;
      }

      setSubmittedRecord({
        referenceNumber: result.enquiry.referenceNumber,
        enquiryType: result.enquiry.enquiryType,
        itemOfInterest: result.enquiry.itemOfInterest,
        status: result.enquiry.status,
        createdAt: result.enquiry.createdAt,
        formspreeDelivered: result.formspreeDelivered,
        formspreeError: result.formspreeError,
      });
    } catch {
      setErrorMessage(
        'Unable to connect to the server to save your enquiry. Please try again or use the direct WhatsApp button below.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedRecord(null);
    setQuantity('');
    setPreferredSize('');
    setMessage('');
    setErrorMessage('');
    setFieldErrors({});
  };

  if (submittedRecord) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-2xl mx-auto space-y-6">
        <div className="flex items-start gap-3.5">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-slate-900">
              {submittedRecord.formspreeDelivered
                ? 'Enquiry Saved & Sent to Our Email Inbox'
                : 'Enquiry Saved to Farm Database'}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Thank you, <span className="font-semibold text-slate-900">{fullName}</span>. Your
              enquiry has been saved to our farm database
              {submittedRecord.formspreeDelivered
                ? ' and forwarded via Formspree to our team email inbox'
                : ''}
              . Our sales team will respond via{' '}
              <span className="font-semibold text-slate-900">{preferredContactMethod}</span>.
            </p>
            {!submittedRecord.formspreeDelivered && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3 py-2 mt-2">
                Note: Your enquiry was saved with reference{' '}
                <span className="font-mono font-semibold">{submittedRecord.referenceNumber}</span>,
                but automatic email forwarding did not complete
                {submittedRecord.formspreeError ? ` (${submittedRecord.formspreeError})` : ''}. Please
                also send a quick WhatsApp message below for fastest response.
              </p>
            )}
          </div>
        </div>

        <div className="p-5 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <span className="text-slate-500">Enquiry Reference Number:</span>
            <span className="font-mono text-sm font-bold text-teal-800 tabular-nums">
              {submittedRecord.referenceNumber}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Enquiry Type:</span>
            <span className="font-medium text-slate-900">{submittedRecord.enquiryType}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Product / Service:</span>
            <span className="font-medium text-slate-900">{submittedRecord.itemOfInterest}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Email Notification:</span>
            <span
              className={`font-medium ${
                submittedRecord.formspreeDelivered ? 'text-emerald-800' : 'text-amber-700'
              }`}
            >
              {submittedRecord.formspreeDelivered ? 'Delivered via Formspree' : 'Pending / WhatsApp Recommended'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Current Status:</span>
            <span className="font-mono text-emerald-800 font-semibold">{submittedRecord.status}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Submission Date:</span>
            <span className="font-mono text-slate-700 tabular-nums">
              {new Date(submittedRecord.createdAt).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() =>
              onOpenWhatsApp(
                buildWhatsAppSummary(submittedRecord.referenceNumber),
                `WhatsApp Follow-Up (${submittedRecord.referenceNumber})`
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Open WhatsApp with Reference #{submittedRecord.referenceNumber}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      action={config.formspreeEndpoint || DEFAULT_FORMSPREE_ENDPOINT}
      method="POST"
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
    >
      <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Enquiry & Bulk Quotation Form
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete the form below to receive a formal farm-gate quotation or schedule a harvest.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onOpenWhatsApp(
              buildWhatsAppSummary(),
              'Direct WhatsApp Enquiry'
            )
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Prefer Direct WhatsApp?</span>
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Honeypot anti-spam field */}
      <input
        type="text"
        name="website_url"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-fullname" className="block text-xs font-medium text-slate-700 mb-1">
            Full Name *
          </label>
          <input
            id="enq-fullname"
            name="fullName"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name or company representative"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          {fieldErrors.fullName && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.fullName}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-phone" className="block text-xs font-medium text-slate-700 mb-1">
            Phone / WhatsApp Number *
          </label>
          <input
            id="enq-phone"
            name="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. +234 803 123 4567"
            className="w-full px-3.5 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          {fieldErrors.phone && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.phone}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-email" className="block text-xs font-medium text-slate-700 mb-1">
            Email Address *
          </label>
          <input
            id="enq-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          {fieldErrors.email && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-customer-type" className="block text-xs font-medium text-slate-700 mb-1">
            Customer Type *
          </label>
          <select
            id="enq-customer-type"
            name="customerType"
            value={customerType}
            onChange={(e) => setCustomerType(e.target.value as CustomerType)}
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="Individual">Individual</option>
            <option value="Retailer">Retailer</option>
            <option value="Wholesaler">Wholesaler</option>
            <option value="Restaurant">Restaurant / Hotel / Catering</option>
            <option value="Fish Farmer">Fish Farmer</option>
            <option value="Distributor">Distributor</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor="enq-type" className="block text-xs font-medium text-slate-700 mb-1">
            Enquiry Type *
          </label>
          <select
            id="enq-type"
            name="enquiryType"
            value={enquiryType}
            onChange={(e) => setEnquiryType(e.target.value as EnquiryType)}
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="Product Enquiry">Product Enquiry</option>
            <option value="Bulk Purchase">Bulk Purchase (Wholesale / B2B)</option>
            <option value="Service Request">Service Request / Consultancy</option>
            <option value="Partnership">Off-Taker / Supply Partnership</option>
            <option value="General Enquiry">General Enquiry</option>
          </select>
        </div>

        <div>
          <label htmlFor="enq-item" className="block text-xs font-medium text-slate-700 mb-1">
            Product or Service of Interest *
          </label>
          <select
            id="enq-item"
            name="itemOfInterest"
            value={itemOfInterest}
            onChange={(e) => setItemOfInterest(e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <optgroup label="Fish & Aquaculture Products">
              {products.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name} ({p.category})
                </option>
              ))}
            </optgroup>
            <optgroup label="Aquaculture Services">
              {services
                .filter((s) => s.active)
                .map((s) => (
                  <option key={s.id} value={s.title}>
                    {s.codeNumber}. {s.title}
                  </option>
                ))}
            </optgroup>
            <option value="General / Custom Requirement">General / Custom Requirement</option>
          </select>
          {fieldErrors.itemOfInterest && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.itemOfInterest}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-quantity" className="block text-xs font-medium text-slate-700 mb-1">
            Quantity Required (If Applicable)
          </label>
          <input
            id="enq-quantity"
            name="quantity"
            type="text"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="e.g. 200 kg weekly, 5,000 juveniles, 10 cartons"
            className="w-full px-3.5 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div>
          <label htmlFor="enq-size" className="block text-xs font-medium text-slate-700 mb-1">
            Preferred Size / Weight Grade (Optional)
          </label>
          <input
            id="enq-size"
            name="preferredSize"
            type="text"
            value={preferredSize}
            onChange={(e) => setPreferredSize(e.target.value)}
            placeholder="e.g. 1.0kg – 1.5kg table size, or 10g–15g juveniles"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div>
          <label htmlFor="enq-location" className="block text-xs font-medium text-slate-700 mb-1">
            Customer Location (City, State) *
          </label>
          <input
            id="enq-location"
            name="location"
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Lekki, Lagos State"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          {fieldErrors.location && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.location}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-contact-method" className="block text-xs font-medium text-slate-700 mb-1">
            Preferred Contact Method *
          </label>
          <select
            id="enq-contact-method"
            name="preferredContactMethod"
            value={preferredContactMethod}
            onChange={(e) => setPreferredContactMethod(e.target.value as ContactMethod)}
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="WhatsApp">WhatsApp</option>
            <option value="Phone Call">Phone Call</option>
            <option value="Email">Email</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="enq-message" className="block text-xs font-medium text-slate-700 mb-1">
          Message or Additional Requirements *
        </label>
        <textarea
          id="enq-message"
          name="message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your order volume, preferred pickup or delivery schedule, smoking/dressing preferences, or consultancy project..."
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
        />
        {fieldErrors.message && (
          <p className="text-xs text-red-600 mt-1">{fieldErrors.message}</p>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
        <p className="text-xs text-slate-500">
          Your enquiry is saved directly to our farm database with an instant reference number.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto px-6 py-3 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {submitting ? 'Saving Enquiry...' : 'Submit Enquiry & Request Quote'}
        </button>
      </div>
    </form>
  );
};
