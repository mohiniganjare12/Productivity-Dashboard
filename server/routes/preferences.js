const express = require('express');
const Preference = require('../models/Preference');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/preferences
router.get('/', async (req, res) => {
    try {
        let pref = await Preference.findOne({ user: req.userId });
        if (!pref) pref = await Preference.create({ user: req.userId });
        res.json({ preferences: pref });
    } catch (err) {
        res.status(500).json({ message: 'Could not load preferences.' });
    }
});

// PUT /api/preferences
router.put('/', async (req, res) => {
    try {
        const { themeIndex, workMinutes, breakMinutes } = req.body;
        const pref = await Preference.findOneAndUpdate(
            { user: req.userId },
            {
                ...(themeIndex !== undefined && { themeIndex }),
                ...(workMinutes !== undefined && { workMinutes }),
                ...(breakMinutes !== undefined && { breakMinutes })
            },
            { new: true, upsert: true }
        );
        res.json({ preferences: pref });
    } catch (err) {
        res.status(500).json({ message: 'Could not update preferences.' });
    }
});

module.exports = router;
