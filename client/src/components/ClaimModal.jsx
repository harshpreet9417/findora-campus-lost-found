import React, { useState } from 'react';
import { claimAPI } from '../services/api';
import {
  ShieldCheck,
  X,
  Upload,
  AlertCircle,
  CheckCircle2,
  Lock,
} from 'lucide-react';

const ClaimModal = ({ item, isOpen, onClose, onSuccess }) => {
  const [proofDescription, setProofDescription] = useState('');
  const [proofImages, setProofImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    if (e.target.files) {
      setProofImages(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!proofDescription.trim()) {
      setError('Please provide private details proving your ownership.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('itemId', item._id);
      formData.append('proofDescription', proofDescription);

      for (let i = 0; i < proofImages.length; i++) {
        formData.append('proofImages', proofImages[i]);
      }

      await claimAPI.submitClaim(formData);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onSuccess();
        onClose();
      }, 1800);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to submit claim. You may already have a pending claim for this item.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900">
              Claim Item Ownership
            </h3>
            <p className="text-xs text-slate-500">
              For item: <span className="font-semibold text-slate-700">{item.title}</span>
            </p>
          </div>
        </div>

        {/* Confidentiality Alert (Section 1.8 of Synopsis) */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 my-4 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-600 leading-relaxed">
            <strong className="text-slate-900 font-semibold">Privacy Protected:</strong> Your
            claim details and uploaded proof are <em>strictly confidential</em>. They will never
            be visible on public campus listings and will only be reviewed by authorized staff.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
            <h4 className="font-bold text-slate-900 text-base">Claim Submitted Successfully!</h4>
            <p className="text-xs text-slate-500">
              Campus moderators will review your evidence. Track status under <strong>My Activity</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Private Proof &amp; Identifying Details *
              </label>
              <textarea
                rows={4}
                required
                value={proofDescription}
                onChange={(e) => setProofDescription(e.target.value)}
                placeholder="E.g., What stickers, scratches, lock-screen wallpaper, serial numbers, engravings, or contents inside identify this item as yours?"
                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Be as specific as possible so moderators can confidently verify your claim.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Upload Proof Photos (Optional)
              </label>
              <div className="border-2 border-dashed border-slate-200 hover:border-slate-300 rounded-2xl p-4 text-center cursor-pointer transition-colors relative bg-slate-50/50">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                <span className="text-xs font-medium text-slate-600 block">
                  {proofImages.length > 0
                    ? `${proofImages.length} image(s) selected`
                    : 'Click or drag photos of receipts, spare keys, or matching proofs'}
                </span>
                <span className="text-[10px] text-slate-400">JPG, PNG, WebP up to 5MB each</span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:bg-slate-300 rounded-xl shadow-md transition-all flex items-center gap-1.5"
              >
                {loading ? 'Submitting Claim...' : 'Submit Confidential Claim'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ClaimModal;
