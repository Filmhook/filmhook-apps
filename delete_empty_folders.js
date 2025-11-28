const fs = require('fs');
const path = require('path');

// CONFIG: set the root folders where you want to clean empty dirs
const roots = [
  path.resolve('./components'),
];

function deleteEmptyDirs(dir) {
  if (!fs.existsSync(dir)) return false;

  const stat = fs.statSync(dir);
  if (!stat.isDirectory()) return false;

  // Skip node_modules and hidden dirs
  const base = path.basename(dir);
  if (base === 'node_modules' || base.startsWith('.')) return false;

  let files = fs.readdirSync(dir);
  let isEmpty = true;

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const childStat = fs.statSync(fullPath);

    if (childStat.isDirectory()) {
      const childDeleted = deleteEmptyDirs(fullPath);
      // If child directory was not deleted, then this dir is not empty
      if (!childDeleted) isEmpty = false;
    } else {
      // Found a file, so this directory is not empty
      isEmpty = false;
    }
  }

  // Re-read after potential child deletions
  files = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  if (files.length === 0 && isEmpty) {
    console.log('🗑️ Removing empty folder:', dir);
    fs.rmdirSync(dir); // only works on empty dirs [web:53][web:54]
    return true;
  }

  return false;
}

function main() {
  console.log('🚀 Deleting empty folders...\n');
  roots.forEach(root => {
    if (fs.existsSync(root)) {
      console.log('Scanning:', root);
      deleteEmptyDirs(root);
    } else {
      console.log('Skip missing root:', root);
    }
  });
  console.log('\n✅ Done cleaning empty directories.');
}

main();
