const express = require('express')
const router = express.Router()
const { getComments, createComment, deleteComment } = require('../controllers/commentController')
const { protect, adminOnly } = require('../middleware/authMiddleware')

// optional auth — logged in users get name auto-filled
const optionalAuth = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (token) {
    try {
      const jwt = require('jsonwebtoken')
      const User = require('../models/User')
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      req.user = await User.findById(decoded.id).select('-password')
    } catch {}
  }
  next()
}

router.get('/:postId', getComments)
router.post('/:postId', optionalAuth, createComment)
router.delete('/:id', protect, adminOnly, deleteComment)

module.exports = router