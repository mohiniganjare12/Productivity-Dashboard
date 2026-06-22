const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        task: { type: String, required: true, trim: true, maxlength: 300 },
        details: { type: String, trim: true, maxlength: 1000, default: '' },
        imp: { type: Boolean, default: false },
        priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
        due: { type: String, default: '' }, // stored as YYYY-MM-DD string for simplicity
        completed: { type: Boolean, default: false },
        order: { type: Number, default: 0 }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
