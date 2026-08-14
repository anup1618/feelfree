import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Serve static files from the 'site' directory
app.use(express.static(join(__dirname, 'site')));

// Fallback to index.html for SPA-like behavior
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'site', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  🎬 Feel Free Streaming Platform`);
  console.log(`  ────────────────────────────────`);
  console.log(`  Local:   http://localhost:${PORT}`);
  console.log(`  Network: http://<your-ip>:${PORT}\n`);
});
