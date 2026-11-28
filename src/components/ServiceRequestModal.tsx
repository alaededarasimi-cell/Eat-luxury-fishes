import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, MessageCircle, AlertCircle } from 'lucide-react';
import { DEFAULT_FORMSPREE_ENDPOINT, submitEnquiryWithFormspree } from '../utils/submitEnquiry.ts';
import type {
  AquacultureService,
  BusinessConfig,
  ContactMethod,
  CustomerType,
} from '../types.ts';

interface ServiceRequestModalProps {
  service: AquacultureService | null;
  allServices: AquacultureService[];
  onClose: () => void;
  config: BusinessConfig;
  onOpenWhatsApp: (message: string, title?: string) => void;
}

export const ServiceRequestModal: React.FC<ServiceRequestModalProps> = ({
  service,
  allServices,
  onClose,
  config,
  onOpenWhatsApp,
}) => {
  const [selectedServiceTitle, setSelectedServiceTitle] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [customerType, setCustomerType] = useState<CustomerType>('Fish Farmer');
  const [location, setLocation] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [preferredContactMethod, setPreferredContactMethod] = useState<ContactMethod>('WhatsApp');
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
    if (service) {
      setSelectedServiceTitle(service.title);
      setSubmittedRef(null);
      setErrorMessage('');
      setFieldErrors({});
    }
  }, [service]);

  if (!service) return null;

  const validateClient = () => {
    const errs: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name.';
    }
    const cleanPhone = phone.replace(/[\s\-().]/g, '');
    if (!cleanPhone || !/^\+?[0-9]{7,16}$/.test(cleanPhone)) {
      errs.phone = 'Enter a valid phone or WhatsApp number.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (!location.trim()) {
      errs.location = 'Please provide your farm or project location.';
    }
    if (!projectDescription.trim() || projectDescription.trim().length < 8) {
      errs.projectDescription = 'Please describe your project or service needs briefly.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const buildWhatsAppMessage = (refNum?: string) => {
    return [
      `Hello ${config.businessName}, I would like to request an aquaculture service:`,
      refNum ? `Service Reference: ${refNum}` : '',
      `Requested Service: ${selectedServiceTitle}`,
      `Customer Name: ${fullName || '[Your Name]'} (${customerType})`,
      `Project Location: ${location || '[Your Location]'}`,
      estimatedBudget ? `Estimated Budget: ${estimatedBudget}` : '',
      preferredDate ? `Preferred Start / Visit Date: ${preferredDate}` : '',
      `Project Description: ${projectDescription || '[Project Details]'}`,
      additionalRequirements ? `Additional Requirements: ${additionalRequirements}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage('');
    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const combinedMessage = [
        projectDescription.trim(),
        additionalRequirements.trim()
          ? `Additional Requirements: ${additionalRequirements.trim()}`
          : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const result = await submitEnquiryWithFormspree(
        {
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          customerType,
          enquiryType: 'Service Request',
          itemOfInterest: selectedServiceTitle,
          quantity: estimatedBudget ? `Budget: ${estimatedBudget.trim()}` : 'Service Project',
          preferredSize: preferredDate ? `Target Date: ${preferredDate}` : 'Flexible Schedule',
          deliveryPreference: 'Not Applicable',
          location: location.trim(),
          preferredContactMethod,
          estimatedBudget: estimatedBudget.trim() || undefined,
          preferredDate: preferredDate || undefined,
          message: combinedMessage,
          website_url: honeypot,
        },
        config.businessName,
        config.formspreeEndpoint
      );

      if (!result.ok || !result.enquiry) {
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        setErrorMessage(result.error || 'Could not submit service request. Please try again.');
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
        'Network error while saving your service request. Please try again or reach us via WhatsApp.'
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
      aria-labelledby="service-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full my-8 overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div>
            <h2 id="service-modal-title" className="text-base font-semibold tracking-tight">
              Aquaculture Service Request
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service request modal"
            className="text-slate-400 hover:text-white transition-colors p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submittedRef ? (
            <div className="py-6 space-y-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-slate-900">
                    {submittedRef.formspreeDelivered
                      ? 'Service Request Confirmed & Emailed'
                      : 'Service Request Confirmed'}
                  </h3>
                  <p className="text-sm text-slate-600">
                    Your request for <span className="font-semibold text-slate-900">{selectedServiceTitle}</span> has been logged for our technical aquaculture team
                    {submittedRef.formspreeDelivered ? ' and forwarded via Formspree to our email inbox' : ''}.
                  </p>
                  {!submittedRef.formspreeDelivered && (
                    <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3 py-2 mt-2">
                      Note: Saved with reference{' '}
                      <span className="font-mono font-semibold">{submittedRef.referenceNumber}</span>,
                      but Formspree email forwarding did not complete
                      {submittedRef.formspreeError ? ` (${submittedRef.formspreeError})` : ''}. Please
                      also send a copy via WhatsApp below.
                    </p>
                  )}
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Service Reference Number:</span>
                  <span className="font-mono font-bold text-teal-800 tabular-nums">
                    {submittedRef.referenceNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Location:</span>
                  <span className="text-slate-900">{location}</span>
                </div>
                {preferredDate && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Preferred Date:</span>
                    <span className="font-mono text-slate-900">{preferredDate}</span>
                  </div>
                )}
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
                      `Service Request (${submittedRef.referenceNumber})`
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Copy via WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Close Window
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
              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-xs text-red-800">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <input
                type="text"
                name="website_url"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
              />

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Requested Service *
                </label>
                <select
                  name="itemOfInterest"
                  value={selectedServiceTitle}
                  onChange={(e) => setSelectedServiceTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-medium bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {allServices
                    .filter((s) => s.active)
                    .map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.codeNumber}. {s.title}
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Customer Name *
                  </label>
                  <input
                    name="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name or organization"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  {fieldErrors.fullName && (
                    <p className="text-xs text-red-600 mt-1">{fieldErrors.fullName}</p>
                  )}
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
                    Project / Farm Location *
                  </label>
                  <input
                    name="location"
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City, LGA, State"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  {fieldErrors.location && (
                    <p className="text-xs text-red-600 mt-1">{fieldErrors.location}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Estimated Budget (Optional)
                  </label>
                  <input
                    name="estimatedBudget"
                    type="text"
                    value={estimatedBudget}
                    onChange={(e) => setEstimatedBudget(e.target.value)}
                    placeholder={`e.g. ${config.currencySymbol}1,500,000`}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Preferred Consultation / Start Date (Optional)
                  </label>
                  <input
                    name="preferredDate"
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Project Description *
                </label>
                <textarea
                  name="message"
                  rows={3}
                  required
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder="Describe your land/pond dimensions, target fish capacity, water source, or current farm challenge..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
                {fieldErrors.projectDescription && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.projectDescription}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Additional Requirements (Optional)
                </label>
                <input
                  name="additionalRequirements"
                  type="text"
                  value={additionalRequirements}
                  onChange={(e) => setAdditionalRequirements(e.target.value)}
                  placeholder="Any specific timelines, training headcount, or equipment requests"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onOpenWhatsApp(
                      buildWhatsAppMessage(),
                      `Service Request: ${selectedServiceTitle}`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Request via WhatsApp</span>
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submitting ? 'Submitting Request...' : 'Submit Service Request'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
