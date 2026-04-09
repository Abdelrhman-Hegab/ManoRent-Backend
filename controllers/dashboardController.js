const Rental = require('../models/Rental');
const Machine = require('../models/Machine');
const Customer = require('../models/Customer');

exports.getDashboardSummary = async (req, res) => {
    try {
        // ================= QUICK STATS =================
        const totalMachines = await Machine.countDocuments();
        const activeRentalsCount = await Rental.countDocuments({ status: 'Active' });
        const totalCustomers = await Customer.countDocuments();

        // ================= FINANCIAL TOTALS =================
        const allRentals = await Rental.find();

        const financials = allRentals.reduce((acc, curr) => {
            acc.totalRevenue += curr.totalRent || 0;
            acc.totalAdvance += curr.advancePayment || 0;
            return acc;
        }, { totalRevenue: 0, totalAdvance: 0 });

        // ================= LAST 7 DAYS REVENUE =================
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const chartData = await Rental.aggregate([
            {
                $match: {
                    status: 'Completed',
                    updatedAt: { $gte: sevenDaysAgo }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m-%d",
                            date: "$updatedAt"
                        }
                    },
                    total: { $sum: "$totalRent" }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        const formattedChart = chartData.map(item => ({
            name: item._id,
            total: item.total
        }));

        // ================= RESPONSE =================
        res.status(200).json({
            success: true,
            totalMachines,
            activeRentals: activeRentalsCount,
            totalClients: totalCustomers,
            totalRevenue: financials.totalRevenue,
            totalAdvance: financials.totalAdvance,
            revenueHistory: formattedChart
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ================= REPORTS =================
exports.getReports = async (req, res) => {
    try {
        const { type, month, year } = req.query;

        const now = new Date();
        const selectedYear = parseInt(year) || now.getFullYear();
        const selectedMonth = parseInt(month) || now.getMonth() + 1;

        const startOfMonth = new Date(selectedYear, selectedMonth - 1, 1);
        const endOfMonth = new Date(selectedYear, selectedMonth, 0, 23, 59, 59);

        // ===== Daily Rentals Report =====
        const dailyRentals = await Rental.aggregate([
            {
                $match: {
                    createdAt: { $gte: startOfMonth, $lte: endOfMonth }
                }
            },
            {
                $group: {
                    _id: { $dayOfMonth: '$createdAt' },
                    count: { $sum: 1 },
                    revenue: { $sum: '$totalRent' }
                }
            },
            { $sort: { '_id': 1 } },
            {
                $project: {
                    day: '$_id',
                    count: 1,
                    revenue: 1,
                    _id: 0
                }
            }
        ]);

        // ===== Machine Utilization =====
        const machineUtilization = await Rental.aggregate([
            {
                $group: {
                    _id: '$machine',
                    totalRentals: { $sum: 1 },
                    totalRevenue: { $sum: '$totalRent' }
                }
            },
            {
                $lookup: {
                    from: 'machines',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'machine'
                }
            },
            { $unwind: '$machine' },
            {
                $project: {
                    name: '$machine.name',
                    totalRentals: 1,
                    totalRevenue: 1
                }
            },
            { $sort: { totalRevenue: -1 } }
        ]);

        // ===== Monthly Revenue =====
        const monthlyRevenue = await Rental.aggregate([
            {
                $match: { createdAt: { $gte: new Date(selectedYear, 0, 1) } }
            },
            {
                $group: {
                    _id: { $month: '$createdAt' },
                    revenue: { $sum: '$totalRent' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id': 1 } },
            {
                $project: {
                    month: '$_id',
                    revenue: 1,
                    count: 1,
                    _id: 0
                }
            }
        ]);

        const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
            'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        const formattedMonthly = MONTHS.map((name, i) => {
            const found = monthlyRevenue.find(m => m.month === i + 1);
            return { name, revenue: found?.revenue || 0, count: found?.count || 0 };
        });

        res.status(200).json({
            success: true,
            data: {
                dailyRentals,
                machineUtilization,
                monthlyRevenue: formattedMonthly,
                selectedMonth,
                selectedYear
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

