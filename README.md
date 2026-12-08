# Athenaeum — Secure Library Portal (Next.js + Express)

A minimal, full-stack Computer Security Lab web application combining a **Next.js** frontend (`src/`) with a straightforward **Express.js** backend (`server/`) to demonstrate four foundational web security vulnerabilities side-by-side with their hardened defenses.

> **Educational Use Only:** Vulnerable Mode is intentionally insecure and is meant strictly for local educational demonstrations. Never deploy Vulnerable Mode to a public server.

---

## 1. Vulnerable Mode vs. Hardened Mode

Use the **Vulnerable / Hardened** toggle in the navigation bar at any time:

- **Vulnerable Mode:** Intentionally uses insecure coding patterns (plain-text passwords, missing role checks, unvalidated MongoDB query objects, and raw HTML rendering).
- **Hardened Mode:** Applies defensive coding controls (one-way `bcrypt` hashing, server-side role verification, strict string input validation, and safe React text rendering).

Switching modes automatically logs out the current user and clears the `express-session` session so credentials from one mode cannot be reused in the other.

---

## 2. The Four Security Concepts Demonstrated

1. **Password Hashing (`bcrypt`):** Plain-text passwords in `users_vulnerable` vs. one-way salted `bcrypt.hash(pw, 10)` digests in `users_secure` verified with `bcrypt.compare()`. (`bcrypt` is one-way hashing, not reversible encryption.)
2. **Role-Based Access Control (RBAC) & Least Privilege:** `POST /api/vulnerable/books` skips role verification, whereas `POST /api/hardened/books` inspects `req.session.user.role === "admin"` on the server and returns **HTTP 403 Forbidden** to students.
   - *Academic clarification:* Because the app uses one shared MongoDB Atlas account (`readWrite` on `secure_library_demo`), role separation is enforced at the Express application layer rather than via separate MongoDB database users.
3. **MongoDB NoSQL Injection:** `POST /api/vulnerable/login` passes `req.body` directly into `findOne()`, allowing `{"$ne": ""}` to bypass authentication. `POST /api/hardened/login` enforces `typeof === "string"` (returning HTTP 400 on objects/arrays), queries by email, and checks `bcrypt.compare()`.
   - *Academic clarification:* MongoDB NoSQL operator injection is distinct from SQL injection.
4. **Cross-Site Scripting (XSS):** `BookGrid.jsx` renders titles via `dangerouslySetInnerHTML` in Vulnerable Mode (`<img src=x onerror="alert('XSS Demo')">` executes) and as standard React text (`{book.title}`) in Hardened Mode.

---

## 3. Technology Stack

- **Frontend:** Next.js 16 (App Router), React 19, JavaScript, Tailwind CSS v4, DaisyUI v5, HeroUI v3, React Icons
- **Backend:** Node.js, Express.js, `express-session`, `bcrypt`, Official MongoDB Node.js Driver, `dotenv`
- **Database:** MongoDB Atlas (`secure_library_demo`)

---

## 4. Project Structure

```text
secure-library-portal/
├── src/                        # Next.js Frontend
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.js
│   │   └── page.js
│   └── components/
│       ├── AddBookSection.jsx
│       ├── AuthModal.jsx
│       ├── BookGrid.jsx
│       ├── Hero.jsx
│       ├── Navbar.jsx
│       ├── PortalApp.jsx
│       └── SecurityConcepts.jsx
├── server/                     # Express Backend
│   ├── database.js             # Single shared MongoDB connection
│   ├── routes.js               # All vulnerable & hardened API routes
│   └── server.js               # Starts Express + serves Next.js
├── public/
│   └── images/
│       ├── covers/
│       ├── fallback-cover.svg
│       └── hero-library.jpg
├── .env
├── .gitignore
├── jsconfig.json
├── next.config.mjs
├── package.json
├── postcss.config.mjs
└── README.md
```

---

## 5. Installation & Running

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Ensure `.env` exists** in the project root with `MONGODB_URI`, `DB_NAME=secure_library_demo`, and `SESSION_SECRET`.
3. **Run in development mode (port 5000):**
   ```bash
   npm run dev
   ```
4. **Or build and run in production mode (port 5000):**
   ```bash
   npm run build
   npm start
   ```
5. Open **`http://localhost:5000`** in your browser.

---

## 6. Demo Login Credentials

| Role | Email | Password |
|---|---|---|
| Student | `student@library.local` | `student123` |
| Admin | `admin@library.local` | `admin123` |
