const express = require('express');
const Task = require('../models/Task');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/tasks
router.get('/', async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.userId }).sort({ order: 1, createdAt: -1 });
        res.json({ tasks });
    } catch (err) {
        res.status(500).json({ message: 'Could not load tasks.' });
    }
});

// POST /api/tasks
router.post('/', async (req, res) => {
    try {
        const { task, details, imp, priority, due } = req.body;
        if (!task || !task.trim()) {
            return res.status(400).json({ message: 'Task text is required.' });
        }

        const count = await Task.countDocuments({ user: req.userId });
        const newTask = await Task.create({
            user: req.userId,
            task: task.trim(),
            details: (details || '').trim(),
            imp: !!imp,
            priority: ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
            due: due || '',
            order: count
        });
        res.status(201).json({ task: newTask });
    } catch (err) {
        res.status(500).json({ message: 'Could not create task.' });
    }
});

// PUT /api/tasks/:id
router.put('/:id', async (req, res) => {
    try {
        const { task, details, imp, priority, due, completed } = req.body;
        const updated = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.userId },
            {
                ...(task !== undefined && { task: task.trim() }),
                ...(details !== undefined && { details: details.trim() }),
                ...(imp !== undefined && { imp }),
                ...(priority !== undefined && { priority }),
                ...(due !== undefined && { due }),
                ...(completed !== undefined && { completed })
            },
            { new: true }
        );
        if (!updated) return res.status(404).json({ message: 'Task not found.' });
        res.json({ task: updated });
    } catch (err) {
        res.status(500).json({ message: 'Could not update task.' });
    }
});

// PUT /api/tasks/reorder  body: { orderedIds: [id1, id2, ...] }
router.put('/reorder/all', async (req, res) => {
    try {
        const { orderedIds } = req.body;
        if (!Array.isArray(orderedIds)) {
            return res.status(400).json({ message: 'orderedIds must be an array.' });
        }
        await Promise.all(
            orderedIds.map((id, idx) =>
                Task.updateOne({ _id: id, user: req.userId }, { order: idx })
            )
        );
        res.json({ message: 'Order updated.' });
    } catch (err) {
        res.status(500).json({ message: 'Could not reorder tasks.' });
    }
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res) => {
    try {
        const deleted = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
        if (!deleted) return res.status(404).json({ message: 'Task not found.' });
        res.json({ message: 'Task deleted.' });
    } catch (err) {
        res.status(500).json({ message: 'Could not delete task.' });
    }
});

module.exports = router;
