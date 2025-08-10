const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");

// In-memory user storage
let users = [];

// JWT secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

const register = async (req, res) => {
    try {
        const { username, password, email, role = "attendee" } = req.body;
        
        // Validation
        if (!username || !password || !email) {
            return res.status(400).json({ error: 'All fields are required' });
        }
        
        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters long' });
        }
        
        // Check if user already exists
        if (users.find(user => user.username === username || user.email === email)) {
            return res.status(400).json({ error: 'User already exists' });
        }
        
        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        // Create new user
        const newUser = {
            id: uuidv4(),
            username,
            email,
            password: hashedPassword,
            role: role === "organizer" ? "organizer" : "attendee",
            createdAt: new Date().toISOString(),
            events: [] // Events this user is registered for
        };
        
        users.push(newUser);
        
        // Return user data (without password)
        const { password: _, ...userData } = newUser;
        res.status(201).json({
            message: "User registered successfully",
            user: userData
        });
        
    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const login = async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Validation
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }
        
        // Find user
        const user = users.find(user => user.username === username);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { 
                userId: user.id, 
                username: user.username, 
                role: user.role 
            }, 
            JWT_SECRET, 
            { expiresIn: "24h" }
        );
        
        // Return user data and token
        const { password: _, ...userData } = user;
        res.json({
            message: "Login successful",
            token,
            user: userData
        });
        
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getProfile = async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = users.find(u => u.id === userId);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        const { password: _, ...userData } = user;
        res.json({ user: userData });
        
    } catch (error) {
        console.error("Get profile error:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getAllUsers = async (req, res) => {
    try {
        // Only organizers can view all users
        if (req.user.role !== "organizer") {
            return res.status(403).json({ error: 'Access denied. Organizer role required.' });
        }
        
        const usersList = users.map(user => {
            const { password: _, ...userData } = user;
            return userData;
        });
        
        res.json({ users: usersList });
        
    } catch (error) {
        console.error("Get all users error:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
    register,
    login,
    getProfile,
    getAllUsers
};