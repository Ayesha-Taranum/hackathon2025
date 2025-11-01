const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const USERS_FILE = path.join(__dirname, 'users.json');

// Load users from file
const loadUsers = () => {
  if (fs.existsSync(USERS_FILE)) {
    try {
      const data = fs.readFileSync(USERS_FILE, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      return {};
    }
  }
  return {};
};

// Save users to file
const saveUsers = (users) => {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
};

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
};

// Verify JWT token
const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

// Signup
const signup = async (name, email, password) => {
  const users = loadUsers();

  if (users[email]) {
    throw new Error('User with this email already exists');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = Date.now().toString();

  users[email] = {
    id: userId,
    name,
    email,
    password: hashedPassword,
    createdAt: new Date().toISOString()
  };

  saveUsers(users);

  const token = generateToken(userId);
  return {
    token,
    user: {
      id: userId,
      name,
      email
    }
  };
};

// Login
const login = async (email, password) => {
  const users = loadUsers();

  if (!users[email]) {
    throw new Error('Invalid email or password');
  }

  const user = users[email];
  const isValidPassword = await bcrypt.compare(password, user.password);

  if (!isValidPassword) {
    throw new Error('Invalid email or password');
  }

  const token = generateToken(user.id);
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  };
};

// Get user by ID
const getUserById = (userId) => {
  const users = loadUsers();
  return Object.values(users).find(user => user.id === userId);
};

module.exports = {
  signup,
  login,
  verifyToken,
  getUserById
};

