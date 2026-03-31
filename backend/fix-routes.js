import fs from 'fs';
import path from 'path';

const routesDir = path.join(process.cwd(), 'routes');
const files = fs.readdirSync(routesDir).filter(f => f.endsWith('.js'));

for (const file of files) {
  const filePath = path.join(routesDir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Skip if already imported
  if (content.includes('express-async-handler')) {
    continue;
  }

  // Find the last import statement to inject the new import after it
  const importMatch = [...content.matchAll(/import .* from .*;/g)];
  if (importMatch.length > 0) {
    const lastImport = importMatch[importMatch.length - 1];
    const insertPos = lastImport.index + lastImport[0].length;
    content = content.slice(0, insertPos) + '\nimport asyncHandler from "express-async-handler";' + content.slice(insertPos);
  } else {
    content = 'import asyncHandler from "express-async-handler";\n' + content;
  }

  // Replace the router methods
  // Regex matches: router.METHOD( ROUTE_AND_MIDDLEWARE , HANDLER_FUNCTION );
  content = content.replace(/router\.(get|post|put|patch|delete)\(([^)]+?),\s*([a-zA-Z0-9_]+)\s*\);/g, (match, p1, p2, p3) => {
    return `router.${p1}(${p2}, asyncHandler(${p3}));`;
  });

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated ${file}`);
}
