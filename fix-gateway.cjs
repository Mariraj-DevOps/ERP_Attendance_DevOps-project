const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'services/api-gateway/server.js');
let content = fs.readFileSync(file, 'utf8');

content = content.replace("dotenv.config({ path: '../../.env' });", "dotenv.config({ path: '../../.env' });\n\nconst __filename = fileURLToPath(import.meta.url);\nconst __dirname = path.dirname(__filename);");

// Replace all \ with 
content = content.replace(/\\\/g, '\');

// Replace [\^\\] with [\^\\] to avoid path variable shadowing
content = content.replace(/const \[path, target\]/g, 'const [routePath, target]');
content = content.replace(/\[\\^\\\\\]/g, '[^]');

fs.writeFileSync(file, content);
console.log('Fixed api-gateway server.js');
