const Tag = require('../models/Tag')
const slugify = require('../utils/slugify')

const getTags = async (req, res) => {
  const tags = await Tag.find().sort({ name: 1 })
  res.json(tags)
}

const createTag = async (req, res) => {
  const { name } = req.body
  if (!name) return res.status(400).json({ message: 'Name required' })
  const slug = slugify(name)
  const tag = await Tag.create({ name, slug })
  res.status(201).json(tag)
}

const deleteTag = async (req, res) => {
  await Tag.findByIdAndDelete(req.params.id)
  res.json({ message: 'Tag deleted' })
}

module.exports = { getTags, createTag, deleteTag }