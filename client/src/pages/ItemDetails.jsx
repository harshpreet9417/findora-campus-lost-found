import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { itemAPI, getMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ClaimModal from '../components/ClaimModal';
import ItemCard from '../components/ItemCard';
import {
  MapPin,
  Calendar,
  Layers,
  ShieldCheck,
  User,
  ArrowLeft,
  Sparkles,
  Lock,
  Clock,
  CheckCircle,
} from 'lucide-react';

const ItemDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [item, setItem] = useState(null);
  const [smartMatches, setSmartMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  const fetchItemData = async () => {
    setLoading(true);
    try {
      const [itemRes, matchesRes] = await Promise.all([
        itemAPI.getItemById(id),
        itemAPI.getSmartMatches(id).catch(() => ({ data: { matches: [] } })),
      ]);

      if (itemRes.data.success) {
        setItem(itemRes.data.item);
      }
      if (matchesRes.data.success) {
        setSmartMatches(matchesRes.data.matches);
      }
    } catch (err) {
      console.error('Failed to load item:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItemData();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-xs text-slate-500 font-medium">Loading item report...</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-800">Item Report Not Found</h2>
        <p className="text-xs text-slate-500 mt-2 mb-6">
          This item report may have been deleted or does not exist.
        </p>
        <Link
          to="/browse"
          className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold"
        >
          Back to Listings
        </Link>
      </div>
    );
  }

  const isOwner = user && item.reportedBy && user.id === item.reportedBy._id;
  const isLost = item.type === 'lost';

  const formattedDate = new Date(item.dateOccurred).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Back link */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Listings
      </button>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
        {/* Left: Images */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-2xl bg-slate-100 overflow-hidden border border-slate-200/60 flex items-center justify-center">
            {item.images && item.images.length > 0 ? (
              <img
                src={getMediaUrl(item.images[selectedImage])}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                <Layers className="w-16 h-16 mb-2 opacity-30 text-slate-600" />
                <span className="text-sm font-semibold text-slate-500">{item.category}</span>
                <span className="text-[11px] text-slate-400">No public photos attached</span>
              </div>
            )}

            {/* Badges on image */}
            <div className="absolute top-4 left-4 flex gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider text-white shadow-md ${
                  isLost ? 'bg-rose-600' : 'bg-emerald-600'
                }`}
              >
                {isLost ? 'LOST ITEM' : 'FOUND ITEM'}
              </span>
            </div>

            <div className="absolute top-4 right-4">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border capitalize shadow-sm ${
                  item.status === 'resolved'
                    ? 'bg-slate-100 text-slate-700 border-slate-200'
                    : item.status === 'claimed'
                    ? 'bg-amber-100 text-amber-800 border-amber-200'
                    : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                }`}
              >
                {item.status}
              </span>
            </div>
          </div>

          {/* Image thumbnails if multiple */}
          {item.images && item.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {item.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 ${
                    selectedImage === idx ? 'border-red-600 shadow-sm' : 'border-slate-200'
                  }`}
                >
                  <img
                    src={getMediaUrl(img)}
                    alt="Thumbnail"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Item Information & Claim Button */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <span className="px-2.5 py-1 text-xs font-bold text-red-700 bg-red-50 rounded-lg">
                {item.category}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 tracking-tight">
                {item.title}
              </h1>
            </div>

            {/* Location & Date */}
            <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                <span className="font-semibold text-slate-800">Location:</span>
                <span>{item.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-semibold text-slate-800">Date Reported:</span>
                <span>{formattedDate}</span>
              </div>
              {item.reportedBy && (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-semibold text-slate-800">Reported By:</span>
                  <span>{item.reportedBy.name}</span>
                  {item.reportedBy.studentId && (
                    <span className="text-[10px] text-slate-400 font-mono">
                      ({item.reportedBy.studentId})
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Description &amp; Public Details
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {item.description}
              </p>
            </div>
          </div>

          {/* Claim Action Box */}
          <div className="pt-4 border-t border-slate-100">
            {item.approvalStatus === 'pending' ? (
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-center">
                <p className="text-xs font-bold text-amber-800">Pending Admin Approval</p>
                <p className="text-[11px] text-amber-700 mt-0.5">
                  This report is currently hidden from public listings until an administrator approves it.
                </p>
              </div>
            ) : item.approvalStatus === 'rejected' ? (
              <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl text-center">
                <p className="text-xs font-bold text-rose-800">Report Rejected by Admin</p>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  This listing was not approved for public display.
                </p>
              </div>
            ) : item.status === 'resolved' ? (
              <div className="bg-slate-100 p-4 rounded-2xl text-center">
                <CheckCircle className="w-6 h-6 text-slate-500 mx-auto mb-1" />
                <p className="text-xs font-bold text-slate-700">This item has been resolved</p>
                <p className="text-[11px] text-slate-500">
                  Item was successfully returned to its verified owner.
                </p>
              </div>
            ) : isOwner ? (
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-center">
                <p className="text-xs font-bold text-amber-800">You reported this item</p>
                <p className="text-[11px] text-amber-700 mt-0.5">
                  Check your <strong>My Activity</strong> page to view claims submitted for this item.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  onClick={() => {
                    if (!isAuthenticated) {
                      navigate('/login');
                    } else {
                      setClaimModalOpen(true);
                    }
                  }}
                  className="w-full py-3.5 px-6 rounded-2xl text-xs font-extrabold uppercase tracking-wider text-white bg-red-600 hover:bg-red-700 shadow-lg shadow-red-200 transition-all flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  {isAuthenticated ? 'Claim This Item (Private Proof)' : 'Log In to Submit Claim'}
                </button>
                <p className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Your proof details are 100% confidential and verified by moderators.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section 6.4 Smart Match Suggestions */}
      {smartMatches && smartMatches.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-red-100 text-red-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Smart Match Suggestions (Section 6.4)
              </h2>
              <p className="text-xs text-slate-500">
                Potential matches found in the opposite ({item.type === 'lost' ? 'Found' : 'Lost'}) category:
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {smartMatches.map((match) => (
              <ItemCard key={match._id} item={match} />
            ))}
          </div>
        </div>
      )}

      {/* Claim Modal */}
      <ClaimModal
        item={item}
        isOpen={claimModalOpen}
        onClose={() => setClaimModalOpen(false)}
        onSuccess={fetchItemData}
      />
    </div>
  );
};

export default ItemDetails;
