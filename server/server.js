const path = require("path");
const express = require("express");
const session = require("express-session");
require("dotenv").config();

const { connectToDatabase } = require("./database");
const routes = require("./routes");

const app = express();
const PORT = process.env.PORT || 5000;

// Parse JSON bodies (used by both the React UI and Postman testing)
app.use(express.json());

// Configure server-side sessions using express-session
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

// Serve static images from /public/images
app.use("/images", express.static(path.join(__dirname, "..", "public", "images")));

// API routes
app.use("/api", routes);

// Serve the built React frontend (client/dist) from the same Express server
const clientDistPath = path.join(__dirname, "..", "client", "dist");
app.use(express.static(clientDistPath));

// SPA fallback so refreshing the page works cleanly
app.get("*", (req, res) => {
  res.sendFile(path.join(clientDistPath, "index.html"), (err) => {
    if (err) {
      res.status(200).send(
        "Frontend build not found yet. Run 'npm run build' in the project root first."
      );
    }
  });
});

async function startServer() {
  try {
    await connectToDatabase();
    app.listen(PORT, () => {
      console.log(`Secure Library Portal running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
