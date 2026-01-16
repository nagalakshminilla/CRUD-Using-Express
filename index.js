import express from 'express';
import {
    readDatabase,
    writeDatabase,
    generateId,
    findStudentById
} from './database.js';

// Initialize Express app
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Welcome Route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to Student Management System API',
        endpoints: {
            GET: '/students - Get all students',
            GET_ONE: '/students/:id - Get single student',
            POST: '/students - Add new student',
            PUT: '/students/:id - Update student',
            DELETE: '/students/:id - Delete student'
        }
    });
});

// 1. GET /students - Get all students
app.get('/students', (req, res) => {
    try {
        const students = readDatabase();
        
        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No students found in database'
            });
        }
        
        res.status(200).json({
            success: true,
            count: students.length,
            data: students
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching students',
            error: error.message
        });
    }
});

// 1.1 GET /students/:id - Get single student
app.get('/students/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid ID format. ID must be a number.'
            });
        }
        
        const student = findStudentById(id);
        
        if (!student) {
            return res.status(404).json({
                success: false,
                message: `Student with ID ${id} not found`
            });
        }
        
        res.status(200).json({
            success: true,
            data: student
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching student',
            error: error.message
        });
    }
});

// 2. POST /students - Add new student
app.post('/students', (req, res) => {
    try {
        const { name, course, year } = req.body;
        
        // Validation
        if (!name || !course || !year) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, course, and year'
            });
        }
        
        if (typeof year !== 'number' || year < 1 || year > 4) {
            return res.status(400).json({
                success: false,
                message: 'Year must be a number between 1 and 4'
            });
        }
        
        // Read current students
        const students = readDatabase();
        
        // Create new student object
        const newStudent = {
            id: generateId(students),
            name: name.trim(),
            course: course.trim(),
            year: parseInt(year)
        };
        
        // Add to database
        students.push(newStudent);
        
        // Save to file
        const writeSuccess = writeDatabase(students);
        
        if (!writeSuccess) {
            return res.status(500).json({
                success: false,
                message: 'Failed to save student to database'
            });
        }
        
        res.status(201).json({
            success: true,
            message: 'Student added successfully',
            data: newStudent
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error adding student',
            error: error.message
        });
    }
});

// 3. PUT /students/:id - Update student
app.put('/students/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const updates = req.body;
        
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid ID format'
            });
        }
        
        // Read current students
        const students = readDatabase();
        
        // Find student index
        const studentIndex = students.findIndex(student => student.id === id);
        
        if (studentIndex === -1) {
            return res.status(404).json({
                success: false,
                message: `Student with ID ${id} not found`
            });
        }
        
        // Get current student
        const currentStudent = students[studentIndex];
        
        // Validate updates
        const validUpdates = {};
        
        if (updates.name && typeof updates.name === 'string') {
            validUpdates.name = updates.name.trim();
        }
        
        if (updates.course && typeof updates.course === 'string') {
            validUpdates.course = updates.course.trim();
        }
        
        if (updates.year && typeof updates.year === 'number' && updates.year >= 1 && updates.year <= 4) {
            validUpdates.year = updates.year;
        }
        
        // Check if any valid updates were provided
        if (Object.keys(validUpdates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid updates provided',
                validFields: ['name (string)', 'course (string)', 'year (number 1-4)']
            });
        }
        
        // Update student
        const updatedStudent = {
            ...currentStudent,
            ...validUpdates
        };
        
        students[studentIndex] = updatedStudent;
        
        // Save to database
        const writeSuccess = writeDatabase(students);
        
        if (!writeSuccess) {
            return res.status(500).json({
                success: false,
                message: 'Failed to update student in database'
            });
        }
        
        res.status(200).json({
            success: true,
            message: 'Student updated successfully',
            data: updatedStudent
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating student',
            error: error.message
        });
    }
});

// 4. DELETE /students/:id - Delete student
app.delete('/students/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid ID format'
            });
        }
        
        // Read current students
        const students = readDatabase();
        
        // Find student index
        const studentIndex = students.findIndex(student => student.id === id);
        
        if (studentIndex === -1) {
            return res.status(404).json({
                success: false,
                message: `Student with ID ${id} not found`
            });
        }
        
        // Remove student
        const deletedStudent = students.splice(studentIndex, 1)[0];
        
        // Save to database
        const writeSuccess = writeDatabase(students);
        
        if (!writeSuccess) {
            return res.status(500).json({
                success: false,
                message: 'Failed to delete student from database'
            });
        }
        
        res.status(200).json({
            success: true,
            message: 'Student deleted successfully',
            data: deletedStudent
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting student',
            error: error.message
        });
    }
});

// 404 Handler for undefined routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
    console.log('📚 Student Management System API');
    console.log('=================================');
    console.log('Available endpoints:');
    console.log(`  GET    http://localhost:${PORT}/students`);
    console.log(`  POST   http://localhost:${PORT}/students`);
    console.log(`  PUT    http://localhost:${PORT}/students/:id`);
    console.log(`  DELETE http://localhost:${PORT}/students/:id`);
    console.log('\nUse Postman to test all CRUD operations');
});