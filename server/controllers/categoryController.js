const Category = require('../models/Category')
const slugify = require('../utils/slugify')

const getCategories = async (req, res) => {
  const categories = await Category.find().sort({ name: 1 })
  res.json(categories)
}

const createCategory = async (req, res) => {
  const { name } = req.body
  if (!name) return res.status(400).json({ message: 'Name required' })
  const slug = slugify(name)
  const category = await Category.create({ name, slug })
  res.status(201).json(category)
}

const deleteCategory = async (req, res) => {
  await Category.findByIdAndDelete(req.params.id)
  res.json({ message: 'Category deleted' })
}

module.exports = { getCategories, createCategory, deleteCategory }