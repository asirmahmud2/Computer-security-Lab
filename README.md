# Athenaeum — Secure Library Portal (Vulnerable vs. Hardened)

A minimal, full-stack Computer Security Lab web application built to demonstrate four foundational web security vulnerabilities side-by-side with their hardened defenses inside a digital library portal.

> **Educational Use Only:** Vulnerable Mode is intentionally insecure and is meant strictly for local educational demonstrations. Never deploy Vulnerable Mode to a public server.

---

## 1. Why This Project Was Created

Developers often learn security concepts in theory without seeing how insecure code behaves next to secure code. This portal keeps the user interface and library features nearly identical in both modes while changing only the backend security logic and frontend rendering behavior.

---

## 2. Vulnerable Mode vs. Hardened Mode

Use the **Vulnerable / Hardened** toggle in the navigation bar at any time:

- **Vulnerable Mode:** Intentionally uses insecure coding patterns (plain-text passwords, missing role checks, unvalidated MongoDB query objects, and raw HTML rendering).
- **Hardened Mode:** Applies defensive coding controls (one-way `bcrypt` hashing, server-side role verification, strict string input validation, and safe React text rendering).

Switching modes automatically logs out the current user and destroys the server-side session so credentials from one mode cannot be reused in the other.

---

## 3. The Four Security Concepts Demonstrated

### 1) Password Hashing (`bcrypt`)
- **Vulnerable Mode:** Saves passwords as plain text in `users_vulnerable` and compares strings directly during login.
- **Hardened Mode:** Hashes passwords with `bcrypt.hash()` (salt rounds = `10`) before saving to `users_secure` and verifies logins with `bcrypt.compare()`.
- **Key concept:** `bcrypt` is a **one-way password-hashing algorithm**, not encryption. Hashes cannot be decrypted back into the original password.

### 2) Role-Based Access Control (RBAC) & Least Privilege
- **Vulnerable Mode:** `POST /api/vulnerable/books` skips role verification, allowing a logged-in `student` to add books (Broken Access Control).
- **Hardened Mode:** `POST /api/hardened/books` inspects `req.session.user.role` on the server and returns **HTTP 403 Forbidden** unless the authenticated user has role `"admin"`.
- **Important academic clarification:** This project uses **one shared MongoDB Atlas account** (`readWrite` on `secure_library_demo`). Role-based access between students and admins is enforced at the **Express application level**, not via separate MongoDB database users or database-level roles.

### 3) MongoDB NoSQL Injection & Prevention
- **Vulnerable Mode:** `POST /api/vulnerable/login` passes `req.body.email` and `req.body.password` directly into `findOne()`. Sending a JSON object such as `{"$ne": ""}` for `password` tricks MongoDB into matching the seeded admin account without knowing the password.
- **Hardened Mode:** `POST /api/hardened/login` verifies that `email` and `password` are plain strings (rejecting objects/arrays with HTTP 400), looks up the exact email, and checks the password separately with `bcrypt.compare()`.
- **Important academic clarification:** MongoDB NoSQL injection exploits MongoDB query operators in JSON payloads. It is **not** SQL injection and does not replace SQLmap/DVWA SQL injection lab exercises.

### 4) Cross-Site Scripting (XSS) & Prevention
- **Vulnerable Mode:** Book titles are rendered using React's `dangerouslySetInnerHTML`, allowing a harmless payload like `<img src=x onerror="alert('XSS Demo')">` to execute in the browser.
- **Hardened Mode:** Book titles are rendered as standard React text (`{book.title}`), automatically escaping HTML so the payload displays safely as plain text.

---

## 4. Technology Stack

- **Frontend:** React, Vite, JavaScript, Tailwind CSS v4, DaisyUI v5, HeroUI v3, React Icons
- **Backend:** Node.js, Express.js, Official MongoDB Node.js Driver, `bcrypt`, `express-session`, `dotenv`
- **Database:** MongoDB Atlas (`secure_library_demo`)

---

## 5. Project Structure

```text
secure-library-portal/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AddBookSection.jsx    # Book creation form + RBAC & XSS test bench
│   │   │   ├── AuthModal.jsx         # Student login, registration, and Admin login
│   │   │   ├── BookGrid.jsx          # Searchable catalog + XSS render toggle
│   │   │   ├── Hero.jsx              # Editorial hero section
│   │   │   ├── Navbar.jsx            # Mode switch + session status controls
│   │   │   └── SecurityConcepts.jsx  # Dynamic 4-concept breakdown
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── public/
│   └── images/
│       ├── covers/                   # Local Open Library book covers
│       ├── fallback-cover.svg        # Fallback image for broken/missing covers
│       └── hero-library.jpg          # Editorial library hero photograph
├── server/
│   ├── database.js                   # Single shared MongoDB connection
│   ├── routes.js                     # Clearly separated vulnerable & hardened routes
│   ├── seed.js                       # Idempotent seed script (8 books + demo users)
│   └── server.js                     # Express server serving API + built React app
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── SETUP.md
```

---

## 6. Installation & Running

1. **Install dependencies** (root backend and `client` frontend):
   ```bash
   npm run install:all
   ```
2. **Configure environment variables:** Copy `.env.example` to `.env` and add your MongoDB Atlas URI (see [SETUP.md](./SETUP.md)).
3. **Seed the database:**
   ```bash
   npm run seed
   ```
4. **Build the React frontend:**
   ```bash
   npm run build
   ```
5. **Start the single Express server:**
   ```bash
   npm start
   ```
6. Open `http://localhost:5000` in your browser.

---

## 7. Demo Login Credentials

These accounts are created in both `users_vulnerable` (plain text) and `users_secure` (`bcrypt` hash) when you run `npm run seed`:

| Role | Email | Password |
|---|---|---|
| Student | `student@library.local` | `student123` |
| Admin | `admin@library.local` | `admin123` |

---

## 8. Quick Comparison Guide

| Feature | Vulnerable Implementation (`server/routes.js` & `BookGrid.jsx`) | Hardened Implementation (`server/routes.js` & `BookGrid.jsx`) |
|---|---|---|
| **Password Storage** | Plain text in `users_vulnerable` | `bcrypt.hash(password, 10)` in `users_secure` |
| **Login Query** | `findOne({ email, password })` without type checks | `typeof === "string"`, `findOne({ email })`, then `bcrypt.compare()` |
| **Add Book AuthZ** | No `role` check in `POST /api/vulnerable/books` | Checks `req.session.user.role === "admin"`, else HTTP `403` |
| **Title Rendering** | `dangerouslySetInnerHTML={{ __html: book.title }}` | Standard React `{book.title}` text interpolation |

For step-by-step Atlas setup, Compass inspection, Postman NoSQL injection payloads, and browser XSS testing, see [SETUP.md](./SETUP.md).
