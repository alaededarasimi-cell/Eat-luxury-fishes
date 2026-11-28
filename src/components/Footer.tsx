import React from 'react';
import type { ActivePage, BusinessConfig } from '../types.ts';

interface FooterProps {
  config: BusinessConfig;
  onNavigate: (page: ActivePage) => void;
  onOpenWhatsApp: (message: string, title?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ config, onNavigate, onOpenWhatsApp }) => {
  const handleNav = (page: ActivePage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-slate-800/80">
          {/* Column 1: Business Identity */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-lg font-bold tracking-tight text-white">
              {config.businessName}
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Commercial fish farming, hygienically processed catfish and tilapia supply, graded
              hatchery seed stock, and practical aquaculture consultancy in{' '}
              <span className="text-slate-200">{config.businessLocation}</span>.
            </p>
            <div className="pt-1 text-xs text-slate-400 space-y-1">
              <p>
                <span>Currency: </span>
                <span className="font-mono text-slate-200">
                  {config.currencySymbol} ({config.currencyCode})
                </span>
              </p>
              <p>{config.openingHours}</p>
            </div>
          </div>

          {/* Column 2: Quick Navigation */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-tight">
              Website Navigation
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About Our Farm
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('products')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Fish & Aquaculture Products
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('services')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Aquaculture Services & Training
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('gallery')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Farm & Operations Gallery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('faqs')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Frequently Asked Questions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact & Location
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Direct Contact Details */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-tight">
              Farm & Sales Desk
            </h3>
            <dl className="space-y-2.5 text-sm text-slate-400">
              <div>
                <dt className="text-xs text-slate-500">Location & Address</dt>
                <dd className="text-slate-200 mt-0.5">
                  {config.businessAddress} · {config.businessLocation}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Telephone</dt>
                <dd className="font-mono text-slate-200 mt-0.5">{config.phoneNumber}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">WhatsApp Desk</dt>
                <dd className="mt-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenWhatsApp(
                        `Hello ${config.businessName}, I visited your website and would like to make an enquiry about your fish products and services.`,
                        'Chat with Sales Desk'
                      )
                    }
                    className="font-mono text-teal-400 hover:text-teal-300 underline underline-offset-4 cursor-pointer"
                  >
                    {config.whatsappNumber}
                  </button>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Email Address</dt>
                <dd className="font-mono text-slate-200 mt-0.5 break-all">{config.emailAddress}</dd>
              </div>
            </dl>
          </div>

          {/* Column 4: Actions & Management */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-tight">
              Enquiries & Admin
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Request a bulk harvest quotation, book hatchery seed stock, or manage website settings.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => handleNav('enquire')}
                className="w-full px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Request a Quote
              </button>
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className="w-full px-4 py-2 text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Admin Dashboard
              </button>
            </div>

            {(config.socialLinks.facebook ||
              config.socialLinks.instagram ||
              config.socialLinks.linkedin ||
              config.socialLinks.twitter) && (
              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                {config.socialLinks.facebook && (
                  <a
                    href={config.socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white underline"
                  >
                    Facebook
                  </a>
                )}
                {config.socialLinks.instagram && (
                  <a
                    href={config.socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white underline"
                  >
                    Instagram
                  </a>
                )}
                {config.socialLinks.linkedin && (
                  <a
                    href={config.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white underline"
                  >
                    LinkedIn
                  </a>
                )}
                {config.socialLinks.twitter && (
                  <a
                    href={config.socialLinks.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white underline"
                  >
                    X / Twitter
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {config.businessName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => handleNav('gallery')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Gallery
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleNav('faqs')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              FAQs
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Owner Sign-In
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
