const fs = require('fs');
const path = require('path');

const directories = [
  'academic-service',
  'analytics-service',
  'api-gateway',
  'auth-service',
  'communication-service',
  'user-service'
];

directories.forEach(dir => {
  const filePath = path.join(__dirname, 'services', dir, 'server.js');
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Clean up the top __dirname block
    content = content.replace("const __dirname = path.dirname(fileURLToPath(import.meta.url));\ndotenv.config({ path: path.join(__dirname, '../../.env') });", "dotenv.config({ path: '../../.env' });");
    
    fs.writeFileSync(filePath, content);
    console.log('Fixed ' + filePath);
  }
});
