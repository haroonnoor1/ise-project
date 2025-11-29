// Student Dashboard Logic

// Check authentication
const currentUser = requireAuth('student');
if (currentUser) {
    document.getElementById('studentName').textContent = currentUser.name;
    document.getElementById('studentReg').textContent = currentUser.registrationNo || '';
    document.getElementById('userName').textContent = currentUser.name;
    loadDashboard();
}

// Load dashboard data
function loadDashboard() {
    loadOverview();
    loadAttendance();
    populateCourseDropdown();
    checkLowAttendance();
}

// Check for low attendance and show alerts
function checkLowAttendance() {
    const courses = StorageManager.getStudentCourses(currentUser.id);
    const alertsSection = document.getElementById('alertsSection');
    alertsSection.innerHTML = '';
    
    let hasLowAttendance = false;
    
    courses.forEach(course => {
        const attendance = StorageManager.getStudentAttendance(currentUser.id, course.id);
        if (attendance && attendance.percentage < 75) {
            hasLowAttendance = true;
            alertsSection.innerHTML += `
                <div class="alert alert-warning">
                    <strong>⚠️ Low Attendance Warning!</strong><br>
                    Your attendance in <strong>${course.id} - ${course.name}</strong> is ${attendance.percentage}% which is below the required 75%.
                </div>
            `;
        }
    });
}

// Load overview statistics
function loadOverview() {
    const courses = StorageManager.getStudentCourses(currentUser.id);
    document.getElementById('totalCourses').textContent = courses.length;
    
    // Calculate average attendance
    let totalPercentage = 0;
    let count = 0;
    
    courses.forEach(course => {
        const attendance = StorageManager.getStudentAttendance(currentUser.id, course.id);
        if (attendance) {
            totalPercentage += attendance.percentage;
            count++;
        }
    });
    
    const avgAttendance = count > 0 ? (totalPercentage / count).toFixed(2) : 0;
    document.getElementById('avgAttendance').textContent = avgAttendance + '%';
    
    // Calculate CGPA from results
    let totalGradePoints = 0;
    let gradeCount = 0;
    
    courses.forEach(course => {
        const result = StorageManager.getStudentResult(currentUser.id, course.id);
        if (result) {
            totalGradePoints += gradeToGPA(result.grade);
            gradeCount++;
        }
    });
    
    const cgpa = gradeCount > 0 ? (totalGradePoints / gradeCount).toFixed(2) : 0;
    document.getElementById('cgpa').textContent = cgpa;
    
    // Display courses overview
    const coursesOverview = document.getElementById('coursesOverview');
    let html = '<div class="table-container"><table><thead><tr><th>Course Code</th><th>Course Name</th><th>Attendance</th><th>Grade</th></tr></thead><tbody>';
    
    courses.forEach(course => {
        const attendance = StorageManager.getStudentAttendance(currentUser.id, course.id);
        const result = StorageManager.getStudentResult(currentUser.id, course.id);
        
        const attPercentage = attendance ? attendance.percentage + '%' : 'N/A';
        const grade = result ? result.grade : 'N/A';
        const attClass = attendance && attendance.percentage >= 75 ? 'badge-success' : 'badge-danger';
        
        html += `
            <tr>
                <td>${course.id}</td>
                <td>${course.name}</td>
                <td><span class="badge ${attClass}">${attPercentage}</span></td>
                <td><span class="badge badge-success">${grade}</span></td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    coursesOverview.innerHTML = html;
}

// Convert grade to GPA
function gradeToGPA(grade) {
    const gradeMap = {
        'A': 4.0,
        'A-': 3.7,
        'B+': 3.3,
        'B': 3.0,
        'B-': 2.7,
        'C+': 2.3,
        'C': 2.0,
        'C-': 1.7,
        'D': 1.0,
        'F': 0.0
    };
    return gradeMap[grade] || 0;
}

// Show/Hide sections
function showSection(section) {
    document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
    document.querySelectorAll('.nav-menu a').forEach(a => a.classList.remove('active'));
    document.getElementById(section + '-section').classList.remove('hidden');
    event.target.classList.add('active');
}

// Load attendance table
function loadAttendance() {
    const courses = StorageManager.getStudentCourses(currentUser.id);
    const tbody = document.getElementById('attendanceTableBody');
    tbody.innerHTML = '';
    
    courses.forEach(course => {
        const attendance = StorageManager.getStudentAttendance(currentUser.id, course.id);
        
        const present = attendance ? attendance.present : 0;
        const absent = attendance ? attendance.absent : 0;
        const total = present + absent;
        const percentage = attendance ? attendance.percentage : 0;
        
        const statusClass = percentage >= 75 ? 'badge-success' : 'badge-danger';
        const status = percentage >= 75 ? 'Good Standing' : 'Below Requirement';
        
        const row = `
            <tr>
                <td>${course.id}</td>
                <td>${course.name}</td>
                <td>${present}</td>
                <td>${absent}</td>
                <td>${total}</td>
                <td><strong>${percentage}%</strong></td>
                <td><span class="badge ${statusClass}">${status}</span></td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// Populate course dropdown for results
function populateCourseDropdown() {
    const courses = StorageManager.getStudentCourses(currentUser.id);
    const dropdown = document.getElementById('resultsCourse');
    
    dropdown.innerHTML = '<option value="">-- Select Course --</option>';
    
    courses.forEach(course => {
        dropdown.innerHTML += `<option value="${course.id}">${course.id} - ${course.name}</option>`;
    });
}

// Load result details
function loadResultDetails() {
    const courseId = document.getElementById('resultsCourse').value;
    
    if (!courseId) {
        document.getElementById('resultDetails').classList.add('hidden');
        return;
    }
    
    const result = StorageManager.getStudentResult(currentUser.id, courseId);
    const course = StorageManager.getCourseById(courseId);
    const resultDetails = document.getElementById('resultDetails');
    
    if (!result) {
        resultDetails.innerHTML = '<div class="alert alert-warning">Results not available for this course yet.</div>';
        resultDetails.classList.remove('hidden');
        return;
    }
    
    // Calculate component totals
    const quizTotal = result.quizzes.reduce((sum, q) => sum + q, 0);
    const assignTotal = result.assignments.reduce((sum, a) => sum + a, 0);
    
    let html = `
        <h3>${course.name} - Detailed Results</h3>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0;">
            <div class="card">
                <h3>Total Marks</h3>
                <p class="value">${result.total}</p>
            </div>
            <div class="card success">
                <h3>Grade</h3>
                <p class="value">${result.grade}</p>
            </div>
            <div class="card primary">
                <h3>GPA</h3>
                <p class="value">${gradeToGPA(result.grade)}</p>
            </div>
        </div>
        
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Assessment Type</th>
                        <th>Individual Marks</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Quizzes</strong></td>
                        <td>${result.quizzes.join(', ')}</td>
                        <td><strong>${quizTotal}</strong></td>
                    </tr>
                    <tr>
                        <td><strong>Assignments</strong></td>
                        <td>${result.assignments.join(', ')}</td>
                        <td><strong>${assignTotal}</strong></td>
                    </tr>
                    <tr>
                        <td><strong>Midterm</strong></td>
                        <td>${result.midterm}</td>
                        <td><strong>${result.midterm}</strong></td>
                    </tr>
                    <tr>
                        <td><strong>Final</strong></td>
                        <td>${result.final}</td>
                        <td><strong>${result.final}</strong></td>
                    </tr>
                    <tr style="background: var(--light-bg);">
                        <td colspan="2"><strong>TOTAL</strong></td>
                        <td><strong>${result.total}</strong></td>
                    </tr>
                </tbody>
            </table>
        </div>
        
        <div style="margin-top: 20px; padding: 15px; background: var(--light-bg); border-radius: 6px;">
            <h4>Grade Breakdown:</h4>
            <p>A: 90+, A-: 85-89, B+: 80-84, B: 75-79, B-: 70-74, C+: 65-69, C: 60-64, C-: 55-59, D: 50-54, F: <50</p>
        </div>
    `;
    
    resultDetails.innerHTML = html;
    resultDetails.classList.remove('hidden');
}