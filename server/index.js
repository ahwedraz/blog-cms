const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
require('express-async-errors')
const connectDB = require('./config/db')

dotenv.config()
connectDB()

const app = express()
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'], credentials: true }))
app.use(express.json())

app.get('/', (req, res) => res.send('API running'))

app.use('/api/auth', require('./routes/authRoutes'))
app.use('/api/posts', require('./routes/postRoutes'))
app.use('/api/categories', require('./routes/categoryRoutes'))
app.use('/api/tags', require('./routes/tagRoutes'))
app.use('/api/upload', require('./routes/uploadRoutes'))
app.use('/api/comments', require('./routes/commentRoutes'))

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))