const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// 6-Digit OTP Email Helper via Brevo HTTP API (Works seamlessly on Render)
const sendVerificationEmail = async (email, name, otp) => {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": process.env.BREVO_API_KEY,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: "EduAI Workspace",
        email: process.env.EMAIL_USER,
      },
      to: [
        {
          email: email,
          name: name,
        },
      ],
      subject: `${otp} is your EduAI verification code`,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
          <h2 style="color: #4f46e5; margin-bottom: 8px;">🧠 EduAI Verification</h2>
          <p style="color: #374151; font-size: 15px;">Hi <strong>${name}</strong>,</p>
          <p style="color: #374151; font-size: 15px;">Use the 6-digit OTP below to verify your email address and activate your workspace:</p>
          <div style="background: #f3f4f6; padding: 16px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #111827;">${otp}</span>
          </div>
          <p style="color: #6b7280; font-size: 13px;">This code is valid for <strong>10 minutes</strong>. If you didn't request this, you can safely ignore this email.</p>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(`Brevo API Error: ${errorData}`);
  }
};

// 1. Register Route (Sends OTP)
router.post("/register", async (req, res) => {
  try {
    let { name, email, password } = req.body;

    name = typeof name === "string" ? name.trim() : "";
    email = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required.",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    const [existingUsers] = await db.query(
      "SELECT id, is_verified FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    const passwordHash = await bcrypt.hash(password, 12);

    if (existingUsers.length > 0) {
      if (existingUsers[0].is_verified) {
        return res.status(409).json({
          success: false,
          message: "Email is already registered. Please login.",
        });
      }

      await db.query(
        "UPDATE users SET name = ?, password = ?, verification_otp = ?, otp_expires_at = ? WHERE email = ?",
        [name, passwordHash, otp, otpExpiresAt, email]
      );
    } else {
      await db.query(
        "INSERT INTO users (name, email, password, is_verified, verification_otp, otp_expires_at) VALUES (?, ?, ?, FALSE, ?, ?)",
        [name, email, passwordHash, otp, otpExpiresAt]
      );
    }

    await sendVerificationEmail(email, name, otp);

    return res.status(201).json({
      success: true,
      requiresVerification: true,
      message: "OTP sent to your email. Please verify to complete registration.",
    });
  } catch (error) {
    console.error("Registration Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send verification email. Please check email address and try again.",
    });
  }
});

// 2. Verify OTP Route
router.post("/verify-otp", async (req, res) => {
  try {
    let { email, otp } = req.body;
    email = typeof email === "string" ? email.trim().toLowerCase() : "";
    otp = typeof otp === "string" ? otp.trim() : "";

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required.",
      });
    }

    const [users] = await db.query(
      "SELECT id, name, email, is_verified, verification_otp, otp_expires_at FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found. Please register again.",
      });
    }

    const user = users[0];

    if (user.is_verified) {
      return res.status(200).json({
        success: true,
        message: "Email is already verified. You can login now.",
      });
    }

    if (user.verification_otp !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Please check your email and try again.",
      });
    }

    if (new Date() > new Date(user.otp_expires_at)) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new code.",
      });
    }

    await db.query(
      "UPDATE users SET is_verified = TRUE, verification_otp = NULL, otp_expires_at = NULL WHERE id = ?",
      [user.id]
    );

    return res.status(200).json({
      success: true,
      message: "Email verified successfully! You can now sign in.",
    });
  } catch (error) {
    console.error("OTP Verification Error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred during verification.",
    });
  }
});

// 3. Resend OTP Route
router.post("/resend-otp", async (req, res) => {
  try {
    let { email } = req.body;
    email = typeof email === "string" ? email.trim().toLowerCase() : "";

    const [users] = await db.query(
      "SELECT id, name, is_verified FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    if (users[0].is_verified) {
      return res.status(400).json({ success: false, message: "Email is already verified." });
    }

    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await db.query(
      "UPDATE users SET verification_otp = ?, otp_expires_at = ? WHERE id = ?",
      [newOtp, otpExpiresAt, users[0].id]
    );

    await sendVerificationEmail(email, users[0].name, newOtp);

    return res.status(200).json({
      success: true,
      message: "A new OTP has been sent to your email.",
    });
  } catch (error) {
    console.error("Resend OTP Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to resend OTP.",
    });
  }
});

// 4. Login Route (Blocks unverified users)
router.post("/login", async (req, res) => {
  try {
    let { email, password } = req.body;

    email = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const [users] = await db.query(
      "SELECT id, name, email, password, is_verified FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (users.length === 0) {
      await bcrypt.hash(password, 12);
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const user = users[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.is_verified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email with the OTP sent to your inbox before logging in.",
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || "ai_notes_fallback_secret",
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred during login.",
    });
  }
});

// Protected Route
router.get("/profile", verifyToken, async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT id, name, email, created_at FROM users WHERE id = ?",
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: users[0],
    });
  } catch (error) {
    console.error("Profile Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile.",
    });
  }
});

module.exports = router;