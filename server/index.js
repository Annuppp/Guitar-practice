import express from 'express';
import cors from 'cors';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { analyzeChords } from '../shared/chordAnalysis.js';
const app = express();
app.use(cors());
app.use(express.json());
const practiceStore = path.join(path.dirname(fileURLToPath(import.meta.url)), 'practice-data.json');
app.post('/api/analyze', (req, res) => res.json(analyzeChords(req.body)));
app.get('/api/health', (_, res) => res.json({ ok: true }));
app.get('/api/practice', async (_, res) => {
  try {
    res.json(JSON.parse(await readFile(practiceStore, 'utf8')));
  } catch (error) {
    console.error('Could not read practice tracker:', error);
    res.status(500).json({ error: 'Practice data could not be loaded.' });
  }
});
app.put('/api/practice', async (req, res) => {
  const { songs, sessions } = req.body || {};
  if (!Array.isArray(songs) || !Array.isArray(sessions))
    return res.status(400).json({ error: 'Expected songs and sessions arrays.' });
  try {
    await writeFile(practiceStore, JSON.stringify({ songs, sessions }, null, 2), 'utf8');
    res.json({ ok: true });
  } catch (error) {
    console.error('Could not save practice tracker:', error);
    res.status(500).json({ error: 'Practice data could not be saved.' });
  }
});
const port = process.env.PORT || 3101;
app.listen(port, () => console.log(`Tonewood API listening on ${port}`));
