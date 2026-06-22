const express = require('express');
const Planner = require('../models/Planner');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/planner?date=YYYY-MM-DD
router.get('/', async (req, res) => {
    try {
        const date = req.query.date;
        if (!date) return res.status(400).json({ message: 'date query param is required.' });
        const plan = await Planner.findOne({ user: req.userId, date });
        res.json({ slots: plan ? Object.fromEntries(plan.slots) : {} });
    } catch (err) {
        res.status(500).json({ message: 'Could not load planner.' });
    }
});

// PUT /api/planner  body: { date, idx, value }
router.put('/', async (req, res) => {
    try {
        const { date, idx, value } = req.body;
        if (!date || idx === undefined) {
            return res.status(400).json({ message: 'date and idx are required.' });
        }

        let plan = await Planner.findOne({ user: req.userId, date });
        if (!plan) {
            plan = new Planner({ user: req.userId, date, slots: new Map() });
        }
        plan.slots.set(String(idx), value || '');
        await plan.save();

        res.json({ slots: Object.fromEntries(plan.slots) });
    } catch (err) {
        res.status(500).json({ message: 'Could not save planner slot.' });
    }
});

module.exports = router;
