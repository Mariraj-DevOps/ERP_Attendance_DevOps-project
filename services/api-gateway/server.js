import express from 'express';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { PORTS } from '../shared/config/ports.js';

dotenv.config({ path: '../../.env' });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());

// Serve uploads statically
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

// Health check for gateway
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'api-gateway' });
});

// Setup proxy rules
const proxies = {
  // Auth Service
  '/api/auth': `http://localhost:${PORTS.AUTH_SERVICE}`,
  '/api/settings': `http://localhost:${PORTS.AUTH_SERVICE}`,
  
  // User Service
  '/api/users': `http://localhost:${PORTS.USER_SERVICE}`,
  '/api/admin': `http://localhost:${PORTS.USER_SERVICE}`,
  
  // Academic Service
  '/api/academic': `http://localhost:${PORTS.ACADEMIC_SERVICE}`,
  '/api/attendance': `http://localhost:${PORTS.ACADEMIC_SERVICE}`,
  '/api/classes': `http://localhost:${PORTS.ACADEMIC_SERVICE}`,
  '/api/departments': `http://localhost:${PORTS.ACADEMIC_SERVICE}`,
  
  // Communication Service
  '/api/communication': `http://localhost:${PORTS.COMMUNICATION_SERVICE}`,
  '/api/messages': `http://localhost:${PORTS.COMMUNICATION_SERVICE}`,
  '/api/staff-messages': `http://localhost:${PORTS.COMMUNICATION_SERVICE}`,
  
  // Analytics Service
  '/api/analytics': `http://localhost:${PORTS.ANALYTICS_SERVICE}`
};

for (const [routePath, target] of Object.entries(proxies)) {
  app.use(routePath, createProxyMiddleware({
    target,
    changeOrigin: true
    // Removed pathRewrite so the microservices receive the full path
  }));
}

const PORT = process.env.PORT || PORTS.API_GATEWAY;

app.listen(PORT, () => {
  console.log(`API Gateway is running on port ${PORT}`);
});
