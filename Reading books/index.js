import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import axios from "axios";

const app = express();
const port = 3000;
app.set("view engine", "ejs");
const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "book_world",
  password: "Jas@23sep",
  port: 5432,
});
db.connect();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

// Display all books
/*app.get("/", async (req, res) => {
    const result = await db.query(
    "SELECT * FROM books ORDER BY rating DESC"
    );

    res.render("index.ejs", {
        books: result.rows,
    });
});*/
app.get("/", async (req, res) => {

    const sort = req.query.sort || "rating";

    let orderBy = "rating DESC NULLS LAST";

    if (sort === "date") {
        orderBy = "date_read DESC NULLS LAST";
    } 
    else if (sort === "title") {
        orderBy = "title ASC";
    }

    try {
        const result = await db.query(
            `SELECT * FROM books ORDER BY ${orderBy}`
        );

        res.render("index.ejs", {
            books: result.rows,
            sort: sort
        });

    } catch (error) {
        console.log(error);
        res.status(500).send("Error loading books");
    }
});

// Display Add Book form
app.get("/add", (req, res) => {
    res.render("add.ejs");
});
app.post("/add", async (req, res) => {
    try {
        const { title, author, rating, review, date_read } = req.body;

        const response = await axios.get(
            `https://openlibrary.org/search.json?title=${encodeURIComponent(title)}`
        );

        const book = response.data.docs[0];

        let coverUrl = null;

        if (book && book.cover_i) {
            coverUrl = `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`;
        }

        await db.query(
            `INSERT INTO books (title, author, rating, review, date_read, cover_url)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [title, author, rating || null, review, date_read || null, coverUrl]
        );

        res.redirect("/");

    } catch (error) {
        console.log(error);
        res.status(500).send("Something went wrong while adding the book.");
    }
});

// Save submitted book
/*app.post("/add", async (req, res) => {
    const { title, author, rating, review, date_read } = req.body;

    const response = await axios.get(
        `https://openlibrary.org/search.json?title=${title}`
    );

    const book = response.data.docs[0];

    let coverUrl = null;

    if (book && book.cover_i) {
        coverUrl = `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`;
    }

    await db.query(
        `INSERT INTO books (title, author, rating, review, date_read, cover_url)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [title, author, rating || null, review, date_read || null, coverUrl]
    );

    res.redirect("/");
});*/
app.post("/delete", async (req, res) => {
    try {
        const id = req.body.id;

        await db.query(
            "DELETE FROM books WHERE id = $1",
            [id]
        );

        res.redirect("/");

    } catch (error) {
        console.log(error);
        res.status(500).send("Error deleting book");
    }
});
/*app.post("/delete", async (req, res) => {

    const id = req.body.id;

    await db.query(
        "DELETE FROM books WHERE id = $1",
        [id]
    );

    res.redirect("/");
});
app.get("/edit/:id", async (req, res) => {

    const id = req.params.id;

    const result = await db.query(
        "SELECT * FROM books WHERE id = $1",
        [id]
    );

    const book = result.rows[0];

    res.render("edit.ejs", {
        book: book
    });
});*/
app.post("/edit/:id", async (req, res) => {
    try {
        const id = req.params.id;

        const { title, author, rating, review, date_read } = req.body;

        await db.query(
            `UPDATE books
             SET title = $1, author = $2, rating = $3,
                 review = $4, date_read = $5
             WHERE id = $6`,
            [title, author, rating || null, review, date_read || null, id]
        );

        res.redirect("/");

    } catch (error) {
        console.log(error);
        res.status(500).send("Error updating book");
    }
});
app.post("/edit/:id", async (req, res) => {

    const id = req.params.id;

    const { title, author, rating, review, date_read } = req.body;

    await db.query(
        `UPDATE books
         SET title = $1, author = $2, rating = $3,
             review = $4, date_read = $5
         WHERE id = $6`,
        [title, author, rating || null, review, date_read || null, id]
    );

    res.redirect("/");
});
app.listen(port,()=>{
    console.log(`Server running on port ${port}`);
});
