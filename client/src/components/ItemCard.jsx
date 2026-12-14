import React from 'react';
import { Link } from 'react-router-dom';
import { getMediaUrl } from '../services/api';
import {
  MapPin,
  Calendar,
  Layers,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

const ItemCard = ({ item }) => {
  const isLost = item.type === 'lost';

  const getStatusBadge = (status) => {
    switch (status) {
      case 'resolved':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
            Resolved
          </span>
        );
      case 'claimed':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200">
            Under Review
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
            Active / Open
          </span>
        );
    }
  };

  const formattedDate = new Date(item.dateOccurred).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Image source: resolve relative upload paths cleanly across dev & production
  const imageSrc =
    item.images && item.images.length > 0 ? getMediaUrl(item.images[0]) : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden group">
      {/* Image Thumbnail or Clean Category Pattern */}
      <div className="relative h-44 bg-slate-100 overflow-hidden flex items-center justify-center">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-400 p-4 text-center">
            <Layers className="w-10 h-10 mb-1 opacity-40 text-slate-600" />
            <span className="text-xs font-semibold text-slate-500">{item.category}</span>
          </div>
        )}

        {/* Type Badge: LOST or FOUND */}
        <div className="absolute top-3 left-3 flex gap-1.5">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide shadow-sm text-white ${
              isLost
                ? 'bg-rose-600 shadow-rose-200'
                : 'bg-emerald-600 shadow-emerald-200'
            }`}
          >
            {isLost ? 'LOST' : 'FOUND'}
          </span>
        </div>

        {/* Status Badge */}
        <div className="absolute top-3 right-3">{getStatusBadge(item.status)}</div>
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
            <span className="font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-md">
              {item.category}
            </span>
          </div>

          <h3 className="font-bold text-slate-900 text-base line-clamp-1 group-hover:text-red-600 transition-colors">
            {item.title}
          </h3>

          <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Location & Date Footer */}
        <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-1 truncate max-w-[170px]" title={item.location}>
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate font-medium">{item.location}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0 text-slate-400">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formattedDate}</span>
          </div>
        </div>

        {/* Action Link */}
        <Link
          to={`/items/${item._id}`}
          className="mt-3 w-full py-2 px-3 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 hover:text-slate-900 rounded-xl text-center flex items-center justify-center gap-1 border border-slate-200 transition-all"
        >
          View Details &amp; Claims
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export default ItemCard;
