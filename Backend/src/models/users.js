import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  Name: { type: String, required: true },
  Email: { type: String, unique: true, required: true },
  Password: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  resetOtp: {type: String},
  resetOtpExpiry: {type: Date}

}, { timestamps: true }); 
const user = mongoose.model('User', userSchema);
export default user;

