const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (file !== 'node_modules' && file !== 'shared') {
        processDir(fullPath);
      }
    } else if (fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let changed = false;
      
      if (content.includes("'../middleware/auth.js'")) {
        content = content.replace(/'\.\.\/middleware\/auth\.js'/g, "'../../shared/middleware/auth.js'");
        changed = true;
      }
      
      if (changed) {
        fs.writeFileSync(fullPath, content);
        console.log('Fixed auth import in ' + fullPath);
      }
    }
  });
}

processDir(path.join(__dirname, 'services'));
