const mongoose = require('mongoose');

async function connectDB() {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        console.error('MONGODB_URI is missing. Add it to your .env file.');
        process.exit(1);
    }

    try {
        await mongoose.connect(uri);
        console.log('MongoDB connected');
    } catch (err) {
    console.error("FULL ERROR OBJECT:");
    console.error(err);
    process.exit(1);
}
}

module.exports = connectDB;
