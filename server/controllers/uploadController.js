const cloudinary = require('../config/cloudinary')

const uploadImage = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' })

  // convert buffer to base64
  const b64 = Buffer.from(req.file.buffer).toString('base64')
  const dataURI = `data:${req.file.mimetype};base64,${b64}`

  const result = await cloudinary.uploader.upload(dataURI, {
    folder: 'blog-cms',
    resource_type: 'auto',
  })

  res.json({
    url: result.secure_url,
    public_id: result.public_id,
  })
}

module.exports = { uploadImage }