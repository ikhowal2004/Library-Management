import {
  Modal,
  Form,
  FormField,
  Input,
  Button,
  SpaceBetween,
  Box
} from "@cloudscape-design/components";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, sendOtp, resetPassword } from "../services/api";

export default function Login() {
  const [otpSuccessVisible, setOtpSuccessVisible] = useState(false);
  const [otpErrorVisible, setOtpErrorVisible] = useState(false);
  const [otpErrorMessage, setOtpErrorMessage] = useState("");
  const [resetSuccessVisible, setResetSuccessVisible] = useState(false);
  const [activeTab, setActiveTab] = useState("login");

  // Password visibility states
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Login states
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup states
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");

  // Reset states
  const [mode, setMode] = useState("login");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const navigate = useNavigate();

  const clearSignupFields = () => {
    setSignupName("");
    setSignupEmail("");
    setSignupPassword("");
    setSignupConfirmPassword("");
  };

  const clearLoginAndResetFields = () => {
    setLoginEmail("");
    setLoginPassword("");
    setOtp("");
    setNewPassword("");
  };

  const clearAllAuthFields = () => {
    clearSignupFields();
    clearLoginAndResetFields();
  };

  const handleSendOtp = async () => {
    try {
      const res = await sendOtp(loginEmail);
      if (res.message?.toLowerCase().includes("otp sent")) {
        setOtpSuccessVisible(true);
        setMode("reset");
      } else {
        setOtpErrorMessage(res.message || "Failed to send OTP");
        setOtpErrorVisible(true);
      }
    } catch (err) {
      setOtpErrorMessage("Server error while sending OTP");
      setOtpErrorVisible(true);
    }
  };

  const handleResetPassword = async () => {
    try {
      const res = await resetPassword({
        email: loginEmail,
        otp,
        newPassword
      });

      if (res.message === "Password reset successful") {
        setResetSuccessVisible(true);
        setMode("login");
        clearAllAuthFields();
      } else {
        setOtpErrorMessage(res.message || "Invalid or expired OTP");
        setOtpErrorVisible(true);
      }
    } catch (err) {
      setOtpErrorMessage("Invalid or expired OTP");
      setOtpErrorVisible(true);
    }
  };

  const handleLogin = async () => {
    try {
      const data = await loginUser({ Email: loginEmail, Password: loginPassword });
      if (data.success) {
        clearLoginAndResetFields(); // Login ke baad fields saaf

        const userRole = data.user.role || data.user.Role || data.role || "student";

        localStorage.setItem("token", data.token);
        localStorage.setItem("role", userRole);
        localStorage.setItem("userId", data.user.id || data.user._id);
        localStorage.setItem("Name", data.user.Name || data.user.name);

        if (userRole === "admin") {
          navigate("/admin");
        } else {
          navigate("/user");
        }
      } else {
        alert(data.message || "Login failed");
      }
    } catch (err) {
      console.error("Login Error:", err);
      alert("Server error while logging in");
    }
  };

  const handleSignup = async () => {
    if (!signupName || !signupEmail || !signupPassword || !signupConfirmPassword) {
      alert("Please fill all fields");
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    if (signupPassword.length < 6) {
      alert("Password must be at least 6 characters long");
      return;
    }

    try {
      const response = await fetch("http://localhost:4000/api/user/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Name: signupName,
          Email: signupEmail,
          Password: signupPassword
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert("✅ Account created successfully! Please login.");
        clearAllAuthFields(); // Signup ke baad sab clear
        setActiveTab("login");
      } else {
        alert(data.message || "Signup failed");
      }
    } catch (err) {
      alert("Server error while signing up");
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'white',
      padding: '16px',
      position: 'relative',
      overflow: 'hidden',
      width: '100vw',
      boxSizing: 'border-box'
    }}>
      {/* Background Decorative Circles */}
      <div style={{
        position: 'absolute',
        width: '450px',
        height: '450px',
        borderRadius: '50%',
        background: 'rgba(255, 255, 255, 0.1)',
        top: '-120px',
        left: '-120px',
        filter: 'blur(80px)'
      }}></div>
      <div style={{
        position: 'absolute',
        width: '380px',
        height: '380px',
        borderRadius: '50%',
        background: 'rgba(255, 255, 255, 0.08)',
        bottom: '-100px',
        right: '-100px',
        filter: 'blur(80px)'
      }}></div>

      <style>{`
        .password-field-wrapper {
          position: relative;
          width: 100%;
        }
        .eye-icon {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          cursor: pointer;
          font-size: 18px;
          user-select: none;
          z-index: 10;
        }
        .modern-button {
          background: linear-gradient(90deg, #667eea 0%, #4facfe 100%) !important;
          border: none !important;
          color: white !important;
          font-weight: 600 !important;
          padding: 12px !important;
          border-radius: 8px !important;
          transition: all 0.3s ease !important;
          width: 100%;
        }
        .modern-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4) !important;
        }
        .tab-button {
          padding: 10px 24px;
          border: none;
          background: transparent;
          color: rgba(255, 255, 255, 0.7);
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          border-bottom: 3px solid transparent;
          transition: all 0.3s ease;
        }
        .tab-button:hover {
          color: white;
        }
        .tab-button.active {
          color: white;
          border-bottom-color: white;
        }
        .required-star {
          color: #dc2626;
          margin-left: 4px;
        }
      `}</style>

      {/* Center Card Container */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        display: 'flex',
        maxWidth: 'min(980px, calc(100vw - 32px))',
        width: '100%',
        background: 'white',
        borderRadius: '20px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        overflow: 'hidden'
      }}>
        {/* Left Side - Welcome Section */}
        <div style={{
          flex: '1',
          background: 'linear-gradient(135deg, #ff9696 0%, #764ba2 100%)',
          padding: '60px 50px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          color: 'white',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            width: '300px',
            height: '300px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.1)',
            top: '-100px',
            right: '-100px',
            filter: 'blur(60px)'
          }}></div>

          <div style={{
            fontSize: '30px',
            marginBottom: '15px',
            animation: 'float 3s ease-in-out infinite'
          }}>
            📚
          </div>

          <h1 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            marginBottom: '15px',
            lineHeight: '1.2'
          }}>
            Library Management System
          </h1>

          <p style={{
            fontSize: '16px',
            opacity: 0.95,
            lineHeight: '1.6',
            marginBottom: '30px'
          }}>
            Manage your entire library collection with ease. Track books, monitor rentals, and engage with members all in one place.
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px',
            marginTop: '10px'
          }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.15)', backdropFilter: 'blur(10px)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.25)', textAlign: 'center' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>📚</div>
              <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '4px' }}>Book Management</div>
              <div style={{ fontSize: '12px', opacity: 0.9 }}>Manage collection</div>
            </div>
            <div style={{ background: 'rgba(255, 255, 255, 0.15)', backdropFilter: 'blur(10px)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.25)', textAlign: 'center' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>👥</div>
              <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '4px' }}>Member Portal</div>
              <div style={{ fontSize: '12px', opacity: 0.9 }}>Track activities</div>
            </div>
            <div style={{ background: 'rgba(255, 255, 255, 0.15)', backdropFilter: 'blur(10px)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.25)', textAlign: 'center' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>📊</div>
              <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '4px' }}>Analytics</div>
              <div style={{ fontSize: '12px', opacity: 0.9 }}>View reports</div>
            </div>
            <div style={{ background: 'rgba(255, 255, 255, 0.15)', backdropFilter: 'blur(10px)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.25)', textAlign: 'center' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔒</div>
              <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '4px' }}>Secure Access</div>
              <div style={{ fontSize: '12px', opacity: 0.9 }}>Protected data</div>
            </div>
          </div>
        </div>

        {/* Right Side - Form Section */}
        <div style={{
          flex: '1',
          padding: '60px 40px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <h2 style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: '#1e293b',
            marginBottom: '10px',
            textAlign: 'center'
          }}>
            {activeTab === "login" ? "Login" : "Sign Up"}
          </h2>

          <div style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '30px',
            borderBottom: '2px solid #e2e8f0'
          }}>
            <button
              className={`tab-button ${activeTab === "login" ? "active" : ""}`}
              onClick={() => setActiveTab("login")}
              style={{
                color: activeTab === "login" ? "#667eea" : "#64748b",
                borderBottomColor: activeTab === "login" ? "#667eea" : "transparent"
              }}
            >
              Login
            </button>
            <button
              className={`tab-button ${activeTab === "signup" ? "active" : ""}`}
              onClick={() => setActiveTab("signup")}
              style={{
                color: activeTab === "signup" ? "#667eea" : "#64748b",
                borderBottomColor: activeTab === "signup" ? "#667eea" : "transparent"
              }}
            >
              Sign Up
            </button>
          </div>

          {/* LOGIN FORM */}
          {activeTab === "login" && mode === "login" && (
            <Form>
              <SpaceBetween size="l">
                <FormField label={<span>Email <span className="required-star">*</span></span>}>
                  <Input
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.detail.value)}
                    placeholder="Email"
                    type="email"
                    required
                  />
                </FormField>

                <FormField label={<span>Password <span className="required-star">*</span></span>}>
                  <div className="password-field-wrapper">
                    <Input
                      type={showLoginPassword ? "text" : "password"}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.detail.value)}
                      placeholder="Password"
                      required
                    />
                    <span
                      className="eye-icon"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                    >
                      {showLoginPassword ? "👁️" : "👁️‍🗨️"}
                    </span>
                  </div>
                </FormField>

                <button className="modern-button" onClick={handleLogin} type="button">
                  Log In
                </button>

                <div style={{ textAlign: 'center' }}>
                  <Button variant="link" onClick={() => setMode("forgot")}>
                    Forgot Password?
                  </Button>
                </div>
              </SpaceBetween>
            </Form>
          )}

          {/* FORGOT PASSWORD */}
          {activeTab === "login" && mode === "forgot" && (
            <Form>
              <SpaceBetween size="l">
                <FormField label={<span>Email <span className="required-star">*</span></span>}>
                  <Input
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.detail.value)}
                    placeholder="Enter registered email"
                    type="email"
                    required
                  />
                </FormField>

                <button className="modern-button" onClick={handleSendOtp} type="button">
                  Send OTP
                </button>

                <div style={{ textAlign: 'center' }}>
                  <Button
                    variant="link"
                    onClick={() => {
                      setMode("login");
                      clearLoginAndResetFields();
                    }}
                  >
                    ← Back to Login
                  </Button>
                </div>
              </SpaceBetween>
            </Form>
          )}

          {/* RESET PASSWORD */}
          {activeTab === "login" && mode === "reset" && (
            <Form>
              <SpaceBetween size="l">
                <FormField label={<span>OTP <span className="required-star">*</span></span>}>
                  <Input
                    value={otp}
                    onChange={(e) => setOtp(e.detail.value)}
                    placeholder="Enter OTP"
                    required
                  />
                </FormField>

                <FormField label={<span>New Password <span className="required-star">*</span></span>}>
                  <div className="password-field-wrapper">
                    <Input
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.detail.value)}
                      placeholder="Enter new password"
                      required
                    />
                    <span
                      className="eye-icon"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? "👁️" : "👁️‍🗨️"}
                    </span>
                  </div>
                </FormField>

                <button className="modern-button" onClick={handleResetPassword} type="button">
                  Reset Password
                </button>

                <div style={{ textAlign: 'center' }}>
                  <Button
                    variant="link"
                    onClick={() => {
                      setMode("login");
                      clearLoginAndResetFields();
                    }}
                  >
                    ← Back to Login
                  </Button>
                </div>
              </SpaceBetween>
            </Form>
          )}

          {/* SIGNUP FORM */}
          {activeTab === "signup" && (
            <Form>
              <SpaceBetween size="l">
                <FormField label={<span>Full Name <span className="required-star">*</span></span>}>
                  <Input
                    value={signupName}
                    onChange={e => setSignupName(e.detail.value)}
                    placeholder="Enter name"
                    required
                  />
                </FormField>

                <FormField label={<span>Email <span className="required-star">*</span></span>}>
                  <Input
                    value={signupEmail}
                    onChange={e => setSignupEmail(e.detail.value)}
                    placeholder="Enter email"
                    type="email"
                    required
                  />
                </FormField>

                <FormField label={<span>Password <span className="required-star">*</span></span>}>
                  <div className="password-field-wrapper">
                    <Input
                      type={showSignupPassword ? "text" : "password"}
                      value={signupPassword}
                      onChange={e => setSignupPassword(e.detail.value)}
                      placeholder="Min 6 characters"
                      required
                    />
                    <span
                      className="eye-icon"
                      onClick={() => setShowSignupPassword(!showSignupPassword)}
                    >
                      {showSignupPassword ? '👁️' : '👁️‍🗨️'}
                    </span>
                  </div>
                </FormField>

                <FormField label={<span>Confirm Password <span className="required-star">*</span></span>}>
                  <div className="password-field-wrapper">
                    <Input
                      type={showSignupConfirmPassword ? "text" : "password"}
                      value={signupConfirmPassword}
                      onChange={e => setSignupConfirmPassword(e.detail.value)}
                      placeholder="Re-enter password"
                      required
                    />
                    <span
                      className="eye-icon"
                      onClick={() => setShowSignupConfirmPassword(!showSignupConfirmPassword)}
                    >
                      {showSignupConfirmPassword ? '👁️' : '👁️‍🗨️'}
                    </span>
                  </div>
                </FormField>

                <button className="modern-button" onClick={handleSignup} type="button">
                  Create Account
                </button>
              </SpaceBetween>
            </Form>
          )}
        </div>
      </div>

      {/* Modals */}
      <Modal
        visible={otpSuccessVisible}
        onDismiss={() => setOtpSuccessVisible(false)}
        header="OTP Sent Successfully ✅"
        footer={
          <Box float="right">
            <Button variant="primary" onClick={() => setOtpSuccessVisible(false)}>
              OK
            </Button>
          </Box>
        }
      >
        <SpaceBetween size="m">
          <Box>We have sent a One-Time Password (OTP) to your registered email.</Box>
          <Box>⏳ OTP is valid for <b>10 minutes</b>. Please check your inbox.</Box>
        </SpaceBetween>
      </Modal>

      <Modal
        visible={otpErrorVisible}
        onDismiss={() => setOtpErrorVisible(false)}
        header="OTP Verification Failed ❌"
        footer={
          <Box float="right">
            <Button variant="primary" onClick={() => setOtpErrorVisible(false)}>
              Try Again
            </Button>
          </Box>
        }
      >
        <Box>{otpErrorMessage || "Invalid or expired OTP. Please try again."}</Box>
      </Modal>

      <Modal
        visible={resetSuccessVisible}
        onDismiss={() => {
          setResetSuccessVisible(false);
          clearAllAuthFields();
        }}
        header="Password Reset Successful ✅"
        footer={
          <Box float="right">
            <Button
              variant="primary"
              onClick={() => {
                setResetSuccessVisible(false);
                clearAllAuthFields();
              }}
            >
              Login
            </Button>
          </Box>
        }
      >
        <SpaceBetween size="m">
          <Box>Your password has been reset successfully.</Box>
          <Box>Please login with your new password.</Box>
        </SpaceBetween>
      </Modal>
    </div>
  );
}