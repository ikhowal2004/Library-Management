import mongoose from "mongoose";

const rentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  bookId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "book",
    required: true,
  },

  bookTitle: {               
    type: String,
    required: true,
  },

  rentDate: {
    type: Date,
    default: Date.now,
  },

  returnDate: {
    type: Date,
    required: true,
  },

  fine: {
    type: Number,
    default: 0,
  },

  returned: {
    type: Boolean,
    default: false,
  },
});

const Rent = mongoose.model("Rent", rentSchema);
export default Rent;
