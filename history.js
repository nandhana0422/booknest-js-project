// Load transaction data from LocalStorage
let issuedBooks = JSON.parse(localStorage.getItem("issuedBooks")) || [];

// HTML Elements
const transactionList = document.getElementById("transactionList");
const searchTransaction = document.getElementById("searchTransaction");
const filterStatus = document.getElementById("filterStatus");

// Summary Elements
const totalTransactions = document.getElementById("totalTransactions");
const currentlyIssued = document.getElementById("currentlyIssued");
const returnedBooks = document.getElementById("returnedBooks");


// Update Transaction Summary
function updateSummary() {

    const total = issuedBooks.length;

    const issued = issuedBooks.filter(issue =>
        issue.status === "Issued"
    ).length;

    const returned = issuedBooks.filter(issue =>
        issue.status === "Returned"
    ).length;

    totalTransactions.textContent = total;
    currentlyIssued.textContent = issued;
    returnedBooks.textContent = returned;
}


// Display Transactions
function displayTransactions() {

    transactionList.innerHTML = "";

    const searchValue = searchTransaction.value.toLowerCase().trim();
    const selectedStatus = filterStatus.value;

    const filteredTransactions = issuedBooks.filter(issue => {

        const matchesSearch =
            issue.bookTitle.toLowerCase().includes(searchValue) ||
            issue.studentName.toLowerCase().includes(searchValue);

        const matchesStatus =
            selectedStatus === "All" ||
            issue.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    if (filteredTransactions.length === 0) {

        transactionList.innerHTML = `
            <tr>
                <td colspan="6">No Transactions Found!</td>
            </tr>
        `;

        return;
    }

    filteredTransactions.forEach(issue => {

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

        transactionList.appendChild(row);

    });
}


// Search Transactions
searchTransaction.addEventListener("input", displayTransactions);


// Filter Transactions
filterStatus.addEventListener("change", displayTransactions);


// Initial Loading
updateSummary();
displayTransactions();