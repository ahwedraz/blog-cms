const express = require('express')
const router = express.Router()
const { uploadImage } = require('../controllers/uploadController')
const { protect, adminOnly } = require('../middleware/authMiddleware')
const upload = require('../middleware/upload')

router.post('/', protect, adminOnly, upload.single('image'), uploadImage)

module.exports = router