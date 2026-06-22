const express = require('express');
const Goal = require('../models/Goal');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/goals?date=YYYY-MM-DD
router.get('/', async (req, res) => {
    try {
        const date = req.query.date;
        if (!date) return res.status(400).json({ message: 'date query param is required.' });
        const goals = await Goal.find({ user: req.userId, date }).sort({ createdAt: 1 });
        res.json({ goals });
    } catch (err) {
        res.status(500).json({ message: 'Could not load goals.' });
    }
});

// POST /api/goals
router.post('/', async (req, res) => {
    try {
        const { date, text } = req.body;
        if (!date || !text || !text.trim()) {
            return res.status(400).json({ message: 'date and text are required.' });
        }
        const goal = await Goal.create({ user: req.userId, date, text: text.trim() });
        res.status(201).json({ goal });
    } catch (err) {
        res.status(500).json({ message: 'Could not create goal.' });
    }
});

// PUT /api/goals/:id
router.put('/:id', async (req, res) => {
    try {
        const { done, text } = req.body;
        const updated = await Goal.findOneAndUpdate(
            { _id: req.params.id, user: req.userId },
            { ...(done !== undefined && { done }), ...(text !== undefined && { text: text.trim() }) },
            { new: true }
        );
        if (!updated) return res.status(404).json({ message: 'Goal not found.' });
        res.json({ goal: updated });
    } catch (err) {
        res.status(500).json({ message: 'Could not update goal.' });
    }
});

// DELETE /api/goals/:id
router.delete('/:id', async (req, res) => {
    try {
        const deleted = await Goal.findOneAndDelete({ _id: req.params.id, user: req.userId });
        if (!deleted) return res.status(404).json({ message: 'Goal not found.' });
        res.json({ message: 'Goal deleted.' });
    } catch (err) {
        res.status(500).json({ message: 'Could not delete goal.' });
    }
});

module.exports = router;
