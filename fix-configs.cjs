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
      
      // Fix email.js and database.js
      if (content.includes("'../config/email.js'")) {
        content = content.replace(/'\.\.\/config\/email\.js'/g, "'../../shared/config/email.js'");
        changed = true;
      }
      if (content.includes("'../config/database.js'")) {
        content = content.replace(/'\.\.\/config\/database\.js'/g, "'../../shared/config/database.js'");
        changed = true;
      }
      
      if (changed) {
        fs.writeFileSync(fullPath, content);
        console.log('Fixed config imports in ' + fullPath);
      }
    }
  });
}

processDir(path.join(__dirname, 'services'));
