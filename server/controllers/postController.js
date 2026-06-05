const Post = require('../models/Post')
const slugify = require('../utils/slugify')

// @GET /api/posts — public, only published
const getPosts = async (req, res) => {
  const { page = 1, limit = 10, search, category, tag } = req.query

  const query = { status: 'published' }

  if (search) query.$text = { $search: search }
  if (category) query.categories = category
  if (tag) query.tags = tag

  const total = await Post.countDocuments(query)
  const posts = await Post.find(query)
    .populate('author', 'name email')
    .populate('categories', 'name slug')
    .populate('tags', 'name slug')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))

  res.json({ posts, totalPages: Math.ceil(total / limit), currentPage: Number(page), total })
}

// @GET /api/posts/admin/all — admin only, all posts
const getAdminPosts = async (req, res) => {
  const { page = 1, limit = 100, status } = req.query
  const query = {}
  if (status && status !== 'all') query.status = status

  const total = await Post.countDocuments(query)
  const posts = await Post.find(query)
    .populate('author', 'name email')
    .populate('categories', 'name slug')
    .populate('tags', 'name slug')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))

  res.json({ posts, totalPages: Math.ceil(total / limit), currentPage: Number(page), total })
}

// @GET /api/posts/:slug — public
const getPostBySlug = async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug })
    .populate('author', 'name email')
    .populate('categories', 'name slug')
    .populate('tags', 'name slug')

  if (!post) return res.status(404).json({ message: 'Post not found' })
  res.json(post)
}

// @POST /api/posts — admin only
const createPost = async (req, res) => {
  const { title, body, coverImage, categories, tags, status } = req.body

  if (!title || !body) return res.status(400).json({ message: 'Title and body required' })

  const slug = slugify(title)

  const post = await Post.create({
    title, slug, body, coverImage, categories, tags, status,
    author: req.user._id,
  })

  res.status(201).json(post)
}

// @PUT /api/posts/:id — admin only
const updatePost = async (req, res) => {
  const post = await Post.findById(req.params.id)
  if (!post) return res.status(404).json({ message: 'Post not found' })

  const { title, body, coverImage, categories, tags, status } = req.body

  post.title = title || post.title
  post.slug = title ? slugify(title) : post.slug
  post.body = body || post.body
  post.coverImage = coverImage ?? post.coverImage
  post.categories = categories || post.categories
  post.tags = tags || post.tags
  post.status = status || post.status

  const updated = await post.save()
  res.json(updated)
}

// @DELETE /api/posts/:id — admin only
const deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id)
  if (!post) return res.status(404).json({ message: 'Post not found' })

  await post.deleteOne()
  res.json({ message: 'Post deleted' })
}

// @GET /api/posts/id/:id — admin only
const getPostById = async (req, res) => {
  const post = await Post.findById(req.params.id)
    .populate('author', 'name email')
    .populate('categories', 'name slug')
    .populate('tags', 'name slug')

  if (!post) return res.status(404).json({ message: 'Post not found' })
  res.json(post)
}

module.exports = { getPosts, getAdminPosts, getPostBySlug, getPostById, createPost, updatePost, deletePost }
