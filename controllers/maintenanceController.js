const Maintenance = require('../models/Maintenance');
const Machine = require('../models/Machine');
const Transaction = require('../models/Transaction');

exports.getMaintenances = async (req, res) => {
    try {
        const maintenances = await Maintenance.find()
            .populate('machine', 'name status')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: maintenances });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.createMaintenance = async (req, res) => {
    try {
        const machine = await Machine.findById(req.body.machine);
        if (!machine)
            return res.status(404).json({ success: false, message: 'Machine not found' });

        const maintenance = await Maintenance.create(req.body);
        machine.status = 'Maintenance';
        await machine.save();

        // ✅ Transaction تلقائي لو في cost
        if (req.body.cost > 0) {
            await Transaction.create({
                type: 'expense',
                amount: req.body.cost,
                description: `Maintenance - ${machine.name}`,
                date: req.body.date || new Date()
            });
        }

        const populated = await maintenance.populate('machine', 'name status');
        res.status(201).json({ success: true, data: populated });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

exports.updateMaintenance = async (req, res) => {
    try {
        const maintenance = await Maintenance.findByIdAndUpdate(
            req.params.id, req.body, { new: true, runValidators: true }
        ).populate('machine', 'name status');

        if (!maintenance)
            return res.status(404).json({ success: false, message: 'Maintenance not found' });

        // ✅ لو الـ status Completed رجع الماكينة وسجل expense
        if (req.body.status === 'Completed') {
            await Machine.findByIdAndUpdate(maintenance.machine._id, { status: 'Available' });

            if (req.body.cost > 0) {
                await Transaction.create({
                    type: 'expense',
                    amount: req.body.cost,
                    description: `Maintenance Completed - ${maintenance.machine?.name}`,
                    date: new Date()
                });
            }
        }

        res.status(200).json({ success: true, data: maintenance });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

exports.deleteMaintenance = async (req, res) => {
    try {
        const maintenance = await Maintenance.findByIdAndDelete(req.params.id);
        if (!maintenance)
            return res.status(404).json({ success: false, message: 'Maintenance not found' });
        res.status(200).json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};