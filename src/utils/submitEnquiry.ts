import type {
  ContactMethod,
  CustomerType,
  DeliveryPreference,
  EnquiryType,
} from '../types.ts';

export const DEFAULT_FORMSPREE_ENDPOINT = 'https://formspree.io/f/xqpqdlzr';

export interface EnquirySubmissionPayload {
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
  website_url?: string;
}

export interface EnquirySubmissionResult {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  enquiry?: {
    id: string;
    referenceNumber: string;
    enquiryType: string;
    itemOfInterest: string;
    quantity: string;
    preferredSize: string;
    deliveryPreference: string;
    status: string;
    createdAt: string;
  };
  formspreeDelivered: boolean;
  formspreeError?: string;
}

function buildFormspreeFields(
  payload: EnquirySubmissionPayload,
  businessName: string,
  referenceNumber: string,
  createdAt: string
): Record<string, string> {
  const fields: Record<string, string> = {
    _subject: `[${businessName}] ${payload.enquiryType} (${referenceNumber}) — ${payload.itemOfInterest}`,
    _replyto: payload.email,
    referenceNumber,
    businessName,
    enquiryType: payload.enquiryType,
    fullName: payload.fullName,
    phone: payload.phone,
    email: payload.email,
    customerType: payload.customerType,
    itemOfInterest: payload.itemOfInterest,
    quantity: payload.quantity,
    preferredSize: payload.preferredSize,
    deliveryPreference: payload.deliveryPreference,
    location: payload.location,
    preferredContactMethod: payload.preferredContactMethod,
    message: payload.message,
    submittedAt: createdAt,
  };

  if (payload.estimatedBudget) {
    fields.estimatedBudget = payload.estimatedBudget;
  }
  if (payload.preferredDate) {
    fields.preferredDate = payload.preferredDate;
  }

  return fields;
}

export async function submitEnquiryWithFormspree(
  payload: EnquirySubmissionPayload,
  businessName: string,
  formspreeEndpoint?: string
): Promise<EnquirySubmissionResult> {
  // 1. Validate & persist to our backend database first
  const response = await fetch('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.ok) {
    return {
      ok: false,
      error: data?.error || 'Could not submit your enquiry. Please check your details.',
      fieldErrors: data?.fieldErrors,
      formspreeDelivered: false,
    };
  }

  // 2. Forward the validated form submission to the configured Formspree endpoint
  const targetEndpoint = (formspreeEndpoint || DEFAULT_FORMSPREE_ENDPOINT).trim();
  let formspreeDelivered = false;
  let formspreeError: string | undefined;

  if (targetEndpoint && targetEndpoint.startsWith('https://')) {
    const fields = buildFormspreeFields(
      payload,
      businessName,
      data.enquiry.referenceNumber,
      data.enquiry.createdAt
    );

    // Primary attempt: browser FormData POST (Formspree's standard AJAX format across all plans)
    try {
      const formData = new FormData();
      for (const [key, value] of Object.entries(fields)) {
        formData.append(key, value);
      }

      const fsResponse = await fetch(targetEndpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });

      if (fsResponse.ok) {
        formspreeDelivered = true;
      } else {
        const fsJson = await fsResponse.json().catch(() => ({}));
        formspreeError =
          fsJson?.errors?.[0]?.message ||
          fsJson?.error ||
          `Formspree returned HTTP ${fsResponse.status}`;
      }
    } catch (err) {
      formspreeError =
        err instanceof Error ? err.message : 'Browser request to Formspree blocked or unreachable.';
    }

    // Fallback attempt: if browser request was blocked (e.g. strict adblocker/CSP), relay via server
    if (!formspreeDelivered) {
      try {
        const relayResponse = await fetch('/api/formspree-relay', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            enquiryId: data.enquiry.id,
            fields,
          }),
        });
        const relayData = await relayResponse.json().catch(() => null);
        if (relayResponse.ok && relayData?.ok) {
          formspreeDelivered = true;
          formspreeError = undefined;
        } else if (relayData?.error) {
          formspreeError = relayData.error;
        }
      } catch {
        // Keep the primary error message if relay also fails
      }
    } else {
      // Log confirmed Formspree email delivery on the enquiry record
      fetch('/api/enquiries/confirm-formspree', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryId: data.enquiry.id,
          delivered: true,
        }),
      }).catch(() => {
        // Non-blocking audit log update
      });
    }
  }

  return {
    ok: true,
    enquiry: data.enquiry,
    formspreeDelivered,
    formspreeError,
  };
}
