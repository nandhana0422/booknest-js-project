
// Get HTML elements
const bookForm = document.getElementById("bookForm");
const bookList = document.getElementById("bookList");

// Get existing books from LocalStorage
let books = JSON.parse(localStorage.getItem("books")) || [];

// Display books in the table
function displayBooks() {

    bookList.innerHTML = "";

    const searchValue = document.getElementById("searchBook").value.toLowerCase().trim();

    const selectedCategory = document.getElementById("filterCategory").value;

    const filteredBooks = books.filter(book => {

        const matchesSearch =
            book.title.toLowerCase().includes(searchValue) ||
            book.author.toLowerCase().includes(searchValue);

        const matchesCategory =
            selectedCategory === "All" ||
            selectedCategory === "" ||
            book.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    if (filteredBooks.length === 0) {

        bookList.innerHTML = `
            <tr>
                <td colspan="7">No Books Found!</td>
            </tr>
        `;

        return;
    }

    filteredBooks.forEach((book, index) => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>BK${String(books.indexOf(book) + 1).padStart(3, "0")}</td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td>${book.isbn}</td>
            <td>${book.quantity}</td>
            <td>
                <button onclick="deleteBook(${book.id})">Delete</button>
            </td>
        `;

        bookList.appendChild(row);
    });
}

// Add a new book
bookForm.addEventListener("submit", function(event) {

    event.preventDefault();

    // Get input values
    const title = document.getElementById("bookTitle").value.trim();
    const author = document.getElementById("authorName").value.trim();
    const category = document.getElementById("category").value;
    const isbn = document.getElementById("isbn").value.trim();
    const quantity = Number(document.getElementById("quantity").value);

    // Create book object
    const newBook = {
        id: Date.now(),
        title: title,
        author: author,
        category: category,
        isbn: isbn,
        quantity: quantity
    };

    // Add book to array
    books.push(newBook);

    // Save books in LocalStorage
    localStorage.setItem("books", JSON.stringify(books));

    // Display updated book list
    displayBooks();

    // Clear form
    bookForm.reset();

    alert("Book added successfully!");
});

// Delete a book
function deleteBook(id) {

    if (confirm("Are you sure you want to delete this book?")) {

        books = books.filter(book => book.id !== id);

        localStorage.setItem("books", JSON.stringify(books));

        displayBooks();
    }
}

// Search books while typing
document.getElementById("searchBook").addEventListener("input", displayBooks);

// Filter books by category
document.getElementById("filterCategory").addEventListener("change", displayBooks);

// Display all books initially
displayBooks();
