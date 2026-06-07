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
      
      if (content.includes("'../models/index.js'")) {
        content = content.replace(/'\.\.\/models\/index\.js'/g, "'../shared/models/index.js'");
        changed = true;
      }
      if (content.includes("'../middleware/auth.js'")) {
        // middleware might still be local or shared? 
        // We'll leave middleware alone unless it fails.
      }
      
      if (changed) {
        fs.writeFileSync(fullPath, content);
        console.log('Fixed models import in ' + fullPath);
      }
    }
  });
}

processDir(path.join(__dirname, 'services'));
