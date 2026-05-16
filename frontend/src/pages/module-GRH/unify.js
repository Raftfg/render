const fs = require('fs');
const path = require('path');

const directoryPath = 'C:\\Users\\HP\\Music\\Nouveau dossier\\MedKey_2\\frontend\\src\\pages\\module-GRH';

function processDirectory(dirPath) {
    const files = fs.readdirSync(dirPath);

    files.forEach(file => {
        const fullPath = path.join(dirPath, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDirectory(fullPath);
        } else if (fullPath.endsWith('.vue')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let originalContent = content;

            // 1. Unify headers
            const h3Regex = /<h3[^>]*class="card-title text-white[^>]*>[\s\S]*?(?=>)>/g;
            content = content.replace(h3Regex, (match) => {
                return `<h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">`;
            });
            
            const h3ExactRegex = /<h3\s+class="card-title text-white[^>]*>[\s\S]*?(?=>)>/g;
            content = content.replace(h3ExactRegex, (match) => {
                return `<h3 class="card-title text-white rounded p-2 mb-3 text-center" style="background-color: #011c61; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-transform: none;">`;
            });

            // 2. Unify buttons
            content = content.replace(/btn-medpay-green-small/g, '');
            content = content.replace(/btn-medpay-green/g, '');
            // Clean up multiple spaces in class
            content = content.replace(/class="btn btn-primary  mr-2"/g, 'class="btn btn-primary mr-2"');
            content = content.replace(/class="btn btn-success  mr-2"/g, 'class="btn btn-success mr-2"');
            content = content.replace(/class="btn btn-primary  "/g, 'class="btn btn-primary"');
            
            if (content !== originalContent) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated: ${fullPath}`);
            }
        }
    });
}

processDirectory(directoryPath);
console.log("Done.");
