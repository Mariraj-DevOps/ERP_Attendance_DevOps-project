import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PORTS } from '../shared/config/ports.js';

dotenv.config({ path: '../../.env' });

const app = express();
app.use(cors());
app.use(express.json());

// Import routes dynamically or explicitly depending on service
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const routesPath = path.join(__dirname, 'routes');

if (fs.existsSync(routesPath)) {
  const routeFiles = fs.readdirSync(routesPath).filter(file => file.endsWith('.js'));
  for (const file of routeFiles) {
    const routeModule = await import(`./routes/${file}`);
    // Assuming each route file exports a router as default
    // Or you can map it to specific endpoints based on filenames
    const routePrefix = file === 'index.js' ? '/' : `/api/${file.replace('.js', '')}`;
    if (routeModule.default) {
      app.use(routePrefix, routeModule.default);
    }
  }
}

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'communication-service' });
});

const PORT = process.env.PORT || PORTS.COMMUNICATION_SERVICE;

app.listen(PORT, () => {
  console.log(`communication-service is running on port ${PORT}`);
});
