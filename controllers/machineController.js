const Machine = require('../models/Machine');
const mongoose = require('mongoose');

// ================= GET ALL MACHINES (WITH FILTERS) =================
exports.getMachines = async (req, res) => {
    try {
        const { status, name } = req.query;
        let query = {};

        if (status) query.status = status;

        if (name) {
            query.name = { $regex: name, $options: 'i' };
        }

        const machines = await Machine.find(query).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: machines.length,
            data: machines
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= CREATE MACHINE =================
exports.createMachine = async (req, res) => {
    try {
        const machine = await Machine.create(req.body);

        res.status(201).json({
            success: true,
            message: "Machine created successfully",
            data: machine
        });

    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// ================= START MAINTENANCE =================
exports.startMaintenance = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid machine ID" });
        }

        const machine = await Machine.findById(id);
        if (!machine) {
            return res.status(404).json({ success: false, message: "Machine not found" });
        }

        if (machine.status === 'Rented') {
            return res.status(400).json({
                success: false,
                message: "Cannot start maintenance while machine is rented"
            });
        }

        machine.status = 'Maintenance';
        await machine.save();

        res.status(200).json({ success: true, message: "Maintenance started" });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= FINISH MAINTENANCE =================
exports.finishMaintenance = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid machine ID" });
        }

        const machine = await Machine.findById(id);
        if (!machine) {
            return res.status(404).json({ success: false, message: "Machine not found" });
        }

        machine.status = 'Available';
        await machine.save();

        res.status(200).json({ success: true, message: "Maintenance finished" });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= MACHINE QUICK STATS =================
exports.getMachineStats = async (req, res) => {
    try {
        const total = await Machine.countDocuments();
        const available = await Machine.countDocuments({ status: 'Available' });
        const rented = await Machine.countDocuments({ status: 'Rented' });
        const maintenance = await Machine.countDocuments({ status: 'Maintenance' });

        res.status(200).json({
            success: true,
            data: {
                totalMachines: total,
                availableMachines: available,
                rentedMachines: rented,
                underMaintenance: maintenance
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= UPDATE MACHINE =================
exports.updateMachine = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id))
            return res.status(400).json({ success: false, message: "Invalid machine ID" });

        const machine = await Machine.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
        if (!machine)
            return res.status(404).json({ success: false, message: "Machine not found" });

        res.status(200).json({ success: true, message: "Machine updated", data: machine });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ================= DELETE MACHINE =================
exports.deleteMachine = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id))
            return res.status(400).json({ success: false, message: "Invalid machine ID" });

        const machine = await Machine.findByIdAndDelete(id);
        if (!machine)
            return res.status(404).json({ success: false, message: "Machine not found" });

        res.status(200).json({ success: true, message: "Machine deleted" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};