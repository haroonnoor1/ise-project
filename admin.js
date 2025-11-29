// Admin Dashboard Logic

// Check authentication
const currentUser = requireAuth('admin');
if (currentUser) {
    document.getElementById('adminName').textContent = currentUser.name;
    document.getElementById('userName').textContent = currentUser.name;
    loadDashboard();
}

// Load dashboard data
function loadDashboard() {
    loadOverview();
    loadCourses();
    loadUsers();
}

// Load overview statistics
function loadOverview() {
    const courses = StorageManager.getCourses();
    const users = StorageManager.getUsers();
    
    const students = users.filter(u => u.role === 'student');
    const teachers = users.filter(u => u.role === 'teacher');

    document.getElementById('totalCourses').textContent = courses.length;
    document.getElementById('totalStudents').textContent = students.length;
    document.getElementById('totalTeachers').textContent = teachers.length;
}

// Show/Hide sections
function showSection(section) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
    
    // Remove active class from all nav items
    document.querySelectorAll('.nav-menu a').forEach(a => a.classList.remove('active'));
    
    // Show selected section
    document.getElementById(section + '-section').classList.remove('hidden');
    
    // Add active class to clicked nav item
    event.target.classList.add('active');
}

// Load and display courses
function loadCourses() {
    const courses = StorageManager.getCourses();
    const coursesList = document.getElementById('coursesList');
    
    if (courses.length === 0) {
        coursesList.innerHTML = '<p>No courses available.</p>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Course Code</th>
                    <th>Course Name</th>
                    <th>Teacher</th>
                    <th>Students</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    courses.forEach(course => {
        const teacher = StorageManager.getUserById(course.teacher);
        const teacherName = teacher ? teacher.name : 'Not Assigned';
        
        html += `
            <tr>
                <td>${course.id}</td>
                <td>${course.name}</td>
                <td>${teacherName}</td>
                <td>${course.students.length}</td>
                <td>
                    <button class="btn btn-danger" onclick="removeCourse('${course.id}')">Remove</button>
                </td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    `;

    coursesList.innerHTML = html;
    
    // Populate teacher dropdown for add course form
    populateTeacherDropdown();
}

// Populate teacher dropdown
function populateTeacherDropdown() {
    const users = StorageManager.getUsers();
    const teachers = users.filter(u => u.role === 'teacher');
    const dropdown = document.getElementById('courseTeacher');
    
    dropdown.innerHTML = '<option value="">-- Select Teacher --</option>';
    
    teachers.forEach(teacher => {
        dropdown.innerHTML += `<option value="${teacher.id}">${teacher.name}</option>`;
    });
}

// Show add course form
function showAddCourseForm() {
    document.getElementById('addCourseForm').classList.remove('hidden');
}

// Hide add course form
function hideAddCourseForm() {
    document.getElementById('addCourseForm').classList.add('hidden');
    document.getElementById('courseCode').value = '';
    document.getElementById('courseName').value = '';
    document.getElementById('courseTeacher').value = '';
    document.getElementById('totalClasses').value = '30';
}

// Add new course
function addCourse(event) {
    event.preventDefault();
    
    const courseCode = document.getElementById('courseCode').value.trim();
    const courseName = document.getElementById('courseName').value.trim();
    const teacher = document.getElementById('courseTeacher').value;
    const totalClasses = parseInt(document.getElementById('totalClasses').value);

    // Check if course code already exists
    const existingCourse = StorageManager.getCourseById(courseCode);
    if (existingCourse) {
        alert('Course code already exists!');
        return;
    }

    const newCourse = {
        id: courseCode,
        name: courseName,
        teacher: teacher,
        students: [],
        totalClasses: totalClasses
    };

    StorageManager.addCourse(newCourse);
    
    alert('Course added successfully!');
    hideAddCourseForm();
    loadCourses();
    loadOverview();
}

// Remove course
function removeCourse(courseId) {
    if (confirm(`Are you sure you want to remove course ${courseId}?`)) {
        StorageManager.removeCourse(courseId);
        alert('Course removed successfully!');
        loadCourses();
        loadOverview();
    }
}

// Load and display users
function loadUsers() {
    const users = StorageManager.getUsers();
    const tbody = document.getElementById('usersTableBody');
    
    tbody.innerHTML = '';
    
    users.forEach(user => {
        const row = `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td><span class="badge badge-success">${user.role.toUpperCase()}</span></td>
                <td>${user.email}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// Generate reports
function generateReport() {
    const reportType = document.getElementById('reportType').value;
    const reportContent = document.getElementById('reportContent');
    
    if (!reportType) {
        reportContent.innerHTML = '';
        return;
    }

    let html = '';

    switch(reportType) {
        case 'attendance':
            html = generateAttendanceReport();
            break;
        case 'results':
            html = generateResultsReport();
            break;
        case 'courses':
            html = generateCoursesReport();
            break;
    }

    reportContent.innerHTML = html;
}

// Generate attendance report
function generateAttendanceReport() {
    const attendance = StorageManager.getAttendance();
    
    let html = `
        <h3>Attendance Summary Report</h3>
        <table>
            <thead>
                <tr>
                    <th>Course</th>
                    <th>Student ID</th>
                    <th>Student Name</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>Percentage</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
    `;

    attendance.forEach(record => {
        const student = StorageManager.getUserById(record.studentId);
        const course = StorageManager.getCourseById(record.courseId);
        const status = record.percentage >= 75 ? 'Good' : 'Low';
        const badgeClass = record.percentage >= 75 ? 'badge-success' : 'badge-danger';

        html += `
            <tr>
                <td>${course ? course.id : 'N/A'}</td>
                <td>${record.studentId}</td>
                <td>${student ? student.name : 'N/A'}</td>
                <td>${record.present}</td>
                <td>${record.absent}</td>
                <td>${record.percentage}%</td>
                <td><span class="badge ${badgeClass}">${status}</span></td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    `;

    return html;
}

// Generate results report
function generateResultsReport() {
    const results = StorageManager.getResults();
    
    let html = `
        <h3>Results Summary Report</h3>
        <table>
            <thead>
                <tr>
                    <th>Course</th>
                    <th>Student ID</th>
                    <th>Student Name</th>
                    <th>Total Marks</th>
                    <th>Grade</th>
                </tr>
            </thead>
            <tbody>
    `;

    results.forEach(record => {
        const student = StorageManager.getUserById(record.studentId);
        const course = StorageManager.getCourseById(record.courseId);

        html += `
            <tr>
                <td>${course ? course.id : 'N/A'}</td>
                <td>${record.studentId}</td>
                <td>${student ? student.name : 'N/A'}</td>
                <td>${record.total}</td>
                <td><span class="badge badge-success">${record.grade}</span></td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    `;

    return html;
}

// Generate courses report
function generateCoursesReport() {
    const courses = StorageManager.getCourses();
    
    let html = `
        <h3>Courses Overview Report</h3>
        <table>
            <thead>
                <tr>
                    <th>Course Code</th>
                    <th>Course Name</th>
                    <th>Teacher</th>
                    <th>Total Students</th>
                    <th>Total Classes</th>
                </tr>
            </thead>
            <tbody>
    `;

    courses.forEach(course => {
        const teacher = StorageManager.getUserById(course.teacher);

        html += `
            <tr>
                <td>${course.id}</td>
                <td>${course.name}</td>
                <td>${teacher ? teacher.name : 'Not Assigned'}</td>
                <td>${course.students.length}</td>
                <td>${course.totalClasses}</td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    `;

    return html;
}