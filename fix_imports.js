const fs = require('fs');
const path = require('path');

const fixImportsAndMissing = (filePath) => {
    let content = fs.readFileSync(filePath, 'utf-8');
    let original = content;

    const hasS = /\bs\(/g.test(content);
    const hasVs = /\bvs\(/g.test(content);
    const hasMs = /\bms\(/g.test(content);
    const hasMvs = /\bmvs\(/g.test(content);

    const needsImport = hasS || hasVs || hasMs || hasMvs;

    if (needsImport && !content.includes('import { s, vs, ms, mvs } from')) {
        // If there's an existing partial import
        if (content.includes('responsive.utils')) {
            content = content.replace(/import\s+\{.*\}\s+from\s+['"](?:@\/|\.\.\/|\.\/)[^'"]*responsive\.utils['"];?/, "import { s, vs, ms, mvs } from '@/utils/responsive.utils';");
        } else {
            // Find last import
            const matches = [...content.matchAll(/^import.*?(?:\n|;)/gm)];
            if (matches.length > 0) {
                const lastMatch = matches[matches.length - 1];
                const insertIndex = lastMatch.index + lastMatch[0].length;
                content = content.slice(0, insertIndex) + "\nimport { s, vs, ms, mvs } from '@/utils/responsive.utils';\n" + content.slice(insertIndex);
            } else {
                content = "import { s, vs, ms, mvs } from '@/utils/responsive.utils';\n" + content;
            }
        }
    }

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf-8');
        console.log(`Updated imports in ${filePath}`);
    }
}

const findTsx = (dir) => {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
        const p = path.join(dir, file);
        if (fs.statSync(p).isDirectory()) {
            findTsx(p);
        } else if (p.endsWith('.tsx') || p.endsWith('.ts')) {
            fixImportsAndMissing(p);
        }
    });
}

const dirs = [
    path.join(__dirname, 'src/screens/auth'),
    path.join(__dirname, 'src/screens/main')
];

dirs.forEach(d => {
    if (fs.existsSync(d)) findTsx(d);
});
