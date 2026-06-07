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
      
      // If it's a file inside a subdirectory of a service (like routes/something.js)
      // the relative path to shared is ../../shared
      // If it's in the root of a service (like server.js), it's ../shared
      // In the previous script I replaced '../models/index.js' with '../shared/models/index.js'.
      // If the file is in routes/, it should be '../../shared/models/index.js'
      
      if (fullPath.includes('routes') || fullPath.includes('middleware') || fullPath.includes('config')) {
        if (content.includes("'../shared/models/index.js'")) {
          content = content.replace(/'\.\.\/shared\/models\/index\.js'/g, "'../../shared/models/index.js'");
          changed = true;
        }
        if (content.includes("'../models/index.js'")) {
          content = content.replace(/'\.\.\/models\/index\.js'/g, "'../../shared/models/index.js'");
          changed = true;
        }
      }
      
      if (changed) {
        fs.writeFileSync(fullPath, content);
        console.log('Fixed models import in ' + fullPath);
      }
    }
  });
}

processDir(path.join(__dirname, 'services'));
