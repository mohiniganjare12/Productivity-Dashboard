const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        date: { type: String, required: true, index: true }, // YYYY-MM-DD
        text: { type: String, required: true, trim: true, maxlength: 200 },
        done: { type: Boolean, default: false }
    },
    { timestamps: true }
);

goalSchema.index({ user: 1, date: 1 });

module.exports = mongoose.model('Goal', goalSchema);
