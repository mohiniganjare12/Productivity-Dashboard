const express = require('express');
const FocusSession = require('../models/FocusSession');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/focus  -> all-time map of date -> count (used for streaks + charts)
router.get('/', async (req, res) => {
    try {
        const sessions = await FocusSession.find({ user: req.userId }).sort({ date: 1 });
        const map = {};
        sessions.forEach((s) => { map[s.date] = s.count; });
        res.json({ sessions: map });
    } catch (err) {
        res.status(500).json({ message: 'Could not load focus sessions.' });
    }
});

// POST /api/focus  body: { date }  -> increments today's count by 1
router.post('/', async (req, res) => {
    try {
        const { date } = req.body;
        if (!date) return res.status(400).json({ message: 'date is required.' });

        const session = await FocusSession.findOneAndUpdate(
            { user: req.userId, date },
            { $inc: { count: 1 } },
            { new: true, upsert: true }
        );
        res.json({ date: session.date, count: session.count });
    } catch (err) {
        res.status(500).json({ message: 'Could not log focus session.' });
    }
});

module.exports = router;
