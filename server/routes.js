const express = require("express");
const bcrypt = require("bcrypt");
const { getDb } = require("./database");

const router = express.Router();

const BCRYPT_SALT_ROUNDS = 10;

// Helper to escape special characters for safe regex search
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ============================================================================
// SESSION & LOGOUT ROUTES
// ============================================================================

// Return the currently logged-in user stored in the server-side session
router.get("/session", (req, res) => {
  res.json({
    user: req.session.user || null,
  });
});

// Clear the session (used when logging out or switching between modes)
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Session destroy error:", err);
      return res.status(500).json({ message: "Failed to log out cleanly." });
    }
    res.clearCookie("connect.sid");
    return res.json({ message: "Logged out and session cleared." });
  });
});

// ============================================================================
// VULNERABLE MODE ROUTES (INTENTIONALLY INSECURE - FOR LOCAL EDUCATION ONLY)
// ============================================================================

// 1. Vulnerable Registration: stores plain-text passwords in users_vulnerable
router.post("/vulnerable/register", async (req, res) => {
  try {
    const db = getDb();
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    const existingUser = await db.collection("users_vulnerable").findOne({ email: email });
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    // VULNERABLE: Password is saved as plain text with no hashing
    const newUser = {
      name: name,
      email: email,
      password: password,
      role: "student", // No public admin registration
    };

    await db.collection("users_vulnerable").insertOne(newUser);

    return res.status(201).json({
      message: "Student registered in Vulnerable Mode (password stored in plain text).",
    });
  } catch (error) {
    console.error("Vulnerable register error:", error);
    return res.status(500).json({ message: "Server error during registration." });
  }
});

// 2. Vulnerable Login: directly passes req.body values into MongoDB query (NoSQL Injection)
//    and compares plain-text passwords
router.post("/vulnerable/login", async (req, res) => {
  try {
    const db = getDb();
    const { email, password } = req.body;

    if (!email || password === undefined || password === null || password === "") {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // VULNERABLE: No type validation!
    // If an attacker sends {"email": "admin@library.local", "password": {"$ne": ""}},
    // MongoDB treats {"$ne": ""} as a query operator instead of a literal password string.
    const user = await db.collection("users_vulnerable").findOne({
      email: email,
      password: password,
    });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    req.session.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      mode: "vulnerable",
    };

    return res.json({
      message: "Logged in (Vulnerable Mode).",
      user: req.session.user,
    });
  } catch (error) {
    console.error("Vulnerable login error:", error);
    return res.status(500).json({ message: "Server error during login." });
  }
});

// 3. Vulnerable Books List
router.get("/vulnerable/books", async (req, res) => {
  try {
    const db = getDb();
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

    const filter = search
      ? { title: { $regex: escapeRegex(search), $options: "i" } }
      : {};

    const books = await db.collection("books").find(filter).sort({ _id: -1 }).toArray();
    return res.json({ books });
  } catch (error) {
    console.error("Vulnerable get books error:", error);
    return res.status(500).json({ message: "Failed to load books." });
  }
});

// 4. Vulnerable Add Book: Broken Access Control (missing role check) + allows XSS payloads
router.post("/vulnerable/books", async (req, res) => {
  try {
    // Require a valid Vulnerable Mode login session, but intentionally skip the admin role check
    if (!req.session.user || req.session.user.mode !== "vulnerable") {
      return res.status(401).json({
        message: "Please log in under Vulnerable Mode before adding a book.",
      });
    }

    const db = getDb();
    const { title, author, category, coverUrl } = req.body;

    if (!title || !author || !category) {
      return res.status(400).json({ message: "Title, author, and category are required." });
    }

    // VULNERABLE: No role verification! Any student can insert a book.
    // Also stores raw HTML in title so XSS can be demonstrated on the frontend.
    const newBook = {
      title: title,
      author: author,
      category: category,
      coverUrl: coverUrl || "/images/fallback-cover.svg",
    };

    const result = await db.collection("books").insertOne(newBook);

    return res.status(201).json({
      message: "Book added successfully (Vulnerable Mode: no role check performed).",
      book: { _id: result.insertedId, ...newBook },
    });
  } catch (error) {
    console.error("Vulnerable add book error:", error);
    return res.status(500).json({ message: "Failed to add book." });
  }
});

// ============================================================================
// HARDENED MODE ROUTES (SECURE IMPLEMENTATIONS)
// ============================================================================

// 1. Hardened Registration: validates string types and hashes passwords with bcrypt
router.post("/hardened/register", async (req, res) => {
  try {
    const db = getDb();
    const { name, email, password } = req.body;

    // HARDENED: Reject non-string inputs (prevents object/operator injection)
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        message: "Invalid input format. All fields must be plain text.",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    const existingUser = await db.collection("users_secure").findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    // HARDENED: One-way password hashing with bcrypt (never store plain text)
    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    const newUser = {
      name: cleanName,
      email: cleanEmail,
      passwordHash: passwordHash,
      role: "student", // Always assign least-privilege role on the server
    };

    await db.collection("users_secure").insertOne(newUser);

    return res.status(201).json({
      message: "Student registered securely. Password hashed with bcrypt.",
    });
  } catch (error) {
    console.error("Hardened register error:", error);
    return res.status(500).json({ message: "Server error during registration." });
  }
});

// 2. Hardened Login: strict string validation + exact email lookup + bcrypt.compare()
router.post("/hardened/login", async (req, res) => {
  try {
    const db = getDb();
    const { email, password } = req.body;

    // HARDENED: Reject objects (like {"$ne": ""}) and arrays before querying MongoDB
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        message: "Invalid input format: email and password must be strings.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // HARDENED: Query strictly by the validated email string
    const user = await db.collection("users_secure").findOne({ email: cleanEmail });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // HARDENED: Verify the password separately using bcrypt.compare()
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Store authenticated user and active mode in the server-side session
    req.session.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      mode: "hardened",
    };

    return res.json({
      message: "Logged in securely (Hardened Mode).",
      user: req.session.user,
    });
  } catch (error) {
    console.error("Hardened login error:", error);
    return res.status(500).json({ message: "Server error during login." });
  }
});

// 3. Hardened Books List
router.get("/hardened/books", async (req, res) => {
  try {
    const db = getDb();
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

    const filter = search
      ? { title: { $regex: escapeRegex(search), $options: "i" } }
      : {};

    const books = await db.collection("books").find(filter).sort({ _id: -1 }).toArray();
    return res.json({ books });
  } catch (error) {
    console.error("Hardened get books error:", error);
    return res.status(500).json({ message: "Failed to load books." });
  }
});

// 4. Hardened Add Book: Enforces server-side RBAC (admin only) + input validation
router.post("/hardened/books", async (req, res) => {
  try {
    // HARDENED: Check that the user is authenticated in Hardened Mode
    if (!req.session.user || req.session.user.mode !== "hardened") {
      return res.status(401).json({
        message: "Authentication required in Hardened Mode.",
      });
    }

    // HARDENED: Application-level Role-Based Access Control (RBAC).
    // Role is read strictly from the server-side session, never from req.body.
    if (req.session.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Only administrators can add books.",
      });
    }

    const db = getDb();
    const { title, author, category, coverUrl } = req.body;

    if (
      typeof title !== "string" ||
      typeof author !== "string" ||
      typeof category !== "string"
    ) {
      return res.status(400).json({
        message: "Invalid input format. Book fields must be strings.",
      });
    }

    const cleanTitle = title.trim();
    const cleanAuthor = author.trim();
    const cleanCategory = category.trim();
    const cleanCoverUrl =
      typeof coverUrl === "string" && coverUrl.trim()
        ? coverUrl.trim()
        : "/images/fallback-cover.svg";

    if (!cleanTitle || !cleanAuthor || !cleanCategory) {
      return res.status(400).json({
        message: "Title, author, and category are required.",
      });
    }

    const newBook = {
      title: cleanTitle,
      author: cleanAuthor,
      category: cleanCategory,
      coverUrl: cleanCoverUrl,
    };

    const result = await db.collection("books").insertOne(newBook);

    return res.status(201).json({
      message: "Book added securely by administrator.",
      book: { _id: result.insertedId, ...newBook },
    });
  } catch (error) {
    console.error("Hardened add book error:", error);
    return res.status(500).json({ message: "Failed to add book." });
  }
});

module.exports = router;
