// Load transaction data from LocalStorage
let issuedBooks = JSON.parse(localStorage.getItem("issuedBooks")) || [];

// Display Recently Issued Books
function displayRecentBooks() {

    const recentBooks = document.getElementById("recentBooks");

    recentBooks.innerHTML = "";

    // Get latest 5 transactions
    const recentTransactions = [...issuedBooks].reverse().slice(0, 5);

    if (recentTransactions.length === 0) {

        recentBooks.innerHTML = `
            <tr>
                <td colspan="5">No Recent Transactions!</td>
            </tr>
        `;

        return;
    }

    recentTransactions.forEach(issue => {

        const row = document.createElement("tr");

        const values = [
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

        recentBooks.appendChild(row);

    });
}

// Initial Display
displayRecentBooks();

// Load Books and Students
let books = JSON.parse(localStorage.getItem("books")) || [];
let students = JSON.parse(localStorage.getItem("students")) || [];

// Calculate Dashboard Statistics
function updateDashboard() {

    // Total Book Titles
    const totalTitles = books.length;

    // Available Book Copies
    const availableCount = books.reduce((total,book) => {
        return total + Number(book.quantity);
    }, 0);

    // Currently Issued Books
    const issuedCount = issuedBooks.filter(issue =>
        issue.status === "Issued"
    ).length;

    // Total Book Copies
    const totalCopies = availableCount + issuedCount;

    // Total Students
    const totalStudents = students.length;

    // Display Dashboard Values
    document.getElementById("totalBooks").textContent = totalCopies;
    document.getElementById("availableBooks").textContent = availableCount;
    document.getElementById("issuedBooks").textContent = issuedCount;
    document.getElementById("totalStudents").textContent = totalStudents;
}

// Update Dashboard
updateDashboard();