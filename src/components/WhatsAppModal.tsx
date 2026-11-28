import React, { useState, useEffect } from 'react';
import { MessageCircle, X, Copy, Check, ExternalLink, AlertCircle } from 'lucide-react';
import type { BusinessConfig } from '../types.ts';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: BusinessConfig;
  initialMessage: string;
  contextTitle?: string;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  isOpen,
  onClose,
  config,
  initialMessage,
  contextTitle = 'Direct WhatsApp Enquiry',
}) => {
  const [messageText, setMessageText] = useState(initialMessage);
  const [customPhone, setCustomPhone] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMessageText(initialMessage);
  }, [initialMessage, isOpen]);

  if (!isOpen) return null;

  const rawConfiguredNumber = config.whatsappNumber || '';
  const isPlaceholderNumber =
    rawConfiguredNumber.includes('[') ||
    rawConfiguredNumber.trim() === '' ||
    !/\d{7,15}/.test(rawConfiguredNumber.replace(/\D/g, ''));

  const rawDigits = isPlaceholderNumber
    ? customPhone.replace(/\D/g, '')
    : rawConfiguredNumber.replace(/\D/g, '');

  const effectiveDigits =
    rawDigits.length === 11 && rawDigits.startsWith('0')
      ? `234${rawDigits.slice(1)}`
      : rawDigits;

  const encodedMessage = encodeURIComponent(messageText.trim());
  const whatsappHref = effectiveDigits
    ? `https://wa.me/${effectiveDigits}?text=${encodedMessage}`
    : `https://wa.me/?text=${encodedMessage}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="whatsapp-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-5 h-5 text-teal-400 shrink-0" />
            <h3 id="whatsapp-modal-title" className="text-base font-semibold tracking-tight">
              {contextTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close WhatsApp preview"
            className="text-slate-400 hover:text-white transition-colors p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="text-xs text-slate-600 flex flex-wrap items-center gap-1.5">
            <span>Recipient:</span>
            <span className="font-mono font-medium text-slate-900">{config.businessName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-teal-700">{config.whatsappNumber}</span>
          </div>

          {isPlaceholderNumber && (
            <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-lg text-xs text-amber-900 space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p>
                  The business WhatsApp number is currently set to the placeholder{' '}
                  <span className="font-mono font-semibold">{config.whatsappNumber}</span>. The
                  business owner can update this in the Admin Dashboard under Business Info.
                </p>
              </div>
              <div>
                <label
                  htmlFor="test-wa-number"
                  className="block text-xs font-medium text-amber-950 mb-1"
                >
                  Optional: Enter a WhatsApp number (with country code, e.g. 2348030000000) to test
                  direct launch:
                </label>
                <input
                  id="test-wa-number"
                  type="tel"
                  value={customPhone}
                  onChange={(e) => setCustomPhone(e.target.value)}
                  placeholder="e.g. 2348031234567"
                  className="w-full px-3 py-1.5 bg-white border border-amber-300 rounded-md text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="whatsapp-message-review"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Review or customize your message before opening WhatsApp:
            </label>
            <textarea
              id="whatsapp-message-review"
              rows={6}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Copied to Clipboard</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Message Text</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Continue to WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
