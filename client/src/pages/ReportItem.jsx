import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { itemAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Upload,
  PlusCircle,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Calendar,
  Layers,
  X,
} from 'lucide-react';

const CATEGORIES = [
  'Electronics',
  'Identity Cards & Documents',
  'Keys',
  'Wallets & Purses',
  'Books & Stationery',
  'Bottles',
  'Clothing & Accessories',
  'Other',
];

const COMMON_LOCATIONS = [
  'Turing Hall (Computer Labs)',
  'Einstein Block (Lecture Halls)',
  'Faraday Block (Engineering Labs)',
  'Picasso Block (Design & Canteen)',
  'Central Library (Ground / 1st Floor)',
  'Student Cafeteria & Food Court',
  'Campus Sports Complex / Grounds',
  'Hostels / Residential Blocks',
];

const ReportItem = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [type, setType] = useState(searchParams.get('type') === 'found' ? 'found' : 'lost');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [location, setLocation] = useState('');
  const [dateOccurred, setDateOccurred] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);

  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // If not logged in, prompt to log in
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
          <PlusCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900">Sign In to Report an Item</h2>
        <p className="text-xs text-slate-500 mt-2 mb-6">
          You must be logged in with your Chitkara University account to post a lost or found report.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md transition-all"
        >
          Go to Login
        </button>
      </div>
    );
  }

  const handleImageChange = (e) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files).slice(0, 5);
      setImages(selectedFiles);

      const previewUrls = selectedFiles.map((file) => URL.createObjectURL(file));
      setPreviews(previewUrls);
    }
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
    setPreviews(previews.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !location.trim()) {
      setError('Please fill in all required fields (title, description, and location).');
      return;
    }

    setLoading(true);
    setUploadProgress(0);
    setError('');

    try {
      const formData = new FormData();
      formData.append('type', type);
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('category', category);
      formData.append('location', location.trim());
      formData.append('dateOccurred', dateOccurred);

      for (let i = 0; i < images.length; i++) {
        formData.append('images', images[i]);
      }

      const res = await itemAPI.createItem(formData, (progressEvent) => {
        if (progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        }
      });
      if (res.data.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate(`/items/${res.data.item._id}`);
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-sm space-y-8">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-red-600 bg-red-50 px-2.5 py-1 rounded-md">
            New Listing Form
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">
            Report a Lost or Found Belonging
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Fill in the public details accurately to assist students in recognizing their belongings.
          </p>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
            <span className="font-bold">
              Report submitted! It is pending Admin approval and will appear on public listings once approved.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Item Type Toggle */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-2">
              What are you reporting? *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType('lost')}
                className={`py-3.5 px-4 rounded-2xl border text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                  type === 'lost'
                    ? 'bg-rose-600 border-rose-600 text-white shadow-md shadow-rose-200'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                🔴 I Lost Something
              </button>
              <button
                type="button"
                onClick={() => setType('found')}
                className={`py-3.5 px-4 rounded-2xl border text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                  type === 'found'
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-200'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                🟢 I Found Something
              </button>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Item Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="E.g., Chitkara ID Card with Blue Lanyard, Casio fx-991EX, Navy Blue Water Bottle"
              className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-red-500 outline-none font-medium"
            />
          </div>

          {/* Category & Date Occurred */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-red-500 outline-none font-medium"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Date {type === 'lost' ? 'Lost' : 'Found'} *
              </label>
              <input
                type="date"
                required
                value={dateOccurred}
                onChange={(e) => setDateOccurred(e.target.value)}
                className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-red-500 outline-none font-medium"
              />
            </div>
          </div>

          {/* Campus Location */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Campus Location *
            </label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="E.g., Turing Hall Lab 3, Einstein Block 204, Central Library reading area"
              className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-red-500 outline-none font-medium"
            />
            {/* Quick Location Pills */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {COMMON_LOCATIONS.slice(0, 4).map((loc) => (
                <button
                  type="button"
                  key={loc}
                  onClick={() => setLocation(loc)}
                  className="text-[10px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition-colors"
                >
                  + {loc}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Public Description *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide general appearance, brand, color, and circumstances. (Do NOT mention sensitive secret serial numbers or private markings if you want to use them to verify ownership claims!)"
              className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-red-500 outline-none font-medium"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Upload Photos (Optional, Up to 5)
            </label>
            <div className="border-2 border-dashed border-slate-200 hover:border-slate-300 rounded-2xl p-6 text-center cursor-pointer transition-colors relative bg-slate-50/50">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <span className="text-xs font-bold text-slate-700 block">
                Click or drag images to upload
              </span>
              <span className="text-[10px] text-slate-400">JPG, PNG, WebP up to 5MB each</span>
            </div>

            {/* Image Previews */}
            {previews.length > 0 && (
              <div className="flex gap-3 mt-3 overflow-x-auto pb-1">
                {previews.map((preview, index) => (
                  <div key={index} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 shrink-0">
                    <img src={preview} alt="Upload preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 p-0.5 bg-black/70 text-white rounded-full hover:bg-black"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upload Progress Bar */}
          {loading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-bold text-slate-600">
                <span>Uploading report &amp; media...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-600 transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white bg-red-600 hover:bg-red-700 disabled:bg-slate-300 rounded-xl shadow-md transition-all"
            >
              {loading ? 'Publishing Report...' : 'Publish Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportItem;
