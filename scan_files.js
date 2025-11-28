const fs = require('fs');
const path = require('path');

// Usage:
// 1. Save this file as scan_files.js in your project root
// 2. Edit config.directories to include all folders you want to scan
// 3. Run: node scan_files.js
// 4. It will create scan_output.json with all .js/.jsx files it found

const config = {
  // Relative to project root; you can add as many as you want
  directories: [
    './components',
    // './another/path',
  ],
  // Extensions to include
  extensions: ['.js', '.jsx'],
  // Output file path (relative to project root)
  outputFile: './scan_output.json',
};

function isWantedExtension(fileName) {
  const ext = path.extname(fileName);
  return config.extensions.includes(ext);
}

function scanDir(rootDir, dir, results) {
  const absDir = path.join(rootDir, dir);
  let entries;
  try {
    entries = fs.readdirSync(absDir, { withFileTypes: true });
  } catch (e) {
    console.error(`❌ Cannot read directory: ${absDir} -> ${e.message}`);
    return;
  }

  for (const entry of entries) {
    const relPath = path.join(dir, entry.name);
    const absPath = path.join(rootDir, relPath);

    if (entry.isDirectory()) {
      // Skip node_modules and hidden dirs
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      scanDir(rootDir, relPath, results);
    } else if (entry.isFile() && isWantedExtension(entry.name)) {
      results.push({
        fileName: entry.name,
        baseName: path.basename(entry.name, path.extname(entry.name)),
        fullPath: absPath,
        relativePath: relPath.replace(/\\/g, '/'),
        root: rootDir,
      });
    }
  }
}

function main() {
  const projectRoot = process.cwd();
  const allFiles = [];

  console.log('🚀 Scanning for .js and .jsx files...');
  console.log(`Project root: ${projectRoot}`);
  console.log('Directories to scan:');
  config.directories.forEach(d => console.log('  - ' + d));
  console.log('');

  for (const relDir of config.directories) {
    const absDir = path.resolve(projectRoot, relDir);
    if (!fs.existsSync(absDir)) {
      console.warn(`⚠️  Skipping missing directory: ${absDir}`);
      continue;
    }

    console.log(`📂 Scanning: ${absDir}`);
    scanDir(absDir, '.', allFiles);
  }

  // Group by containing folder for readability
  const byDirectory = {};
  for (const f of allFiles) {
    const dir = path.dirname(f.relativePath) === '.' ? './' : path.dirname(f.relativePath);
    if (!byDirectory[dir]) byDirectory[dir] = [];
    byDirectory[dir].push(f);
  }

  const output = {
    totalFiles: allFiles.length,
    directoriesScanned: config.directories,
    byDirectory,
    allFiles,
  };

  fs.writeFileSync(config.outputFile, JSON.stringify(output, null, 2));

  console.log('\n✅ Done.');
  console.log(`Total .js/.jsx files: ${allFiles.length}`);
  console.log(`Output written to: ${path.resolve(config.outputFile)}`);
}

main();
