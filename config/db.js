const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected:✅`);
    } catch (error) {
        console.error("❌ Database Connection Error Details:");
        console.error(error); // هيطبع لك الـ Error Object كامل بكل تفاصيله
        process.exit(1);
    }
};

module.exports = connectDB;