import React from 'react';
import { ResilientImage } from './ResilientImage.tsx';
import type { AquacultureService } from '../types.ts';

interface ServiceCardProps {
  service: AquacultureService;
  onRequestService: (service: AquacultureService) => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ service, onRequestService }) => {
  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div className="aspect-4/3 w-full bg-slate-100 overflow-hidden">
          <ResilientImage
            src={service.imageUrl}
            alt={service.title}
            fallbackLabel={service.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 space-y-3">
          <h3 className="text-base font-semibold text-slate-900 leading-snug">
            <span className="font-mono text-teal-700 mr-1.5">{service.codeNumber}.</span>
            {service.title}
          </h3>

          <p className="text-sm text-slate-600 leading-relaxed">{service.shortDescription}</p>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <p className="text-xs font-medium text-slate-700">Key Service Benefits:</p>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {service.benefits.map((benefit) => (
                <li key={benefit} className="leading-relaxed">
                  • {benefit}
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 text-xs text-slate-500">
            <span className="font-medium text-slate-700">Deliverables: </span>
            <span>{service.deliverables}</span>
          </div>
        </div>
      </div>

      <div className="px-6 pb-6 pt-2">
        <button
          type="button"
          onClick={() => onRequestService(service)}
          className="w-full px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          Request This Service
        </button>
      </div>
    </article>
  );
};
