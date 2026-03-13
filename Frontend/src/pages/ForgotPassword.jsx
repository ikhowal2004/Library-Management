import { useState } from "react";
import { sendOtp } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleSendOtp = async () => {
    if (!email) {
      alert("Enter email");
      return;
    }

    const res = await sendOtp(email);
    alert(res.message || "OTP sent");
    navigate("/reset-password", { state: { email } });
  };

  return (
    <div>
      <h2>Forgot Password</h2>

      <input
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <br /><br />
      <br></br>

      <button onClick={handleSendOtp}>
        Send OTP
      </button>
    </div>
  );
}
