import book from "../models/books.js";
import Rent from "../models/rent.js";
import User from "../models/users.js";

/* =========================
   RENT BOOK
========================= */
export const rentBook = async (req, res) => {
  try {
    const { id } = req.params;       // bookId
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "No user found in DB" });
    }

    const bookInstance = await book.findById(id);
    if (!bookInstance || bookInstance.availableCopies < 1) {
      return res.status(404).json({ message: "Book not available" });
    }

    // Prevent duplicate active rent
    const alreadyRented = await Rent.findOne({
      userId,
      bookId: id,
      returned: false
    });

    if (alreadyRented) {
      return res
        .status(400)
        .json({ message: "You have already rented this book" });
    }

    // 🔥 SET RETURN DATE PROPERLY
    const rentDate = new Date();
    const returnDate = new Date();
    returnDate.setDate(rentDate.getDate() + 30); // 30 days

   await Rent.create({
  userId,
  bookId: id,
  bookTitle: bookInstance.title,  
  rentDate,
  returnDate,
  fine: 0,
  returned: false
});


    // Update available copies
    bookInstance.availableCopies -= 1;
    await bookInstance.save();

    return res.status(200).json({ message: "Book rented successfully" });
  } catch (err) {
    console.error("❌ Error in rentBook:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   RETURN BOOK
========================= */
export const returnBook = async (req, res) => {
  try {
    const { id: rentId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const rentRecord = await Rent.findOne({
      _id: rentId,
      userId,
    });

    if (!rentRecord) {
      return res.status(404).json({ message: "Rent record not found" });
    }

    if (rentRecord.returned) {
      return res.status(400).json({ message: "Book already returned" });
    }

    rentRecord.returned = true;
    await rentRecord.save();

    const bookInstance = await book.findById(rentRecord.bookId);
    if (bookInstance) {
      bookInstance.availableCopies += 1;
      await bookInstance.save();
    }

    res.status(200).json({ message: "Book returned successfully" });
  } catch (err) {
    console.error("❌ Error returning book:", err);
    res.status(500).json({ message: "Failed to return book" });
  }
};

export const getUserRentedBooks = async (req, res) => {
  try {
    const { userId } = req.params;

    const records = await Rent.find({
      userId,
      returned: false
    }).populate("bookId");

    res.status(200).json(records);
  } catch (error) {
    console.error("Error fetching rented books:", error);
    res.status(500).json({ message: "Failed to fetch rented books" });
  }
};

/* =========================
   ADMIN – ALL RENT RECORDS
========================= */
export const getAllRentRecords = async (req, res) => {
  try {
    const rentRecords = await Rent.find()
      .populate("userId", "Name"); // 👈 MUST populate Name

    res.status(200).json(
      rentRecords.map(r => ({
        _id: r._id,
        userId: r.userId,               // 👈 KEEP FULL userId OBJECT
        userName: r.userId?.Name ?? "Unknown User",
        bookTitle: r.bookTitle,
        rentDate: r.rentDate,
        returnDate: r.returnDate,
        returned: r.returned
      }))
    );
  } catch (err) {
    console.error("❌ Error fetching rent records:", err);
    res.status(500).json({ message: "Failed to fetch rent records" });
  }
};



