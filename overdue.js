// Load Books and Issued Transactions from LocalStorage

let books = JSON.parse(localStorage.getItem("books")) || [];

let issuedBooks = JSON.parse(localStorage.getItem("issuedBooks")) || [];


// Get HTML Elements

const overdueBookList = document.getElementById("overdueBookList");

const searchOverdue = document.getElementById("searchOverdue");

const overdueCount = document.getElementById("overdueCount");

const overdueStudents = document.getElementById("overdueStudents");


// Get Today's Date

function getToday() {

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    return today;

}


// Calculate Overdue Days

function calculateOverdueDays(returnDate) {

    const dueDate = new Date(returnDate + "T00:00:00");

    const today = getToday();

    const difference = today - dueDate;

    return Math.floor(difference / (1000 * 60 * 60 * 24));

}


// Get Overdue Transactions

function getOverdueTransactions() {

    return issuedBooks.filter(issue => {

        return issue.status === "Issued" &&
               calculateOverdueDays(issue.returnDate) > 0;

    });

}


// Update Summary Cards

function updateOverdueSummary() {

    const overdueTransactions = getOverdueTransactions();

    const totalOverdue = overdueTransactions.length;

    const uniqueStudents = new Set(
        overdueTransactions.map(issue => issue.studentId)
    );

    overdueCount.textContent = totalOverdue;

    overdueStudents.textContent = uniqueStudents.size;

}


// Display Overdue Books

function displayOverdueBooks() {

    overdueBookList.innerHTML = "";

    const searchValue = searchOverdue.value.toLowerCase().trim();

    const overdueTransactions = getOverdueTransactions();

    const filteredOverdue = overdueTransactions.filter(issue => {

        return issue.bookTitle.toLowerCase().includes(searchValue) ||
               issue.studentName.toLowerCase().includes(searchValue);

    });


    if (filteredOverdue.length === 0) {

        overdueBookList.innerHTML = `
            <tr>
                <td colspan="7">No Overdue Books Found!</td>
            </tr>
        `;

        return;

    }


    // Display oldest overdue transactions first

    filteredOverdue.sort((a, b) => {

        return new Date(a.returnDate) - new Date(b.returnDate);

    });


    filteredOverdue.forEach(issue => {

        const row = document.createElement("tr");

        const overdueDays = calculateOverdueDays(issue.returnDate);

        const values = [
            issue.id,
            issue.bookTitle,
            issue.studentName,
            issue.issueDate,
            issue.returnDate
        ];


        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });


        // Overdue Days

        const daysCell = document.createElement("td");

        daysCell.textContent = overdueDays + " Days";

        daysCell.classList.add("overdue-days");

        row.appendChild(daysCell);


        // Return Button

        const actionCell = document.createElement("td");

        const returnButton = document.createElement("button");

        returnButton.textContent = "Return";

        returnButton.type = "button";

        returnButton.onclick = function() {

            returnOverdueBook(issue.id);

        };

        actionCell.appendChild(returnButton);

        row.appendChild(actionCell);


        overdueBookList.appendChild(row);

    });

}


// Return Overdue Book

function returnOverdueBook(issueId) {

    const confirmReturn = confirm(
        "Are you sure you want to return this overdue book?"
    );

    if (!confirmReturn) {
        return;
    }


    const issue = issuedBooks.find(issue => issue.id === issueId);

    if (!issue || issue.status !== "Issued") {
        return;
    }


    // Update Transaction Status

    issue.status = "Returned";


    // Increase Available Book Quantity

    const book = books.find(book => book.id === issue.bookId);

    if (book) {

        book.quantity = Number(book.quantity) + 1;

    }


    // Save Updated Data

    localStorage.setItem("issuedBooks", JSON.stringify(issuedBooks));

    localStorage.setItem("books", JSON.stringify(books));


    // Refresh Page Data

    updateOverdueSummary();

    displayOverdueBooks();


    alert("Overdue book returned successfully!");

}


// Search Functionality

searchOverdue.addEventListener("input", displayOverdueBooks);


// Initial Display

updateOverdueSummary();

displayOverdueBooks();