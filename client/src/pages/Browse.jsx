import React, { useState, useEffect, useReducer } from 'react';
import { useSearchParams } from 'react-router-dom';
import { itemAPI } from '../services/api';
import useDebounce from '../hooks/useDebounce';
import ItemCard from '../components/ItemCard';
import {
  Search,
  Filter,
  X,
  MapPin,
  Layers,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  FileQuestion,
} from 'lucide-react';

const CATEGORIES = [
  'All',
  'Electronics',
  'Identity Cards & Documents',
  'Keys',
  'Wallets & Purses',
  'Books & Stationery',
  'Bottles',
  'Clothing & Accessories',
  'Other',
];

const CAMPUS_SPOTS = [
  'All Locations',
  'Turing Hall',
  'Einstein Block',
  'Faraday Block',
  'Picasso Block',
  'Central Library',
  'Student Cafeteria',
  'Sports Complex',
  'Hostels',
];

const filterReducer = (state, action) => {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value, page: 1 };
    case 'SET_PAGE':
      return { ...state, page: action.page };
    case 'RESET':
      return {
        keyword: '',
        type: '',
        category: 'All',
        location: '',
        status: '',
        page: 1,
      };
    default:
      return state;
  }
};

const Browse = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, dispatch] = useReducer(filterReducer, {
    keyword: searchParams.get('keyword') || '',
    type: searchParams.get('type') || '',
    category: searchParams.get('category') || 'All',
    location: searchParams.get('location') || '',
    status: searchParams.get('status') || '',
    page: 1,
  });

  const { keyword, type, category, location, status, page } = filters;
  const debouncedKeyword = useDebounce(keyword, 300);

  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync state with URL params & debounced search
  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      try {
        const params = {
          page,
          limit: 9,
          keyword: debouncedKeyword.trim() || undefined,
          type: type || undefined,
          category: category !== 'All' ? category : undefined,
          location: location && location !== 'All Locations' ? location : undefined,
          status: status || undefined,
        };

        const res = await itemAPI.getItems(params);
        if (res.data.success) {
          setItems(res.data.items);
          setTotalPages(res.data.totalPages);
          setTotalCount(res.data.total);
        }
      } catch (err) {
        console.error('Failed to load items:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, [debouncedKeyword, type, category, location, status, page]);

  const handleReset = () => {
    dispatch({ type: 'RESET' });
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Browse Lost &amp; Found Listings
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Explore and filter items reported across all campus blocks at Chitkara University.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        {/* Top search & Type toggle */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) =>
                dispatch({ type: 'SET_FIELD', field: 'keyword', value: e.target.value })
              }
              placeholder="Search keyword in title, description, or spot..."
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
            />
          </div>

          {/* Type Toggle: All, Lost, Found */}
          <div className="flex bg-slate-100 p-1.5 rounded-2xl shrink-0">
            <button
              onClick={() => dispatch({ type: 'SET_FIELD', field: 'type', value: '' })}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                type === '' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All Types
            </button>
            <button
              onClick={() => dispatch({ type: 'SET_FIELD', field: 'type', value: 'lost' })}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                type === 'lost' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-500 hover:text-rose-600'
              }`}
            >
              Lost Only
            </button>
            <button
              onClick={() => dispatch({ type: 'SET_FIELD', field: 'type', value: 'found' })}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                type === 'found' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:text-emerald-600'
              }`}
            >
              Found Only
            </button>
          </div>
        </div>

        {/* Dropdowns Row: Category, Location, Status */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {/* Category Select */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) =>
                dispatch({ type: 'SET_FIELD', field: 'category', value: e.target.value })
              }
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Campus Location Select */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Campus Location
            </label>
            <select
              value={location}
              onChange={(e) =>
                dispatch({ type: 'SET_FIELD', field: 'location', value: e.target.value })
              }
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
            >
              {CAMPUS_SPOTS.map((spot) => (
                <option key={spot} value={spot === 'All Locations' ? '' : spot}>
                  {spot}
                </option>
              ))}
            </select>
          </div>

          {/* Status Select */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Item Status
            </label>
            <select
              value={status}
              onChange={(e) =>
                dispatch({ type: 'SET_FIELD', field: 'status', value: e.target.value })
              }
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
            >
              <option value="">All Statuses</option>
              <option value="open">Open / Unclaimed</option>
              <option value="claimed">Claimed (Under Review)</option>
              <option value="resolved">Resolved / Returned</option>
            </select>
          </div>
        </div>

        {/* Active filters & Reset */}
        {(keyword || type || category !== 'All' || location || status) && (
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
            <span className="text-slate-500">
              Showing <strong>{totalCount}</strong> matching items
            </span>
            <button
              onClick={handleReset}
              className="text-red-600 hover:text-red-700 font-bold flex items-center gap-1 hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 bg-slate-100 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <ItemCard key={item._id} item={item} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center">
          <FileQuestion className="w-14 h-14 text-slate-300 mx-auto mb-3" />
          <h3 className="font-extrabold text-slate-900 text-base">No items found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search terms, campus location, or category filters.
          </p>
          <button
            onClick={handleReset}
            className="mt-4 px-4 py-2 text-xs font-bold bg-slate-900 text-white rounded-xl shadow-sm"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-6">
          <button
            onClick={() => dispatch({ type: 'SET_PAGE', page: Math.max(1, page - 1) })}
            disabled={page === 1}
            className="p-2 border border-slate-200 rounded-xl bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-bold text-slate-700 px-4">
            Page {page} of {totalPages}
          </span>

          <button
            onClick={() =>
              dispatch({ type: 'SET_PAGE', page: Math.min(totalPages, page + 1) })
            }
            disabled={page === totalPages}
            className="p-2 border border-slate-200 rounded-xl bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default Browse;
