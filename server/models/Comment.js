const mongoose = require('mongoose')

const commentSchema = new mongoose.Schema({
  post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  guestName: { type: String, trim: true, default: '' },
  body: { type: String, required: true, trim: true },
  approved: { type: Boolean, default: true },
}, { timestamps: true })

module.exports = mongoose.model('Comment', commentSchema)