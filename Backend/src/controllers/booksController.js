import book from '../models/books.js';
import rent from '../models/rent.js'; 

export const addBook = async (req, res) => {
    const { title, author, publishedDate, genre, availableCopies, totalCopies, image } = req.body;
    const books = await book.create({
        title, author, publishedDate, genre, availableCopies, totalCopies, image
    });
    res.json(books);
}

export const findBooks = async (req, res) => {
    try {
        const books = await book.find();
        const booksWithRent = await Promise.all(
            books.map(async (b) => {
                const rentRecord = await rent.findOne({ bookId: b._id });

                return {
                    ...b.toObject(),
                    returnDate: rentRecord ? rentRecord.returnDate : null,
                    fine: rentRecord ? rentRecord.fine : 0
                };
            })
        );
        res.json(booksWithRent);
    } catch (err) {
        console.error("❌ Error fetching books:", err.message);
        res.status(500).json({ message: "Failed to fetch books" });
    }
};
