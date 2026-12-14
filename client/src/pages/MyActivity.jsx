import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { itemAPI, claimAPI } from '../services/api';
import {
  FolderHeart,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Lock,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

const MyActivity = () => {
  const [activeTab, setActiveTab] = useState('reports'); // 'reports' or 'claims'
  const [reports, setReports] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      try {
        const [reportsRes, claimsRes] = await Promise.all([
          itemAPI.getMyReports().catch(() => ({ data: { items: [] } })),
          claimAPI.getMyClaims().catch(() => ({ data: { claims: [] } })),
        ]);

        if (reportsRes.data.success) {
          setReports(reportsRes.data.items);
        }
        if (claimsRes.data.success) {
          setClaims(claimsRes.data.claims);
        }
      } catch (err) {
        console.error('Failed to fetch user activity:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const getClaimStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle className="w-3.5 h-3.5" />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
            <XCircle className="w-3.5 h-3.5" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            Pending Review
          </span>
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          My Campus Activity
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Monitor your reported lost &amp; found items and track the status of your ownership claims.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-bold">
        <button
          onClick={() => setActiveTab('reports')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'reports'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          My Reported Items ({reports.length})
        </button>
        <button
          onClick={() => setActiveTab('claims')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'claims'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FolderHeart className="w-4 h-4" />
          My Ownership Claims ({claims.length})
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500">Loading your activity...</p>
        </div>
      ) : activeTab === 'reports' ? (
        /* Reports Tab */
        reports.length > 0 ? (
          <div className="space-y-4">
            {reports.map((item) => (
              <div
                key={item._id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider text-white ${
                        item.type === 'lost' ? 'bg-rose-600' : 'bg-emerald-600'
                      }`}
                    >
                      {item.type}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {item.category} • {item.location}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">{item.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-1">{item.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {item.approvalStatus === 'pending' && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                      Pending Admin Approval
                    </span>
                  )}
                  {item.approvalStatus === 'rejected' && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                      Rejected by Admin
                    </span>
                  )}
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                      item.status === 'resolved'
                        ? 'bg-slate-100 text-slate-700'
                        : item.status === 'claimed'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    Status: {item.status}
                  </span>
                  <Link
                    to={`/items/${item._id}`}
                    className="p-2 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
                    title="View item"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-800 text-sm">No items reported by you yet</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Have you lost or found something on campus?
            </p>
            <Link
              to="/report"
              className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold shadow-sm"
            >
              Report An Item
            </Link>
          </div>
        )
      ) : (
        /* Claims Tab */
        claims.length > 0 ? (
          <div className="space-y-4">
            {claims.map((claim) => (
              <div
                key={claim._id}
                className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Claim for item:
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-base">
                      {claim.item?.title || 'Referenced Item'}
                    </h3>
                  </div>
                  <div>{getClaimStatusBadge(claim.status)}</div>
                </div>

                {/* Confidential Proof Box */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs space-y-2">
                  <div className="flex items-center gap-1.5 text-slate-500 font-bold text-[11px]">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Your Submitted Private Proof Details:</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed italic">
                    "{claim.proofDescription}"
                  </p>
                </div>

                {/* Moderator Review Feedback Notes if available */}
                {claim.reviewNotes && (
                  <div className="bg-amber-50/70 border border-amber-200/80 p-3.5 rounded-2xl text-xs text-amber-900">
                    <p className="font-bold mb-0.5">Moderator Review Notes:</p>
                    <p className="text-amber-800 leading-relaxed">{claim.reviewNotes}</p>
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>
                    Claim submitted on {new Date(claim.createdAt).toLocaleDateString()}
                  </span>
                  {claim.item && (
                    <Link
                      to={`/items/${claim.item._id}`}
                      className="text-red-600 hover:text-red-700 font-bold flex items-center gap-1"
                    >
                      View Original Item Listing
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
            <FolderHeart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-800 text-sm">No ownership claims submitted yet</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Browse campus listings to find and claim your lost personal items.
            </p>
            <Link
              to="/browse"
              className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold shadow-sm"
            >
              Browse Listings
            </Link>
          </div>
        )
      )}
    </div>
  );
};

export default MyActivity;
