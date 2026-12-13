// Load LocalStorage Data

let students = JSON.parse(localStorage.getItem("students")) || [];

let books = JSON.parse(localStorage.getItem("books")) || [];

let issuedBooks = JSON.parse(localStorage.getItem("issuedBooks")) || [];


// ==================================
// STUDENT LOGIN
// ==================================

const studentLoginForm = document.getElementById("studentLoginForm");

if (studentLoginForm) {

    studentLoginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const studentId = document.getElementById("loginStudentId").value.trim();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();

        const student = students.find(student =>
            student.id.toLowerCase() === studentId.toLowerCase() &&
            student.email.toLowerCase() === email
        );

        const loginMessage = document.getElementById("loginMessage");

        if (!student) {

            loginMessage.textContent = "Invalid Student ID or Email!";

            loginMessage.style.color = "red";

            return;

        }

        sessionStorage.setItem("loggedInStudent", JSON.stringify(student));

        window.location.href = "stu_index.html";

    });

}


// ==================================
// STUDENT DASHBOARD
// ==================================

const welcomeStudent = document.getElementById("welcomeStudent");

if (welcomeStudent) {

    const loggedInStudent = JSON.parse(sessionStorage.getItem("loggedInStudent"));

    if (!loggedInStudent) {

        window.location.href = "stu_login.html";

    } else {

        displayStudentProfile(loggedInStudent);

        displayStudentStatistics(loggedInStudent);

        displayStudentBooks();

        displayMyIssuedBooks(loggedInStudent);

        displayMyHistory(loggedInStudent);

    }

}


// ==================================
// DISPLAY STUDENT PROFILE
// ==================================

function displayStudentProfile(student) {

    document.getElementById("welcomeStudent").textContent = student.name;

    document.getElementById("profileId").textContent = student.id;

    document.getElementById("profileName").textContent = student.name;

    document.getElementById("profileEmail").textContent = student.email;

    document.getElementById("profilePhone").textContent = student.phone;

    document.getElementById("profileDepartment").textContent = student.department;

    document.getElementById("profileYear").textContent = student.year;

}


// ==================================
// CALCULATE OVERDUE DAYS
// ==================================

function getStudentOverdueDays(returnDate) {

    const dueDate = new Date(returnDate + "T00:00:00");

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    return Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));

}


// ==================================
// STUDENT STATISTICS
// ==================================

function displayStudentStatistics(student) {

    const myTransactions = issuedBooks.filter(issue =>
        issue.studentId === student.id
    );

    const currentlyIssued = myTransactions.filter(issue =>
        issue.status === "Issued"
    );

    const returned = myTransactions.filter(issue =>
        issue.status === "Returned"
    );

    const overdue = currentlyIssued.filter(issue =>
        getStudentOverdueDays(issue.returnDate) > 0
    );

    document.getElementById("myIssuedCount").textContent = currentlyIssued.length;

    document.getElementById("myReturnedCount").textContent = returned.length;

    document.getElementById("myOverdueCount").textContent = overdue.length;

}


// ==================================
// BROWSE AVAILABLE BOOKS
// ==================================

function displayStudentBooks() {

    const studentBookList = document.getElementById("studentBookList");

    if (!studentBookList) return;

    studentBookList.innerHTML = "";

    books.forEach(book => {

        const card = document.createElement("div");

        card.classList.add("student-book-card");

        const availability = Number(book.quantity) > 0
            ? `<p class="book-available">Available: ${book.quantity}</p>`
            : `<p class="book-unavailable">Currently Unavailable</p>`;

        card.innerHTML = `
            <h3>${escapeHTML(book.title)}</h3>

            <p><strong>Author:</strong> ${escapeHTML(book.author)}</p>

            <p><strong>Category:</strong> ${escapeHTML(book.category)}</p>

            <p><strong>ISBN:</strong> ${escapeHTML(book.isbn)}</p>

            ${availability}
        `;

        studentBookList.appendChild(card);

    });

}


// ==================================
// SEARCH BOOKS
// ==================================

const studentBookSearch = document.getElementById("studentBookSearch");

if (studentBookSearch) {

    studentBookSearch.addEventListener("input", function() {

        const searchValue = this.value.toLowerCase().trim();

        const filteredBooks = books.filter(book =>
            book.title.toLowerCase().includes(searchValue) ||
            book.author.toLowerCase().includes(searchValue)
        );

        const studentBookList = document.getElementById("studentBookList");

        studentBookList.innerHTML = "";

        if (filteredBooks.length === 0) {

            studentBookList.innerHTML = "<p>No Books Found!</p>";

            return;

        }

        filteredBooks.forEach(book => {

            const card = document.createElement("div");

            card.classList.add("student-book-card");

            card.innerHTML = `
                <h3>${escapeHTML(book.title)}</h3>
                <p><strong>Author:</strong> ${escapeHTML(book.author)}</p>
                <p><strong>Category:</strong> ${escapeHTML(book.category)}</p>
                <p><strong>ISBN:</strong> ${escapeHTML(book.isbn)}</p>
                <p class="${Number(book.quantity) > 0 ? 'book-available' : 'book-unavailable'}">
                    ${Number(book.quantity) > 0
                        ? "Available: " + book.quantity
                        : "Currently Unavailable"}
                </p>
            `;

            studentBookList.appendChild(card);

        });

    });

}


// ==================================
// DISPLAY MY ISSUED BOOKS
// ==================================

function displayMyIssuedBooks(student) {

    const myIssuedBookList = document.getElementById("myIssuedBookList");

    const myBooks = issuedBooks.filter(issue =>
        issue.studentId === student.id &&
        issue.status === "Issued"
    );

    myIssuedBookList.innerHTML = "";

    if (myBooks.length === 0) {

        myIssuedBookList.innerHTML = `
            <tr>
                <td colspan="4">You have no currently issued books.</td>
            </tr>
        `;

        return;

    }

    myBooks.forEach(issue => {

        const row = document.createElement("tr");

        const overdueDays = getStudentOverdueDays(issue.returnDate);

        let status = "Issued";

        if (overdueDays > 0) {

            status = `Overdue (${overdueDays} Days)`;

        }

        const values = [
            issue.bookTitle,
            issue.issueDate,
            issue.returnDate,
            status
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        myIssuedBookList.appendChild(row);

    });

}


// ==================================
// BORROWING HISTORY
// ==================================

function displayMyHistory(student) {

    const myHistoryList = document.getElementById("myHistoryList");

    const myTransactions = issuedBooks.filter(issue =>
        issue.studentId === student.id
    );

    myHistoryList.innerHTML = "";

    if (myTransactions.length === 0) {

        myHistoryList.innerHTML = `
            <tr>
                <td colspan="5">No Borrowing History Found!</td>
            </tr>
        `;

        return;

    }

    myTransactions.forEach(issue => {

        const row = document.createElement("tr");

        const values = [
            issue.id,
            issue.bookTitle,
            issue.issueDate,
            issue.returnDate,
            issue.status
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        myHistoryList.appendChild(row);

    });

}


// ==================================
// NAVIGATION BETWEEN SECTIONS
// ==================================

const studentNavLinks = document.querySelectorAll(".student-nav-link");

studentNavLinks.forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        const targetId = this.getAttribute("href").substring(1);

        document.querySelectorAll(".student-section").forEach(section => {

            section.style.display = "none";

        });

        document.getElementById(targetId).style.display = "block";

        studentNavLinks.forEach(nav => {

            nav.classList.remove("active");

        });

        this.classList.add("active");

    });

});


// ==================================
// LOGOUT
// ==================================

const studentLogout = document.getElementById("studentLogout");

if (studentLogout) {

    studentLogout.addEventListener("click", function() {

        if (confirm("Are you sure you want to logout?")) {

            sessionStorage.removeItem("loggedInStudent");

            window.location.href = "student-login.html";

        }

    });

}


// ==================================
// SAFE HTML DISPLAY
// ==================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}