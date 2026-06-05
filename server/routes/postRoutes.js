const express = require('express')
const router = express.Router()
const { getPosts, getAdminPosts, getPostBySlug, getPostById, createPost, updatePost, deletePost } = require('../controllers/postController')
const { protect, adminOnly } = require('../middleware/authMiddleware')

router.get('/admin/all', protect, adminOnly, getAdminPosts)
router.get('/admin/:id', protect, adminOnly, getPostById)
router.get('/', getPosts)
router.get('/:slug', getPostBySlug)
router.post('/', protect, adminOnly, createPost)
router.put('/:id', protect, adminOnly, updatePost)
router.delete('/:id', protect, adminOnly, deletePost)

module.exports = router