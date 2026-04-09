const mongoose = require('mongoose');

const rentalSchema = new mongoose.Schema({
    machine: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Machine',
        required: true
    },
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        default: null // ✅ مش required عشان الـ customer request مش بيحتاج customer record
    },
    requestedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null // ✅ الـ user اللي طلب الإيجار
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true,
        validate: {
            validator: function (value) {
                return value >= this.startDate;
            },
            message: 'End date cannot be before start date'
        }
    },
    totalRent: {
        type: Number,
        required: true,
        min: 0
    },
    advancePayment: {
        type: Number,
        default: 0,
        min: 0
    },
    status: {
        type: String,
        enum: ['Pending', 'Active', 'Completed', 'Rejected'], // ✅ أضف Rejected
        default: 'Pending'
    }
}, { timestamps: true });

// ================= VIRTUAL =================
rentalSchema.virtual('remainingAmount').get(function () {
    return Math.max((this.totalRent || 0) - (this.advancePayment || 0), 0);
});

// ================= AUTO INCREMENT CUSTOMER RENTALS =================
rentalSchema.post('save', async function (doc) {
    if (doc.isNew && doc.customer) {
        await mongoose.model('Customer').findByIdAndUpdate(
            doc.customer,
            { $inc: { totalRentals: 1 } }
        );
    }
});

module.exports = mongoose.model('Rental', rentalSchema);