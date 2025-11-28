const fs = require('fs');
const path = require('path');

// CONFIG
const config = {
    // Root folders to scan (adjust to your project)
    roots: [
        path.resolve('./src'),
    ],
    // File extensions to process
    extensions: ['.js'],
    // Dry run: when true, only logs what it *would* rename
    dryRun: false,
    // Optional: where to write a JSON report
    reportFile: './rename_js_to_jsx_report.json',
};

// Heuristic: does this file content look like it contains JSX?
function containsJSX(content) {
    // Very simple, but works well in practice for React codebases [web:63][web:75].
    // - opening or closing tags: <View>, </Text>, <MyComponent ...>
    // - self-closing tags: <Image />
    const jsxPattern = /<([A-Za-z][A-Za-z0-9]*)\b[^>]*>|<\/[A-Za-z][A-Za-z0-9]*>|\/>/;
    return jsxPattern.test(content);
}

function scanDir(root, dir, results) {
    const absDir = path.join(root, dir);
    let entries;
    try {
        entries = fs.readdirSync(absDir, { withFileTypes: true });
    } catch (e) {
        console.error(`❌ Cannot read directory: ${absDir} -> ${e.message}`);
        return;
    }

    for (const entry of entries) {
        const relPath = path.join(dir, entry.name);
        const absPath = path.join(root, relPath);

        if (entry.isDirectory()) {
            if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
            scanDir(root, relPath, results);
        } else if (entry.isFile()) {
            const ext = path.extname(entry.name);
            if (!config.extensions.includes(ext)) continue;

            // Skip files already .jsx
            if (entry.name.endsWith('.jsx')) continue;

            results.push({
                root,
                relPath: relPath.replace(/\\/g, '/'),
                absPath,
            });
        }
    }
}

function main() {
    const candidates = [];
    const renamed = [];
    const skipped = [];
    const errors = [];

    console.log('🚀 Scanning for .js files that contain JSX...\n');
    console.log('Roots:');
    config.roots.forEach(r => console.log('  - ' + r));
    console.log('');

    // Collect .js files
    for (const root of config.roots) {
        if (!fs.existsSync(root)) {
            console.warn(`⚠️  Skipping missing root: ${root}`);
            continue;
        }
        scanDir(root, '.', candidates);
    }

    console.log(`Found ${candidates.length} .js files to inspect.\n`);

    for (const file of candidates) {
        let content;
        try {
            content = fs.readFileSync(file.absPath, 'utf8');
        } catch (e) {
            console.error(`❌ Cannot read file: ${file.absPath} -> ${e.message}`);
            errors.push({ file: file.relPath, error: e.message });
            continue;
        }

        if (!containsJSX(content)) {
            skipped.push(file.relPath);
            continue;
        }

        const newAbsPath = file.absPath.replace(/\.js$/, '.jsx');
        const newRelPath = file.relPath.replace(/\.js$/, '.jsx');

        if (config.dryRun) {
            console.log(`📦 Would rename: ${file.relPath}`);
            console.log(`          ->     ${newRelPath}\n`);
            renamed.push({ from: file.relPath, to: newRelPath });
        } else {
            try {
                fs.renameSync(file.absPath, newAbsPath); // rename/move file [web:30][web:33]
                console.log(`✅ Renamed: ${file.relPath}`);
                console.log(`       ->  ${newRelPath}\n`);
                renamed.push({ from: file.relPath, to: newRelPath });
            } catch (e) {
                console.error(`❌ Error renaming ${file.relPath}: ${e.message}`);
                errors.push({ file: file.relPath, error: e.message });
            }
        }
    }

    // Optional JSON report
    if (config.reportFile) {
        const report = {
            roots: config.roots,
            dryRun: config.dryRun,
            totalInspected: candidates.length,
            renamedCount: renamed.length,
            skippedCount: skipped.length,
            errorsCount: errors.length,
            renamed,
            skipped,
            errors,
        };
        fs.writeFileSync(config.reportFile, JSON.stringify(report, null, 2));
        console.log(`\n📝 Report written to: ${path.resolve(config.reportFile)}`);
    }

    console.log('\n===== SUMMARY =====');
    console.log(`Inspected .js files: ${candidates.length}`);
    console.log(`Files with JSX (renamed or planned): ${renamed.length}`);
    console.log(`Skipped (no JSX): ${skipped.length}`);
    console.log(`Errors: ${errors.length}`);
    if (config.dryRun) {
        console.log('\n💡 Dry run only. Set dryRun: false in config to actually rename files.');
    }
}

main();
