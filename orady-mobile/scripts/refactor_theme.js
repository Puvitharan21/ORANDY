const fs = require('fs');
const path = require('path');

const screensDir = path.join(__dirname, '../src/screens');
const files = fs.readdirSync(screensDir).filter(f => f.endsWith('.js'));

files.forEach(file => {
  const filePath = path.join(screensDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Replace const G = { ... }; with import { G } from '../theme';
  // Note: Some files might already import something else.
  // We'll replace the const G = { ... }; block.
  
  const updatedContent = content.replace(/const G = \{[\s\S]*?\};\n/, "import { G } from '../theme';\n");
  
  if (content !== updatedContent) {
    fs.writeFileSync(filePath, updatedContent, 'utf8');
    console.log(`Updated ${file}`);
  }
});
