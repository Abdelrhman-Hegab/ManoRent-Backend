const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema({
    machine: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Machine',
        required: true
    },
    issue: {
        type: String,
        required: true,
        trim: true
    },
    cost: {
        type: Number,
        default: 0,
        min: 0
    },
    date: {
        type: Date,
        default: Date.now
    },
    nextMaintenanceDate: {
        type: Date
    },
    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Completed'],
        default: 'Pending'
    },
    notes: {
        type: String,
        trim: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Maintenance', maintenanceSchema);