const fs = require('fs');
const path = require('path');

const applyResponsive = (filePath) => {
    let content = fs.readFileSync(filePath, 'utf-8');
    let original = content;

    const scaleProps = ['width', 'borderRadius', 'paddingHorizontal', 'marginHorizontal', 'left', 'right', 'padding', 'margin'];
    const vScaleProps = ['height', 'paddingVertical', 'marginVertical', 'top', 'bottom', 'marginTop', 'marginBottom', 'paddingTop', 'paddingBottom'];
    const mScaleProps = ['fontSize', 'lineHeight'];

    let changed = false;

    scaleProps.forEach(prop => {
        const regex = new RegExp(`(${prop}\\s*:\\s*)([0-9]+)(?!\\s*[0-9A-Za-z_(\\.])`, 'g');
        content = content.replace(regex, (match, p1, p2) => {
            if (p2 === '0' || p2 === '1') return match;
            changed = true;
            return `${p1}s(${p2})`;
        });
    });

    vScaleProps.forEach(prop => {
        const regex = new RegExp(`(${prop}\\s*:\\s*)([0-9]+)(?!\\s*[0-9A-Za-z_(\\.])`, 'g');
        content = content.replace(regex, (match, p1, p2) => {
            if (p2 === '0' || p2 === '1') return match;
            changed = true;
            return `${p1}vs(${p2})`;
        });
    });

    mScaleProps.forEach(prop => {
        const regex = new RegExp(`(${prop}\\s*:\\s*)([0-9]+)(?!\\s*[0-9A-Za-z_(\\.])`, 'g');
        content = content.replace(regex, (match, p1, p2) => {
            if (p2 === '0' || p2 === '1') return match;
            changed = true;
            return `${p1}ms(${p2})`;
        });
    });

    if (changed) {
        if (content.includes('responsive.utils')) {
            // Replace existing import
            content = content.replace(/import\s+\{[^}]+\}\s+from\s+['"](?:@\/|\.\.\/|\.\/|)[^'"]*responsive\.utils['"];?/, "import { s, vs, ms, mvs } from '@/utils/responsive.utils';");
        } else {
            content = `import { s, vs, ms, mvs } from '@/utils/responsive.utils';\n` + content;
        }
    }

    if (changed && content !== original) {
        fs.writeFileSync(filePath, content, 'utf-8');
        console.log(`Updated ${filePath}`);
    }
}

const findTsx = (dir) => {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
        const p = path.join(dir, file);
        if (fs.statSync(p).isDirectory()) {
            findTsx(p);
        } else if (p.endsWith('.tsx') || p.endsWith('.ts')) {
            applyResponsive(p);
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
