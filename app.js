import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Serve static files (CSS, JS)
app.use(express.static(path.join(process.cwd(), 'public')));

// Serve index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(process.cwd(), 'public', 'index.html'));
});

// MongoDB connection
const client = new MongoClient(process.env.MONGO_URI);

async function main() {
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB Atlas!');

    const db = client.db('portfolioDB');
    const contactsCollection = db.collection('contacts');

    // POST contact form
    app.post('/contact', async (req, res) => {
      const { name, email, message } = req.body;
      if (!name || !email || !message) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      try {
        await contactsCollection.insertOne({ name, email, message, createdAt: new Date() });
        res.status(200).json({ message: 'Contact saved successfully' });
      } catch (err) {
        res.status(500).json({ error: 'Failed to save contact' });
      }
    });

    app.listen(PORT, () => {
      console.log(`🚀 Portfolio backend running on http://localhost:${PORT}`);
    });

  } catch (err) {
    console.error('MongoDB connection failed:', err);
  }
}

main();