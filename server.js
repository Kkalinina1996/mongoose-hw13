import express from 'express'
import mongoose from 'mongoose'
import dotenv from 'dotenv'

// импорт моделей
import Publisher from './models/Publisher.js'
import Magazine from './models/Magazine.js'
import Article from './models/Article.js'
import Tag from './models/Tag.js'

dotenv.config();

const app = express()
app.use(express.json())

// Подключение к MongoDB
mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(' Error:', err))

// Главный роут
app.get('/', (req, res) => {
  res.send('Server is working ')
})

// ТЕСТ ВСЕХ СВЯЗЕЙ
app.get('/test', async (req, res) => {
  try {
    // 1. Publisher
    const publisher = await Publisher.create({
      name: 'Forbes',
      location: 'USA'
    })

    // 2. Magazine (one-to-many)
    const magazine = await Magazine.create({
      title: 'Business Weekly',
      issueNumber: 1,
      publisher: publisher._id
    })

    // 3. Article
    const article = await Article.create({
      title: 'MongoDB Guide',
      content: 'Learning Mongoose relations'
    })

    // 4. Tag (many-to-many)
    const tag = await Tag.create({
      name: 'Database'
    })

    // связываем Article-Tag
    article.tags.push(tag._id)
    await article.save()

    tag.articles.push(article._id)
    await tag.save()

    res.json({
      publisher,
      magazine,
      article,
      tag
    })

  } catch (err) {
    res.status(500).json(err)
  }
})

// Пример populate (для защиты )
app.get('/magazines', async (req, res) => {
  const data = await Magazine.find().populate('publisher')
  res.json(data)
})

app.get('/articles', async (req, res) => {
  const data = await Article.find().populate('tags')
  res.json(data)
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})