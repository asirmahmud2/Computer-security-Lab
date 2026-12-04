import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import BookGrid from "./components/BookGrid";
import AddBookSection from "./components/AddBookSection";
import SecurityConcepts from "./components/SecurityConcepts";
import AuthModal from "./components/AuthModal";
import { FiInfo, FiX } from "react-icons/fi";

export default function App() {
  const [mode, setMode] = useState("vulnerable");
  const [user, setUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState("student-login");
  const [switchingMode, setSwitchingMode] = useState(false);
  const [notice, setNotice] = useState("");

  // Restore active session on first load and align mode with session.mode if logged in
  useEffect(() => {
    async function loadSession() {
      try {
        const res = await fetch("/api/session");
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          if (data.user.mode === "vulnerable" || data.user.mode === "hardened") {
            setMode(data.user.mode);
          }
        }
      } catch (err) {
        console.error("Failed to check session:", err);
      }
    }
    loadSession();
  }, []);

  // Fetch books whenever mode or search query changes
  async function fetchBooks(currentMode, query) {
    setBooksLoading(true);
    try {
      const encoded = encodeURIComponent(query || "");
      const res = await fetch(`/api/${currentMode}/books?search=${encoded}`);
      const data = await res.json();
      setBooks(data.books || []);
    } catch (err) {
      console.error("Failed to load books:", err);
    } finally {
      setBooksLoading(false);
    }
  }

  useEffect(() => {
    fetchBooks(mode, searchQuery);
  }, [mode, searchQuery]);

  // Switch between Vulnerable and Hardened modes — always clears previous session
  async function handleSwitchMode(nextMode) {
    if (nextMode === mode) return;

    setSwitchingMode(true);
    try {
      await fetch("/api/logout", { method: "POST" });
      const hadUser = Boolean(user);
      setUser(null);
      setMode(nextMode);
      setNotice(
        hadUser
          ? `Switched to ${
              nextMode === "vulnerable" ? "Vulnerable" : "Hardened"
            } Mode. Your previous session was cleared—please log in again.`
          : `Switched to ${
              nextMode === "vulnerable" ? "Vulnerable" : "Hardened"
            } Mode.`
      );
    } catch (err) {
      console.error("Error clearing session on mode switch:", err);
    } finally {
      setSwitchingMode(false);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/logout", { method: "POST" });
      setUser(null);
      setNotice("Logged out and session cleared.");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  }

  function handleOpenAuth(tabName) {
    setAuthInitialTab(tabName || "student-login");
    setAuthModalOpen(true);
  }

  function handleLoginSuccess(loggedInUser) {
    setUser(loggedInUser);
    setNotice(
      `Signed in as ${loggedInUser.name} (${loggedInUser.role}) in ${
        mode === "vulnerable" ? "Vulnerable" : "Hardened"
      } Mode.`
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F6F0] text-[#202B26] flex flex-col">
      <Navbar
        mode={mode}
        user={user}
        onSwitchMode={handleSwitchMode}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
        switchingMode={switchingMode}
      />

      {/* Mode Switch / Session Notice Banner */}
      {notice && (
        <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 rounded-md border border-[#1E493B]/25 bg-[#DCE8DF]/60 px-4 py-2.5 text-xs font-medium text-[#1E493B]">
            <div className="flex items-center gap-2">
              <FiInfo className="h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice("")}
              className="rounded p-0.5 hover:bg-[#1E493B]/10 cursor-pointer"
              aria-label="Dismiss notice"
            >
              <FiX className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        <Hero mode={mode} user={user} onOpenAuth={handleOpenAuth} />

        <BookGrid
          books={books}
          loading={booksLoading}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          mode={mode}
        />

        <AddBookSection
          mode={mode}
          user={user}
          onBookAdded={() => fetchBooks(mode, searchQuery)}
          onOpenAuth={handleOpenAuth}
        />

        <SecurityConcepts mode={mode} />
      </main>

      <footer className="mt-8 border-t border-[#E2DFD5] bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#78817B] sm:flex-row sm:px-6 lg:px-8">
          <span>
            <strong className="font-editorial text-base text-[#202B26]">
              Athenaeum
            </strong>{" "}
            · Computer Security Lab Project
          </span>
          <span>
            Educational demonstration only — never deploy Vulnerable Mode publicly.
          </span>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        initialTab={authInitialTab}
        mode={mode}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
