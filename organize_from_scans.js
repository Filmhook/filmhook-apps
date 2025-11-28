const fs = require('fs');
const path = require('path');

// CONFIG
const config = {
    inputJson: './scan_output.json',       // JSON from scan_files.js
    oldRoot: path.resolve('./components'), // current root
    newRoot: path.resolve('./src'),        // target root
    dryRun: false,                          // set false to actually move
    dryRunOutput: './organize_plan.json',  // where to write the plan when dryRun is true
};

// ---- mapping rules ----
function getTargetSubdir(relativePath) {
    const p = relativePath.replace(/\\/g, '/');

    // Screens groups
    if (p.startsWith('Screens/AllSearchScreen/')) {
        return 'screens/marketplace';
    }
    if (p.startsWith('Screens/AuditionScreen/')) {
        return 'screens/auditions';
    }
    if (p.startsWith('Screens/ChatScreen/')) {
        return 'screens/chat';
    }
    if (p.startsWith('Screens/HomeScreen/')) {
        return 'screens/home';
    }
    if (p.startsWith('Screens/NavigationScreen/')) {
        return 'screens/settings';
    }
    if (p.startsWith('Screens/UserProfileScreen/')) {
        return 'screens/profile';
    }
    if (p.startsWith('Screens/UsersLogState/')) {
        return 'screens/auth';
    }
    if (p.startsWith('Screens/PaymentScreen/')) {
        return 'screens/payments';
    }
    if (p.startsWith('Screens/UsersLogState/Welcome_Page/')) {
        return 'screens/auth';
    }
    if (p.startsWith('Screens/PlusIcon/')) {
        return 'screens/shared';
    }
    if (p === 'Screens/Post.js' || p === 'Screens/PostDetails.js') {
        return 'screens/home';
    }
    if (p === 'Screens/SearchScreen.js') {
        return 'screens/shared';
    }
    if (p === 'Screens/NotificationScreen.js') {
        return 'screens/notifications';
    }
    if (p === 'Screens/tabbar.js' || p === 'Screens/appnavigator.js') {
        return 'navigation';
    }
    if (p === 'Screens/AppearanceMode.jsx' || p === 'Screens/ThemeMode.js') {
        return 'theme';
    }

    // Reusable components & utilities
    if (p.startsWith('reuse_component/')) {
        return 'components/shared';
    }
    if (p.startsWith('api/')) {
        return 'api';
    }
    if (p.startsWith('redux/')) {
        return 'state/redux';
    }
    if (p.startsWith('stores/')) {
        return 'state/zustand';
    }
    if (p.startsWith('theme.js/')) {
        return 'theme';
    }
    if (p.startsWith('theme/')) {
        return 'theme';
    }
    if (p.startsWith('Assets/')) {
        return 'assets';
    }
    if (p.startsWith('utlis/')) {
        return 'utils';
    }

    // Fallback: keep structure under src/legacy
    return 'legacy/' + path.dirname(p);
}

function ensureDir(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
}

function main() {
    console.log('🚀 Organizing files from scan_output.json\n');

    if (!fs.existsSync(config.inputJson)) {
        console.error(`❌ Input JSON not found: ${config.inputJson}`);
        process.exit(1);
    }

    const jsonStr = fs.readFileSync(config.inputJson, 'utf8');
    const data = JSON.parse(jsonStr);

    if (!data.allFiles || !Array.isArray(data.allFiles)) {
        console.error('❌ Invalid JSON format: missing allFiles array');
        process.exit(1);
    }

    console.log(`Total files in JSON: ${data.totalFiles}`);
    console.log(`Old root: ${config.oldRoot}`);
    console.log(`New root: ${config.newRoot}`);
    console.log(`Dry run: ${config.dryRun ? 'ON (no real moves)' : 'OFF (will move files)'}`);
    console.log('');

    const moves = [];
    const missing = [];
    const errors = [];

    for (const file of data.allFiles) {
        const rel = file.relativePath.replace(/\\/g, '/');
        const absOld = path.resolve(config.oldRoot, rel);

        if (!fs.existsSync(absOld)) {
            missing.push(rel);
            continue;
        }

        const subdir = getTargetSubdir(rel);
        const targetDir = path.resolve(config.newRoot, subdir);
        const targetPath = path.join(targetDir, file.fileName);

        moves.push({
            relativePath: rel,
            from: absOld,
            to: targetPath,
            subdir,
        });

        if (config.dryRun) {
            console.log(`📦 Would move: ${rel}`);
            console.log(`      → ${path.relative(process.cwd(), targetPath)}\n`);
        } else {
            try {
                ensureDir(targetDir);
                fs.renameSync(absOld, targetPath);
                console.log(`✅ Moved: ${rel}`);
                console.log(`      → ${path.relative(process.cwd(), targetPath)}\n`);
            } catch (e) {
                console.error(`❌ Error moving ${rel}: ${e.message}`);
                errors.push({ file: rel, error: e.message });
            }
        }
    }

    if (config.dryRun) {
        const plan = {
            totalPlannedMoves: moves.length,
            missingFiles: missing,
            moves,
        };
        fs.writeFileSync(config.dryRunOutput, JSON.stringify(plan, null, 2));
        console.log(`\n📝 Dry-run plan written to: ${path.resolve(config.dryRunOutput)}`);
    }

    console.log('\n===== SUMMARY =====');
    console.log(`Planned moves: ${moves.length}`);
    console.log(`Missing files: ${missing.length}`);
    console.log(`Errors: ${errors.length}`);
    if (config.dryRun) {
        console.log('\n💡 This was a dry run. Set dryRun: false in config to actually move files.');
    }
}

main();
