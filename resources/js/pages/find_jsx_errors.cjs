const fs = require('fs');
const path = require('path');

function getFiles(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.resolve(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(getFiles(file));
        } else if (file.endsWith('.tsx')) {
            results.push(file);
        }
    });
    return results;
}

const files = getFiles('./resources/js/pages');

files.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    // Regex to find return ( ... </div> followed by a camelCase tag
    // This is a heuristic for detecting sibling root elements
    const match = content.match(/return\s*\(\s*(\r?\n\s+)?(<div|<main|<section|<motion\.div)[\s\S]+?<\/div>\s*<[A-Z]/);
    if (match) {
        // Double check if it's already wrapped in a fragment
        if (!match[0].includes('<>') && !match[0].includes('<React.Fragment') && !match[0].includes('<Fragment')) {
            console.log(file);
        }
    }
});
