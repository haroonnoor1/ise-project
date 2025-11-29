// Teacher Dashboard Logic

// Check authentication
const currentUser = requireAuth('teacher');
if (currentUser) {
    document.getElementById('teacherName').textContent = currentUser.name;
    document.getElementById('userName').textContent = currentUser.name;
    loadDashboard();
}

// Load dashboard data
function loadDashboard() {
    loadOverview();
    populateCourseDropdowns();
}

// Load overview statistics
function loadOverview() {
    const courses = StorageManager.getTeacherCourses(currentUser.id);
    document.getElementById('totalCourses').textContent = courses.length;
    
    // Count total students across all courses
    let totalStudents = 0;
    courses.forEach(course => {
        totalStudents += course.students.length;
    });
    document.getElementById('totalStudents').textContent = totalStudents;
    
    // Display courses overview
    const coursesOverview = document.getElementById('coursesOverview');
    let html = '<div class="table-container"><table><thead><tr><th>Course Code</th><th>Course Name</th><th>Students</th><th>Total Classes</th></tr></thead><tbody>';
    
    courses.forEach(course => {
        html += `
            <tr>
                <td>${course.id}</td>
                <td>${course.name}</td>
                <td>${course.students.length}</td>
                <td>${course.totalClasses}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    coursesOverview.innerHTML = html;
}

// Populate course dropdowns
function populateCourseDropdowns() {
    const courses = StorageManager.getTeacherCourses(currentUser.id);
    
    const dropdowns = ['attendanceCourse', 'resultsCourse', 'studentsCourse'];
    
    dropdowns.forEach(dropdownId => {
        const dropdown = document.getElementById(dropdownId);
        dropdown.innerHTML = '<option value="">-- Select Course --</option>';
        
        courses.forEach(course => {
            dropdown.innerHTML += `<option value="${course.id}">${course.id} - ${course.name}</option>`;
        });
    });
}

// Show/Hide sections
function showSection(section) {
    document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
    document.querySelectorAll('.nav-menu a').forEach(a => a.classList.remove('active'));
    document.getElementById(section + '-section').classList.remove('hidden');
    event.target.classList.add('active');
}

// Load attendance table
function loadAttendanceTable() {
    const courseId = document.getElementById('attendanceCourse').value;
    
    if (!courseId) {
        document.getElementById('attendanceTable').classList.add('hidden');
        return;
    }
    
    document.getElementById('attendanceTable').classList.remove('hidden');
    
    const students = StorageManager.getCourseStudents(courseId);
    const tbody = document.getElementById('attendanceTableBody');
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const attendance = StorageManager.getStudentAttendance(student.id, courseId);
        
        const present = attendance ? attendance.present : 0;
        const absent = attendance ? attendance.absent : 0;
        const percentage = attendance ? attendance.percentage : 0;
        
        const statusClass = percentage >= 75 ? 'badge-success' : 'badge-danger';
        
        const row = `
            <tr>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${present}</td>
                <td>${absent}</td>
                <td><span class="badge ${statusClass}">${percentage}%</span></td>
                <td>
                    <button class="btn btn-success" onclick="openEditAttendanceModal('${student.id}', '${courseId}', '${student.name}', ${present}, ${absent})">Edit</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// Open edit attendance modal
function openEditAttendanceModal(studentId, courseId, studentName, present, absent) {
    document.getElementById('editStudentId').value = studentId;
    document.getElementById('editCourseId').value = courseId;
    document.getElementById('editStudentName').value = studentName;
    document.getElementById('editPresent').value = present;
    document.getElementById('editAbsent').value = absent;
    
    document.getElementById('editAttendanceModal').classList.remove('hidden');
}

// Close edit attendance modal
function closeEditAttendanceModal() {
    document.getElementById('editAttendanceModal').classList.add('hidden');
}

// Update attendance
function updateAttendance(event) {
    event.preventDefault();
    
    const studentId = document.getElementById('editStudentId').value;
    const courseId = document.getElementById('editCourseId').value;
    const present = parseInt(document.getElementById('editPresent').value);
    const absent = parseInt(document.getElementById('editAbsent').value);
    
    StorageManager.updateAttendance(courseId, studentId, present, absent);
    
    // Check if attendance is below 75%
    const total = present + absent;
    const percentage = (present / total) * 100;
    
    if (percentage < 75) {
        alert(`Warning: Student attendance is ${percentage.toFixed(2)}% which is below 75%!`);
    } else {
        alert('Attendance updated successfully!');
    }
    
    closeEditAttendanceModal();
    loadAttendanceTable();
}

// Load results table
function loadResultsTable() {
    const courseId = document.getElementById('resultsCourse').value;
    
    if (!courseId) {
        document.getElementById('resultsTable').classList.add('hidden');
        return;
    }
    
    document.getElementById('resultsTable').classList.remove('hidden');
    
    const students = StorageManager.getCourseStudents(courseId);
    const tbody = document.getElementById('resultsTableBody');
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const result = StorageManager.getStudentResult(student.id, courseId);
        
        const total = result ? result.total : 'N/A';
        const grade = result ? result.grade : 'N/A';
        
        const row = `
            <tr>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${total}</td>
                <td><span class="badge badge-success">${grade}</span></td>
                <td>
                    <button class="btn btn-success" onclick="openEditResultsModal('${student.id}', '${courseId}', '${student.name}')">Edit</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// Open edit results modal
function openEditResultsModal(studentId, courseId, studentName) {
    const result = StorageManager.getStudentResult(studentId, courseId);
    
    document.getElementById('resultStudentId').value = studentId;
    document.getElementById('resultCourseId').value = courseId;
    document.getElementById('resultStudentName').value = studentName;
    
    if (result) {
        document.getElementById('resultQuizzes').value = result.quizzes.join(',');
        document.getElementById('resultAssignments').value = result.assignments.join(',');
        document.getElementById('resultMidterm').value = result.midterm;
        document.getElementById('resultFinal').value = result.final;
    } else {
        document.getElementById('resultQuizzes').value = '';
        document.getElementById('resultAssignments').value = '';
        document.getElementById('resultMidterm').value = '';
        document.getElementById('resultFinal').value = '';
    }
    
    document.getElementById('editResultsModal').classList.remove('hidden');
}

// Close edit results modal
function closeEditResultsModal() {
    document.getElementById('editResultsModal').classList.add('hidden');
}

// Update results
function updateResults(event) {
    event.preventDefault();
    
    const studentId = document.getElementById('resultStudentId').value;
    const courseId = document.getElementById('resultCourseId').value;
    const quizzesStr = document.getElementById('resultQuizzes').value;
    const assignmentsStr = document.getElementById('resultAssignments').value;
    const midterm = document.getElementById('resultMidterm').value;
    const final = document.getElementById('resultFinal').value;
    
    // Parse comma-separated values
    const quizzes = quizzesStr.split(',').map(q => parseFloat(q.trim())).filter(q => !isNaN(q));
    const assignments = assignmentsStr.split(',').map(a => parseFloat(a.trim())).filter(a => !isNaN(a));
    
    if (quizzes.length === 0 || assignments.length === 0) {
        alert('Please enter valid quiz and assignment marks!');
        return;
    }
    
    const result = StorageManager.updateResult(courseId, studentId, quizzes, assignments, midterm, final);
    
    alert(`Results updated successfully!\nTotal: ${result.total}\nGrade: ${result.grade}`);
    
    closeEditResultsModal();
    loadResultsTable();
}

// Load students table
function loadStudentsTable() {
    const courseId = document.getElementById('studentsCourse').value;
    
    if (!courseId) {
        document.getElementById('studentsTable').classList.add('hidden');
        return;
    }
    
    document.getElementById('studentsTable').classList.remove('hidden');
    
    const students = StorageManager.getCourseStudents(courseId);
    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const row = `
            <tr>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.registrationNo || 'N/A'}</td>
                <td>${student.email}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}