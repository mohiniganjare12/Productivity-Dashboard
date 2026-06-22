const mongoose = require('mongoose');

const focusSessionSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        date: { type: String, required: true, index: true }, // YYYY-MM-DD
        count: { type: Number, default: 0 }
    },
    { timestamps: true }
);

focusSessionSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('FocusSession', focusSessionSchema);
