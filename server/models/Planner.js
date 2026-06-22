const mongoose = require('mongoose');

const plannerSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        date: { type: String, required: true, index: true }, // YYYY-MM-DD
        slots: { type: Map, of: String, default: {} } // hour index -> plan text
    },
    { timestamps: true }
);

plannerSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Planner', plannerSchema);
