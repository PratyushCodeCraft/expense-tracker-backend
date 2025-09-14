import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js'; 

const router = express.Router();

// Token generate karne ka function 
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// Register Route
router.post('/register', async (req, res) => {
    const { email, password } = req.body;
    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }
        // Password hashing is handled by the pre-save hook in User.js
        const user = await User.create({ email, password });
        if (user) {
            res.status(201).json({
                _id: user._id,
                email: user.email,
                token: generateToken(user._id),
            });
        } else {
           
            res.status(400).json({ message: 'Invalid user data provided' });
        }
    } catch (error) {
        console.error("Registration error:", error); 
        res.status(500).json({ message: 'Server error' });
    }
});

// Login Route
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                email: user.email,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error("Login error:", error); // Log the error
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;