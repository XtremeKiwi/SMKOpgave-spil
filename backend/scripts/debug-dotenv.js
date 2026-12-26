// Debug dotenv file reading
const fs = require('fs');
const path = require('path');

const scriptPath = process.argv[1] || __dirname;
const envPath = path.join(path.dirname(scriptPath), '../.env');

console.log('Looking for .env at:', envPath);

try {
    const content = fs.readFileSync(envPath, 'utf8');
    console.log('SUCCESS! Content:');
    console.log(content);
    
    // Parse it manually
    const lines = content.split('\n').filter(line => line.trim() && !line.startsWith('#'));
    lines.forEach(line => {
        const [key, ...valueParts] = line.split('=');
        const value = valueParts.join('=').trim();
        console.log(`${key}=${value}`);
    });
} catch (err) {
    console.error('ERROR:', err.message);
}
