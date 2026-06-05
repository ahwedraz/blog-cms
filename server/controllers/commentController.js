const Comment = require('../models/Comment')
const Post = require('../models/Post')

// @GET /api/comments/:postId
const getComments = async (req, res) => {
  const comments = await Comment.find({
    post: req.params.postId,
    approved: true,
  })
    .populate('user', 'name')
    .sort({ createdAt: -1 })

  res.json(comments)
}

// @POST /api/comments/:postId
const createComment = async (req, res) => {
  const { body, guestName } = req.body

  if (!body || body.trim().length < 2)
    return res.status(400).json({ message: 'Comment body required' })

  const post = await Post.findById(req.params.postId)
  if (!post) return res.status(404).json({ message: 'Post not found' })

  const comment = await Comment.create({
    post: req.params.postId,
    user: req.user?._id || null,
    guestName: req.user ? '' : (guestName?.trim() || 'Anonymous'),
    body: body.trim(),
  })

  const populated = await comment.populate('user', 'name')
  res.status(201).json(populated)
}

// @DELETE /api/comments/:id — admin only
const deleteComment = async (req, res) => {
  const comment = await Comment.findById(req.params.id)
  if (!comment) return res.status(404).json({ message: 'Comment not found' })
  await comment.deleteOne()
  res.json({ message: 'Comment deleted' })
}

module.exports = { getComments, createComment, deleteComment }