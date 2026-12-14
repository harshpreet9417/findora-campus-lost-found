import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { itemAPI } from '../services/api';
import ItemCard from '../components/ItemCard';
import {
  Search,
  PlusCircle,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  MapPin,
  FileSearch,
} from 'lucide-react';

const Home = () => {
  const [keyword, setKeyword] = useState('');
  const [recentItems, setRecentItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecentItems = async () => {
      try {
        const res = await itemAPI.getItems({ limit: 6, sortBy: 'createdAt', order: 'desc' });
        if (res.data.success) {
          setRecentItems(res.data.items);
        }
      } catch (err) {
        console.error('Error fetching recent items:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentItems();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/browse?keyword=${encodeURIComponent(keyword.trim())}`);
    } else {
      navigate('/browse');
    }
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-red-50 via-white to-slate-50 pt-16 pb-24 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold tracking-wide uppercase mb-6 shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            Official Chitkara University Lost &amp; Found Portal
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight max-w-3xl mx-auto leading-tight">
            Lost Something on Campus? <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-500">
              Findora Brings It Back.
            </span>
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            A centralized system for students and faculty across Turing Hall, Einstein Block,
            Central Library, and student hostels to report, search, and verify lost belongings safely.
          </p>

          {/* Quick Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-8 max-w-2xl mx-auto flex items-center bg-white p-2 rounded-2xl shadow-xl border border-slate-200/80 focus-within:ring-2 focus-within:ring-red-500 transition-all"
          >
            <div className="pl-3 pr-2 text-slate-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search lost ID cards, calculators, keys, bottles, earphones..."
              className="w-full text-sm outline-none text-slate-800 placeholder-slate-400 font-medium"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all shrink-0"
            >
              Search
            </button>
          </form>

          {/* Action CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/report?type=lost"
              className="px-6 py-3 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4 text-rose-400" />
              I Lost An Item
            </Link>
            <Link
              to="/report?type=found"
              className="px-6 py-3 text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-200 rounded-xl transition-all flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              I Found Someone's Belonging
            </Link>
          </div>
        </div>
      </section>

      {/* Workflow: How Findora Works (Section 1.7 in Synopsis) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            How The Campus Workflow Operates
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Structured 4-step verified workflow designed to prevent false claims and protect student privacy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-extrabold text-sm mb-4">
              01
            </div>
            <h3 className="font-bold text-slate-900 text-sm mb-1.5">Submit Report</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Post details of your lost or found item with category, campus location, date, and pictures.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-extrabold text-sm mb-4">
              02
            </div>
            <h3 className="font-bold text-slate-900 text-sm mb-1.5">Search &amp; Smart Match</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Findora compares category and location proximity to suggest matching lost and found listings.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-extrabold text-sm mb-4">
              03
            </div>
            <h3 className="font-bold text-slate-900 text-sm mb-1.5">Private Claim Proof</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              True owners provide confidential identifying details that stay private from the public.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-extrabold text-sm mb-4">
              04
            </div>
            <h3 className="font-bold text-slate-900 text-sm mb-1.5">Moderator Handover</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Campus staff verifies claim proof, authorizes safe return, and updates item status to resolved.
            </p>
          </div>
        </div>
      </section>

      {/* Recently Reported Items */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Recent Campus Listings
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live updates from academic blocks, labs, and library zones
            </p>
          </div>
          <Link
            to="/browse"
            className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 group"
          >
            View All Listings
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 bg-slate-100 rounded-2xl animate-pulse"
              ></div>
            ))}
          </div>
        ) : recentItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentItems.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <FileSearch className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-800 text-sm">No recent items reported yet</h3>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Be the first to submit a lost or found report on campus.
            </p>
            <Link
              to="/report"
              className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold"
            >
              Report an Item
            </Link>
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
