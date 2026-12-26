// Test dotenv loading
const path = require('path');
require('dotenv').config({ path: path.join(path.dirname(process.argv[1] || __dirname), '../.env') });
console.log('Testing dotenv from script location...');
console.log('Script dir:', process.argv[1] || __dirname);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD);
console.log('DB_USER:', process.env.DB_USER);
