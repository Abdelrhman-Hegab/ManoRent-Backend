const Rental = require('../models/Rental');
const Machine = require('../models/Machine');
const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');

// ================= CREATE RENTAL =================
exports.createRental = async (req, res) => {
    try {
        const { machine, customer, startDate, endDate, advancePayment = 0 } = req.body;

        if (!mongoose.Types.ObjectId.isValid(machine))
            return res.status(400).json({ success: false, message: "Invalid machine ID" });

        const machineData = await Machine.findById(machine);
        if (!machineData)
            return res.status(404).json({ success: false, message: "Machine not found" });

        if (machineData.status !== 'Available')
            return res.status(400).json({ success: false, message: `Machine is currently ${machineData.status}` });

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (end < start)
            return res.status(400).json({ success: false, message: "End date cannot be before start date" });

        const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) || 1;
        const totalRent = diffDays * machineData.rentalPricePerDay;

        const rental = await Rental.create({
            machine, customer, startDate, endDate, totalRent, advancePayment, status: 'Active'
        });

        machineData.status = 'Rented';
        await machineData.save();

        // ✅ Transaction تلقائي
        await Transaction.create({
            type: 'income',
            amount: totalRent,
            description: `Rental - ${machineData.name}`,
            rental: rental._id,
            date: new Date()
        });

        res.status(201).json({
            success: true,
            message: "Rental created successfully",
            data: { rental, totalDays: diffDays, pricePerDay: machineData.rentalPricePerDay }
        });

    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// ================= GET ALL RENTALS =================
exports.getRentals = async (req, res) => {
    try {
        const rentals = await Rental.find()
            .populate('customer', 'name phone')
            .populate('machine', 'name model')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: rentals.length, data: rentals });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= RETURN MACHINE =================
exports.returnMachine = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id))
            return res.status(400).json({ success: false, message: "Invalid rental ID" });

        const rental = await Rental.findById(id);
        if (!rental || rental.status === 'Completed')
            return res.status(404).json({ success: false, message: "Active rental record not found" });

        const machine = await Machine.findById(rental.machine);
        if (!machine)
            return res.status(404).json({ success: false, message: "Machine not found" });

        const today = new Date();
        const end = new Date(rental.endDate);
        let lateFees = 0;

        if (today > end) {
            const diffDays = Math.ceil((today - end) / (1000 * 60 * 60 * 24));
            lateFees = diffDays * (machine.rentalPricePerDay * 1.5);
        }

        rental.status = 'Completed';
        rental.totalRent = (rental.totalRent || 0) + lateFees;
        await rental.save();

        machine.status = 'Available';
        await machine.save();

        res.status(200).json({ success: true, message: "Machine returned successfully", lateFees, finalTotal: rental.totalRent });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= FINANCIAL SUMMARY =================
exports.getFinancials = async (req, res) => {
    try {
        const rentals = await Rental.find();

        const summary = rentals.reduce((acc, curr) => {
            acc.totalRevenue += curr.totalRent || 0;
            acc.totalAdvance += curr.advancePayment || 0;
            if (curr.status === 'Completed') acc.completedRentals += 1;
            if (curr.status === 'Active') acc.activeRentals += 1;
            return acc;
        }, { totalRevenue: 0, totalAdvance: 0, completedRentals: 0, activeRentals: 0 });

        res.status(200).json({ success: true, message: "Financial summary retrieved successfully", data: summary });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= REQUEST RENTAL (Customer) =================
exports.requestRental = async (req, res) => {
    try {
        const { machine, startDate, endDate } = req.body;

        if (!mongoose.Types.ObjectId.isValid(machine))
            return res.status(400).json({ success: false, message: "Invalid machine ID" });

        const machineData = await Machine.findById(machine);
        if (!machineData)
            return res.status(404).json({ success: false, message: "Machine not found" });

        if (machineData.status !== 'Available')
            return res.status(400).json({ success: false, message: `Machine is currently ${machineData.status}` });

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (end < start)
            return res.status(400).json({ success: false, message: "End date cannot be before start date" });

        const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) || 1;
        const totalRent = diffDays * machineData.rentalPricePerDay;

        const rental = await Rental.create({
            machine,
            requestedBy: req.user._id,
            startDate,
            endDate,
            totalRent,
            advancePayment: 0,
            status: 'Pending'
        });

        res.status(201).json({
            success: true,
            message: "Rental request submitted successfully",
            data: { rental, totalDays: diffDays, pricePerDay: machineData.rentalPricePerDay }
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// ================= GET MY RENTALS (Customer) =================
exports.getMyRentals = async (req, res) => {
    try {
        const rentals = await Rental.find({ requestedBy: req.user._id })
            .populate('machine', 'name capacity rentalPricePerDay location')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: rentals.length, data: rentals });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= APPROVE RENTAL (Admin/Staff) =================
exports.approveRental = async (req, res) => {
    try {
        const { id } = req.params;

        const rental = await Rental.findById(id);
        if (!rental)
            return res.status(404).json({ success: false, message: "Rental not found" });
        if (rental.status !== 'Pending')
            return res.status(400).json({ success: false, message: "Rental is not pending" });

        const machine = await Machine.findById(rental.machine);
        if (!machine)
            return res.status(404).json({ success: false, message: "Machine not found" });

        rental.status = 'Active';
        await rental.save();

        machine.status = 'Rented';
        await machine.save();

        // ✅ Transaction تلقائي عند الموافقة
        await Transaction.create({
            type: 'income',
            amount: rental.totalRent,
            description: `Approved Rental - ${machine.name}`,
            rental: rental._id,
            date: new Date()
        });

        res.status(200).json({ success: true, message: "Rental approved successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= REJECT RENTAL (Admin/Staff) =================
exports.rejectRental = async (req, res) => {
    try {
        const { id } = req.params;

        const rental = await Rental.findById(id);
        if (!rental)
            return res.status(404).json({ success: false, message: "Rental not found" });
        if (rental.status !== 'Pending')
            return res.status(400).json({ success: false, message: "Rental is not pending" });

        rental.status = 'Rejected';
        await rental.save();

        res.status(200).json({ success: true, message: "Rental rejected" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteRental = async (req, res) => {
    try {
        const rental = await Rental.findByIdAndDelete(req.params.id);
        if (!rental)
            return res.status(404).json({ success: false, message: 'Rental not found' });

        // لو الـ rental كانت Active رجع الماكينة Available
        if (rental.status === 'Active') {
            await Machine.findByIdAndUpdate(rental.machine, { status: 'Available' });
        }

        res.status(200).json({ success: true, message: 'Rental deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};