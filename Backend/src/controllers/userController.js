import User from '../models/users.js';
import bcrypt from 'bcrypt';
import {sendEmail} from '../utils/sendEmail.js'
export const signup = async (req, res) => {
  const { Name, Email, Password } = req.body;

  if (!Name || !Email || !Password) {
    return res
      .status(400)
      .json({ message: 'All fields (Name, Email, Password) are required' });
  }

  try {
    const hashed = await bcrypt.hash(Password, 10);
    let role = 'student';

    if (Email.toLowerCase().endsWith('@library.com')) {
      role = 'admin';
    }

    const newUser = await User.create({
      Name,
      Email: Email.toLowerCase(),
      Password: hashed,
      role,
    });

    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    console.error('Signup error:', error);

    if (error.code === 11000) {
      return res.status(400).json({ message: 'User already exists' });
    }

    res.status(500).json({ message: 'Signup failed' });
  }
};
export const login = async (req, res) => {
  const { Email, Password } = req.body;
  if (!Email || !Password) {
    return res.status(400).json({ message: 'Email and Password are required' });
  }

  try {
    const userData = await user.findOne({ Email: Email.toLowerCase() }); 
    console.log('User found in DB:', userData);

    if (!userData) {
      console.log('User not found.');
      return res.status(401).json({ message: 'Invalid Email or Password' });
    }

    const isMatch = await bcrypt.compare(Password, userData.Password);
    console.log('Password match result:', isMatch);

    if (!isMatch) {
      console.log('Password does not match.');
      return res.status(401).json({ message: 'Invalid Email or Password' });
    }

    console.log('Login successful for:', userData.Name);
    return res.status(200).json({
  message: 'Login Successful',
  role: userData.role,
  name: userData.Name,
  userId: userData._id  
});

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error', error });
  }
};
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ Email: email.toLowerCase() });

    if (!user) {
      return res.json({ message: "If email exists, OTP sent" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.resetOtp = otp;
    user.resetOtpExpiry = Date.now() + 10 * 60 * 1000;
    await user.save();

    await sendEmail(
      user.Email,
      "Password Reset OTP",
      `Hello 👋,

Forgot your password? No worries — we've got you covered 😊

Use the OTP below to reset your password for your Library Management System account:


🔐 OTP: ${otp}

⏱️ Valid for 10 minutes  
🔒 For your security, never share this OTP with anyone.

Didn’t request this? Just ignore this email.

Regards,  
📚 Library Management System  
Smart. Secure. Simple.`
    );

    res.json({ message: "OTP sent to email" });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({
      Email: email,
      resetOtp: otp,
      resetOtpExpiry: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    user.Password = await bcrypt.hash(newPassword, 10);
    user.resetOtp = undefined;
    user.resetOtpExpiry = undefined;

    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
