// Load data from LocalStorage
let books = JSON.parse(localStorage.getItem("books")) || [];
let students = JSON.parse(localStorage.getItem("students")) || [];
let issuedBooks = JSON.parse(localStorage.getItem("issuedBooks")) || [];

// HTML Elements
const issueForm = document.getElementById("issueForm");
const studentSelect = document.getElementById("studentSelect");
const bookSelect = document.getElementById("bookSelect");
const issuedBookList = document.getElementById("issuedBookList");
const searchIssue = document.getElementById("searchIssue");

// Save issued records
function saveIssuedBooks() {
    localStorage.setItem("issuedBooks", JSON.stringify(issuedBooks));
}

// Save updated book quantities
function saveBooks() {
    localStorage.setItem("books", JSON.stringify(books));
}

// Generate Issue ID
function generateIssueId() {
    let highestId = 0;

    issuedBooks.forEach(issue => {
        let number = parseInt(issue.id.replace("ISS", ""));
        if (number > highestId) {
            highestId = number;
        }
    });

    return "ISS" + String(highestId + 1).padStart(3, "0");
}

// Load Students into Dropdown
function loadStudents() {
    studentSelect.innerHTML = `<option value="">Choose Student</option>`;

    students.forEach(student => {
        const option = document.createElement("option");

        option.value = student.id;
        option.textContent = `${student.id} - ${student.name}`;

        studentSelect.appendChild(option);
    });
}

// Load Available Books into Dropdown
function loadBooks() {
    bookSelect.innerHTML = `<option value="">Choose Book</option>`;

    books.forEach(book => {
        if (Number(book.quantity) > 0) {
            const option = document.createElement("option");

            option.value = book.id;
            option.textContent = `${book.title} - ${book.quantity} Available`;

            bookSelect.appendChild(option);
        }
    });
}

// Issue Book
issueForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const studentId = studentSelect.value;
    const bookId = Number(bookSelect.value);
    const issueDate = document.getElementById("issueDate").value;
    const returnDate = document.getElementById("returnDate").value;

    const student = students.find(student => student.id === studentId);
    const book = books.find(book => book.id === bookId);

    if (!student || !book) {
        alert("Please select a valid student and book.");
        return;
    }

    if (Number(book.quantity) <= 0) {
        alert("This book is currently unavailable.");
        return;
    }

    if (returnDate < issueDate) {
        alert("Return date cannot be earlier than issue date.");
        return;
    }

    const newIssue = {
        id: generateIssueId(),
        bookId: book.id,
        bookTitle: book.title,
        studentId: student.id,
        studentName: student.name,
        issueDate: issueDate,
        returnDate: returnDate,
        status: "Issued"
    };

    issuedBooks.push(newIssue);

    // Reduce available quantity
    book.quantity = Number(book.quantity) - 1;

    saveIssuedBooks();
    saveBooks();

    issueForm.reset();

    displayIssuedBooks();
    loadBooks();

    alert("Book issued successfully!");
});

// Display Issued Books
function displayIssuedBooks() {

    issuedBookList.innerHTML = "";

    const searchValue = searchIssue.value.toLowerCase().trim();

    const filteredIssues = issuedBooks.filter(issue => {

        return issue.status === "Issued" && (
            issue.bookTitle.toLowerCase().includes(searchValue) ||
            issue.studentName.toLowerCase().includes(searchValue)
        );
    });

    if (filteredIssues.length === 0) {
        issuedBookList.innerHTML = `
            <tr>
                <td colspan="7">No Issued Books Found!</td>
            </tr>
        `;
        return;
    }

    filteredIssues.forEach(issue => {

        const row = document.createElement("tr");

        const values = [
            issue.id,
            issue.bookTitle,
            issue.studentName,
            issue.issueDate,
            issue.returnDate,
            issue.status
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const returnButton = document.createElement("button");
        returnButton.textContent = "Return";
        returnButton.type = "button";

        returnButton.onclick = () => returnBook(issue.id);

        actionCell.appendChild(returnButton);
        row.appendChild(actionCell);

        issuedBookList.appendChild(row);
    });
}

// Return Book
function returnBook(issueId) {

    if (!confirm("Are you sure you want to return this book?")) {
        return;
    }

    const issue = issuedBooks.find(issue => issue.id === issueId);

    if (!issue || issue.status !== "Issued") {
        return;
    }

    issue.status = "Returned";

    // Increase book quantity
    const book = books.find(book => book.id === issue.bookId);

    if (book) {
        book.quantity = Number(book.quantity) + 1;
    }

    saveIssuedBooks();
    saveBooks();

    displayIssuedBooks();
    loadBooks();

    alert("Book returned successfully!");
}

// Search Issued Books
searchIssue.addEventListener("input", displayIssuedBooks);

// Initial Loading
loadStudents();
loadBooks();
displayIssuedBooks();