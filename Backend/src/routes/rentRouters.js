import express from "express";
import {
  rentBook,
  returnBook,
  getUserRentedBooks,
  getAllRentRecords
} from "../controllers/rentController.js";
console.log("✅ rentRouters loaded");

const router = express.Router();



router.post("/:id", rentBook);

// RETURN BOOK
router.post("/return/:id", returnBook);

// USER RENTED BOOKS
router.get("/rented-books/:userId", getUserRentedBooks);

// ADMIN RECORDS
router.get("/records", getAllRentRecords);

export default router;
