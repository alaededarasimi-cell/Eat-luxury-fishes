import React from 'react';
import { ResilientImage } from './ResilientImage.tsx';
import type { Product } from '../types.ts';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product, focusEnquiry?: boolean) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onViewDetails }) => {
  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div
          onClick={() => onViewDetails(product, false)}
          className="aspect-4/3 w-full bg-slate-100 overflow-hidden cursor-pointer"
        >
          <ResilientImage
            src={product.imageUrl}
            alt={`${product.name} — ${product.category}`}
            fallbackLabel={product.name}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-102"
          />
        </div>

        <div className="p-6 space-y-3">
          {/* Clean unboxed metadata with typographic separators (Zero-Pill discipline) */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <span className="font-medium text-teal-800">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.availability}</span>
            {product.isSampleData && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-700">Sample Listing</span>
              </>
            )}
          </div>

          <h3
            onClick={() => onViewDetails(product, false)}
            className="text-base font-semibold text-slate-900 leading-snug cursor-pointer hover:text-teal-800 transition-colors"
          >
            {product.name}
          </h3>

          <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
            {product.shortDescription}
          </p>

          <div className="pt-2 border-t border-slate-100 space-y-1 text-xs text-slate-600">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-slate-500">Size / Weight Range:</span>
              <span className="font-mono text-slate-800 tabular-nums text-right">
                {product.sizeRange}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-slate-500">Pricing:</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums text-right">
                {product.priceDisplay}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 pb-6 pt-2 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onViewDetails(product, false)}
          className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          View Details
        </button>
        <button
          type="button"
          onClick={() => onViewDetails(product, true)}
          className="px-3 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Enquire Now
        </button>
      </div>
    </article>
  );
};
