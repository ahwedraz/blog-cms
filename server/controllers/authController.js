const User = require('../models/User')
const jwt = require('jsonwebtoken')

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

// @POST /api/auth/register
const register = async (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password)
    return res.status(400).json({ message: 'All fields required' })

  const exists = await User.findOne({ email })
  if (exists)
    return res.status(400).json({ message: 'Email already registered' })

  const user = await User.create({ name, email, password })
  const token = generateToken(user._id, user.role)

  res.status(201).json({
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role }
  })
}

// @POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body

  if (!email || !password)
    return res.status(400).json({ message: 'All fields required' })

  const user = await User.findOne({ email })
  if (!user)
    return res.status(401).json({ message: 'Invalid credentials' })

  const isMatch = await user.matchPassword(password)
  if (!isMatch)
    return res.status(401).json({ message: 'Invalid credentials' })

  const token = generateToken(user._id, user.role)

  res.json({
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role }
  })
}

// @GET /api/auth/me
const getMe = async (req, res) => {
  const user = await User.findById(req.user.id).select('-password')
  res.json(user)
}

module.exports = { register, login, getMe }