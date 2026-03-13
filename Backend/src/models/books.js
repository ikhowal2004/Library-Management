import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  publishedDate: { type: Date, required: true },
  genre: { type: String, required: true },
  availableCopies: { type: Number, default: 0 },
  totalCopies: { type: Number, default: 0 },
  image: { type: String }
});

const book = mongoose.model("book", bookSchema);
export default book;
