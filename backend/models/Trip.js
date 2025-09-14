import mongoose from 'mongoose';
import slugify from 'slugify';

const tripSchema = new mongoose.Schema({
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 100
    },
    slug: {
        type: String,
        unique: true
    },
    description: {
        type: String,
        trim: true,
        maxlength: 1000
    },
    startDate: {
        type: Date,
        required: true,
        validate: {
            validator: function(value) {
                // Allow past dates for editing existing trips, but new trips should be today or future
                return value instanceof Date && !isNaN(value);
            },
            message: 'Start date must be a valid date'
        }
    },
    endDate: {
        type: Date,
        required: true,
        validate: {
            validator: function(value) {
                return value instanceof Date && !isNaN(value) && value >= this.startDate;
            },
            message: 'End date must be greater than or equal to start date'
        }
    },
    budgetRupees: {
        type: Number,
        min: 0,
        default: null
    },
    currency: {
        type: String,
        default: 'INR',
        enum: ['USD', 'EUR', 'INR', 'GBP', 'JPY', 'CAD', 'AUD'] // Common ISO 4217 codes
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        enum: ['planned', 'confirmed', 'completed', 'cancelled'],
        default: 'planned'
    },
    coverPhoto: {
        type: String,
        validate: {
            validator: function(v) {
                if (!v) return true;
                return /^https?:\/\/.+/.test(v);
            },
            message: 'Cover photo must be a valid URL'
        }
    },
    tags: [{
        type: String,
        trim: true
    }],
    totalEstimatedCostRupees: {
        type: Number,
        default: 0,
        min: 0
    },
    archived: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Pre-save middleware to generate slug
tripSchema.pre('save', function(next) {
    if (this.isModified('title') || this.isNew) {
        this.slug = slugify(this.title, { 
            lower: true, 
            strict: true,
            replacement: '-'
        }) + '-' + Date.now();
    }
    next();
});

// Virtual for backward compatibility
tripSchema.virtual('name').get(function() {
    return this.title;
});

tripSchema.virtual('name').set(function(value) {
    this.title = value;
});

// Virtual for budget (backward compatibility with Decimal128)
tripSchema.virtual('budget').get(function() {
    if (this.budgetRupees) {
        return { $numberDecimal: this.budgetRupees.toString() };
    }
    return null;
});

// Add indexes for better query performance
tripSchema.index({ ownerId: 1 });
tripSchema.index({ isPublic: 1 });
tripSchema.index({ status: 1 });
tripSchema.index({ archived: 1 });

export default mongoose.model('Trip', tripSchema);
