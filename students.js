let students = JSON.parse(localStorage.getItem("students")) || [];
let editingStudentId = null;

// HTML Elements
const studentForm = document.getElementById("studentForm");
const studentList = document.getElementById("studentList");
const searchStudent = document.getElementById("searchStudent");
const filterDepartment = document.getElementById("filterDepartment");

// Save students to LocalStorage
function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

// Generate Student ID
function generateStudentId() {
    let highestId = 0;

    students.forEach(student => {
        let number = parseInt(student.id.replace("STU", ""));
        if (number > highestId) {
            highestId = number;
        }
    });

    return "STU" + String(highestId + 1).padStart(3, "0");
}

// Register or Update Student
studentForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const isEditing = editingStudentId !== null;

    const name = document.getElementById("studentName").value.trim();
    const email = document.getElementById("studentEmail").value.trim();
    const phone = document.getElementById("studentPhone").value.trim();
    const department = document.getElementById("department").value;
    const year = document.getElementById("studentYear").value;

    if (editingStudentId) {

        students = students.map(student => {
            if (student.id === editingStudentId) {
                return {
                    ...student,
                    name,
                    email,
                    phone,
                    department,
                    year
                };
            }

            return student;
        });

        editingStudentId = null;
        studentForm.querySelector("button[type='submit']").textContent = "Register Student";

    } else {

        const newStudent = {
            id: generateStudentId(),
            name,
            email,
            phone,
            department,
            year
        };

        students.push(newStudent);
    }

    saveStudents();
    displayStudents();
    studentForm.reset();
    alert(isEditing ? "Student updated successfully!" : "Student registered successfully!")
});

// Display Students
function displayStudents() {

    studentList.innerHTML = "";

    const searchValue = searchStudent.value.toLowerCase().trim();
    const selectedDepartment = filterDepartment.value;

    const filteredStudents = students.filter(student => {

        const matchesSearch =
            student.name.toLowerCase().includes(searchValue) ||
            student.email.toLowerCase().includes(searchValue);

        const matchesDepartment =
            selectedDepartment === "All" ||
            selectedDepartment === "" ||
            student.department === selectedDepartment;

        return matchesSearch && matchesDepartment;
    });

    if (filteredStudents.length === 0) {
        studentList.innerHTML = `
            <tr>
                <td colspan="7">No Students Found!</td>
            </tr>
        `;
        return;
    }

    filteredStudents.forEach(student => {

        const row = document.createElement("tr");

        const values = [
            student.id,
            student.name,
            student.email,
            student.phone,
            student.department,
            student.year
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";
        editButton.onclick = () => editStudent(student.id);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.onclick = () => deleteStudent(student.id);

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        studentList.appendChild(row);
    });
}

// Edit Student
function editStudent(id) {

    const student = students.find(student => student.id === id);

    if (!student) return;

    document.getElementById("studentName").value = student.name;
    document.getElementById("studentEmail").value = student.email;
    document.getElementById("studentPhone").value = student.phone;
    document.getElementById("department").value = student.department;
    document.getElementById("studentYear").value = student.year;

    editingStudentId = id;

    studentForm.querySelector("button[type='submit']").textContent = "Update Student";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Delete Student
function deleteStudent(id) {

    if (confirm("Are you sure you want to delete this student?")) {

        students = students.filter(student => student.id !== id);

        saveStudents();
        displayStudents();
    }
}

// Search Students
searchStudent.addEventListener("input", displayStudents);

// Filter by Department
filterDepartment.addEventListener("change", displayStudents);

// Initial Display
displayStudents();