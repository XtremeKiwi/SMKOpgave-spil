// Test dotenv loading
require('dotenv').config({ path: __dirname + '/../backend/.env' });
console.log('Testing dotenv from script location...');
console.log('DB_PASSWORD:', process.env.DB_PASSWORD);
console.log('DB_USER:', process.env.DB_USER);
