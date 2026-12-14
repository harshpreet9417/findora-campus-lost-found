import React, { useState, useEffect } from 'react';
import { modAPI } from '../services/api';
import {
  ShieldAlert,
  Clock,
  CheckCircle,
  XCircle,
  FileCheck,
  AlertTriangle,
  Lock,
  MessageSquare,
  User,
  CheckCircle2,
} from 'lucide-react';

const ModeratorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [claims, setClaims] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [loading, setLoading] = useState(true);

  // Modal review state
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [reviewDecision, setReviewDecision] = useState('approved');
  const [reviewNotes, setReviewNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, claimsRes] = await Promise.all([
        modAPI.getStats(),
        modAPI.getAllClaims({ status: statusFilter }),
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }
      if (claimsRes.data.success) {
        setClaims(claimsRes.data.claims);
      }
    } catch (err) {
      console.error('Failed to load moderator dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [statusFilter]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!selectedClaim) return;

    setSubmitting(true);
    try {
      await modAPI.reviewClaim(selectedClaim._id, {
        status: reviewDecision,
        reviewNotes: reviewNotes.trim() || undefined,
      });

      setSelectedClaim(null);
      setReviewNotes('');
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating claim');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolveItem = async (itemId) => {
    if (window.confirm('Mark this item as resolved? Confirm that physical campus handover is complete.')) {
      try {
        await modAPI.resolveItem(itemId);
        fetchDashboardData();
      } catch (err) {
        alert(err.response?.data?.message || 'Error resolving item');
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            Campus Lost &amp; Found Desk
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Moderator Claim Review Console
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Evaluate student private evidence, approve/reject claims, and finalize physical handovers.
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <span className="text-[10px] font-bold uppercase text-amber-600 block mb-1">
              Pending Claims
            </span>
            <span className="text-2xl font-black text-slate-900">
              {stats.pendingClaims}
            </span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <span className="text-[10px] font-bold uppercase text-emerald-600 block mb-1">
              Approved Claims
            </span>
            <span className="text-2xl font-black text-slate-900">
              {stats.approvedClaims}
            </span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <span className="text-[10px] font-bold uppercase text-rose-600 block mb-1">
              Open Lost
            </span>
            <span className="text-2xl font-black text-slate-900">
              {stats.openLostItems}
            </span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <span className="text-[10px] font-bold uppercase text-blue-600 block mb-1">
              Open Found
            </span>
            <span className="text-2xl font-black text-slate-900">
              {stats.openFoundItems}
            </span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm col-span-2 sm:col-span-1">
            <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
              Resolved Items
            </span>
            <span className="text-2xl font-black text-slate-900">
              {stats.resolvedItems}
            </span>
          </div>
        </div>
      )}

      {/* Claims Queue Section */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <h2 className="font-extrabold text-slate-900 text-lg">Claims Review Queue</h2>

          {/* Status Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                statusFilter === 'pending'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Pending ({stats?.pendingClaims || 0})
            </button>
            <button
              onClick={() => setStatusFilter('approved')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                statusFilter === 'approved'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Approved ({stats?.approvedClaims || 0})
            </button>
            <button
              onClick={() => setStatusFilter('')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                statusFilter === ''
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              All Records
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading claims queue...</div>
        ) : claims.length > 0 ? (
          <div className="space-y-4">
            {claims.map((claim) => (
              <div
                key={claim._id}
                className="p-5 rounded-2xl border border-slate-200 hover:border-slate-300 bg-slate-50/50 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Item Under Claim:
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-base">
                      {claim.item?.title || 'Unknown Item'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Category: {claim.item?.category} • Location: {claim.item?.location}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                        claim.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : claim.status === 'rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {claim.status}
                    </span>

                    {claim.status === 'pending' && (
                      <button
                        onClick={() => {
                          setSelectedClaim(claim);
                          setReviewDecision('approved');
                          setReviewNotes('');
                        }}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                      >
                        Review Claim
                      </button>
                    )}

                    {claim.status === 'approved' && claim.item?.status !== 'resolved' && (
                      <button
                        onClick={() => handleResolveItem(claim.item._id)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                      >
                        Confirm Handover
                      </button>
                    )}
                  </div>
                </div>

                {/* Confidential Evidence Card */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500 font-semibold text-[11px]">
                    <span className="flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                      Confidential Proof Evidence:
                    </span>
                    <span className="text-slate-400">
                      Claimant: {claim.claimant?.name} ({claim.claimant?.studentId || claim.claimant?.email})
                    </span>
                  </div>
                  <p className="text-slate-800 leading-relaxed italic">
                    "{claim.proofDescription}"
                  </p>
                </div>

                {claim.reviewNotes && (
                  <div className="text-xs text-slate-500">
                    <strong>Moderation Notes:</strong> {claim.reviewNotes}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-slate-400">
            No claims matching the selected filter.
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base">
              Record Moderation Decision
            </h3>
            <p className="text-xs text-slate-500">
              Item: <strong>{selectedClaim.item?.title}</strong>
              <br />
              Claimant: <strong>{selectedClaim.claimant?.name}</strong>
            </p>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Decision *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setReviewDecision('approved')}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      reviewDecision === 'approved'
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    ✓ Approve Claim
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewDecision('rejected')}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      reviewDecision === 'rejected'
                        ? 'bg-rose-600 border-rose-600 text-white shadow-sm'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    ✕ Reject Claim
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Reviewer Notes / Handover Instructions
                </label>
                <textarea
                  rows={3}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="E.g., Proof verified against student database. Claimant notified to collect from Central Lost & Found Desk Room 102."
                  className="w-full text-xs p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedClaim(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-sm"
                >
                  {submitting ? 'Recording...' : 'Submit Decision'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModeratorDashboard;
