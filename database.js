import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database file path
const DB_PATH = join(__dirname, 'db.json');

// Helper function to read database
export const readDatabase = () => {
    try {
        const data = fs.readFileSync(DB_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading database:', error.message);
        return [];
    }
};

// Helper function to write to database
export const writeDatabase = (data) => {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error('Error writing to database:', error.message);
        return false;
    }
};

// Generate new ID
export const generateId = (students) => {
    if (students.length === 0) return 1;
    const maxId = Math.max(...students.map(student => student.id));
    return maxId + 1;
};

// Find student by ID
export const findStudentById = (id) => {
    const students = readDatabase();
    return students.find(student => student.id === id);
};