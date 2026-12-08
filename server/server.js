const express = require("express");
const session = require("express-session");
const next = require("next");
require("dotenv").config();

const { connectToDatabase } = require("./database");
const routes = require("./routes");

const PORT = process.env.PORT || 5000;
const dev = !process.argv.includes("--prod") && process.env.NODE_ENV !== "production";
const nextApp = next({ dev });
const handle = nextApp.getRequestHandler();

async function startServer() {
  try {
    // 1. Connect once to MongoDB Atlas before starting the server
    await connectToDatabase();

    // 2. Prepare Next.js (renders the React pages and handles static assets)
    await nextApp.prepare();

    const app = express();

    // 3. Configure server-side sessions using express-session
    app.use(
      session({
        secret: process.env.SESSION_SECRET || "local_dev_fallback_secret",
        resave: false,
        saveUninitialized: false,
        cookie: {
          httpOnly: true,
          sameSite: "lax",
          maxAge: 1000 * 60 * 60 * 2, // 2 hours
        },
      })
    );

    // 4. Mount all familiar Express backend API routes at /api
    app.use("/api", express.json(), routes);

    // 5. Let Next.js handle all frontend pages and public/ files
    app.all("*", (req, res) => {
      return handle(req, res);
    });

    app.listen(PORT, () => {
      console.log(
        `Secure Library Portal (Next.js + Express) running at http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
