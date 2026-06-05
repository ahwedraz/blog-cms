const mongoose = require('mongoose')

const postSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  body: { type: String, required: true },
  coverImage: { type: String, default: '' },
  categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
  tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }],
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  scheduledAt: { type: Date, default: null },
}, { timestamps: true })

// search index
postSchema.index({ title: 'text', body: 'text' })

module.exports = mongoose.model('Post', postSchema)

