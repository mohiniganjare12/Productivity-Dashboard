const mongoose = require('mongoose');

const preferenceSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
        themeIndex: { type: Number, default: 0 },
        workMinutes: { type: Number, default: 25 },
        breakMinutes: { type: Number, default: 5 }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Preference', preferenceSchema);
