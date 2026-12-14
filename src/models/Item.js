const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Item title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Item description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    type: {
      type: String,
      required: [true, 'Item type is required'],
      enum: {
        values: ['lost', 'found'],
        message: 'Type must be either "lost" or "found"',
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: [
          'Electronics',
          'Identity Cards & Documents',
          'Keys',
          'Wallets & Purses',
          'Books & Stationery',
          'Bottles',
          'Clothing & Accessories',
          'Other',
        ],
        message: '{VALUE} is not a supported category',
      },
      default: 'Other',
    },
    location: {
      type: String,
      required: [true, 'Campus location is required'],
      trim: true,
      maxlength: [150, 'Location cannot exceed 150 characters'],
    },
    dateOccurred: {
      type: Date,
      required: [true, 'Date when item was lost or found is required'],
      default: Date.now,
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'claimed', 'resolved'],
        message: '{VALUE} is not a valid item status',
      },
      default: 'open',
    },
    approvalStatus: {
      type: String,
      enum: {
        values: ['pending', 'approved', 'rejected'],
        message: '{VALUE} is not a valid approval status',
      },
      default: 'pending',
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resolvedClaim: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Claim',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual field: calculates elapsed days since the item was lost or found
itemSchema.virtual('daysSinceOccurred').get(function () {
  if (!this.dateOccurred) return 0;
  const diffMs = Date.now() - new Date(this.dateOccurred).getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
});

// Mongoose pre-save middleware: normalize whitespace in location and title
itemSchema.pre('save', function () {
  if (this.location) {
    this.location = this.location.replace(/\s+/g, ' ').trim();
  }
  if (this.title) {
    this.title = this.title.replace(/\s+/g, ' ').trim();
  }
});

// Mongoose pre-deleteOne middleware: cascade-delete claims linked to removed item
itemSchema.pre('deleteOne', { document: true, query: false }, async function () {
  const Claim = mongoose.model('Claim');
  await Claim.deleteMany({ item: this._id });
});

// Static method: aggregate item counts grouped by type and status
itemSchema.statics.getCampusStats = async function () {
  return this.aggregate([
    {
      $group: {
        _id: { type: '$type', status: '$status' },
        count: { $sum: 1 },
      },
    },
  ]);
};

// Indexes for fast searching & filtering
itemSchema.index({ title: 'text', description: 'text', location: 'text' });
itemSchema.index({ type: 1, category: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Item', itemSchema);
