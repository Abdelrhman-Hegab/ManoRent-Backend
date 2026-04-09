const mongoose = require('mongoose');

const machineSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    capacity: {
        type: String,
        trim: true
    },
    rentalPricePerDay: {
        type: Number,
        required: true,
        min: 0
    },
    location: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['Available', 'Rented', 'Maintenance'],
        default: 'Available'
    }
}, { timestamps: true });

machineSchema.index({ name: 'text', status: 1 });

module.exports = mongoose.model('Machine', machineSchema);