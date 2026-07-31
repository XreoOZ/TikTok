const fs = require('fs');
const lines = fs.readFileSync('input.js', 'utf8').split('\n');

const start = lines.findIndex(l => l.includes('const btnAuto ='));
console.log('Start:', start);

let end = start;
while(end < lines.length && !lines[end].includes('document.getElementById("btn-reset")')) {
    end++;
}
console.log('End:', end);

if (start > -1 && end > start) {
    const newLines = [...lines.slice(0, start), '  // btnAuto removed per user request', ...lines.slice(end)];
    fs.writeFileSync('input.js', newLines.join('\n'));
    console.log('Successfully removed btnAuto logic.');
} else {
    console.log('Could not find bounds.');
}
