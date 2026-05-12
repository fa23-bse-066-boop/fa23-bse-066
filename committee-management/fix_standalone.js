const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
        } else { 
            if (file.endsWith('.ts')) results.push(file);
        }
    });
    return results;
}

const files = walk('c:/Advance web/Committee System/committee-management/src');

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;

    // Add standalone: false to @Component
    if (content.includes('@Component({')) {
        if (!content.includes('standalone: false') && !content.includes('standalone: true')) {
            content = content.replace(/@Component\(\{([\s\S]*?)\}\)/, (match, p1) => {
                // Determine if we need a comma
                const needsComma = p1.trim().length > 0 && !p1.trim().endsWith(',');
                return `@Component({${p1}${needsComma ? ',' : ''}\n  standalone: false\n})`;
            });
            changed = true;
        }
    }

    // Add standalone: false to @Pipe
    if (content.includes('@Pipe({')) {
        if (!content.includes('standalone: false') && !content.includes('standalone: true')) {
            content = content.replace(/@Pipe\(\{([\s\S]*?)\}\)/, (match, p1) => {
                const needsComma = p1.trim().length > 0 && !p1.trim().endsWith(',');
                return `@Pipe({${p1}${needsComma ? ',' : ''}\n  standalone: false\n})`;
            });
            changed = true;
        }
    }

    if (changed) {
        fs.writeFileSync(file, content, 'utf8');
        console.log('Fixed', file);
    }
});
