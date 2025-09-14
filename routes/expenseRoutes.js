import express from 'express';
import { protect } from '../middleware/authMiddleware.js'; // Import protect middleware
import Expense from '../models/Expense.js'; // Ensure this import path is correct

const router = express.Router();

// @desc    Get all expenses for the logged-in user
// @route   GET /api/expenses
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        // req.user._id is available because of the protect middleware
        const expenses = await Expense.find({ user: req.user._id });
        res.json(expenses);
    } catch (err) {
        console.error("Error fetching expenses:", err);
        res.status(500).json({ message: 'Server error while fetching expenses' });
    }
});

// @desc    Add a new expense
// @route   POST /api/expenses
// @access  Private
router.post('/', protect, async (req, res) => {
    const { text, amount } = req.body;
    // Basic validation
    if (!text || amount === undefined) {
        return res.status(400).json({ message: 'Please provide both text and amount' });
    }

    const expense = new Expense({
        text,
        amount,
        user: req.user._id, // Associate expense with the logged-in user
    });

    try {
        const newExpense = await expense.save();
        res.status(201).json(newExpense);
    } catch (err) {
        console.error("Error adding expense:", err);
        res.status(500).json({ message: 'Server error while adding expense' });
    }
});

// @desc    Delete an expense
// @route   DELETE /api/expenses/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const expense = await Expense.findById(req.params.id);

        if (!expense) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        // Check if the logged-in user owns this expense
        if (expense.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized to delete this expense' });
        }

        // await expense.remove(); 
        await Expense.deleteOne({ _id: req.params.id });
        res.json({ message: 'Expense deleted successfully' });
    } catch (err) {
        console.error("Error deleting expense:", err);
        res.status(500).json({ message: 'Server error while deleting expense' });
    }
});

export default router;