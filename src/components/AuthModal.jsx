"use client";

import { useState, useEffect } from "react";
import { FiX, FiLock, FiUserPlus, FiShield, FiAlertCircle, FiCheckCircle } from "react-icons/fi";

export default function AuthModal({
  isOpen,
  initialTab,
  mode,
  onClose,
  onLoginSuccess,
}) {
  const [activeTab, setActiveTab] = useState(initialTab || "student-login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const isVulnerable = mode === "vulnerable";

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab || "student-login");
      setErrorMsg("");
      setSuccessMsg("");
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  function switchTab(tab) {
    setActiveTab(tab);
    setErrorMsg("");
    setSuccessMsg("");
    setName("");
    setEmail("");
    setPassword("");
  }

  function fillDemoCredentials(role) {
    setErrorMsg("");
    setSuccessMsg("");
    if (role === "admin") {
      setEmail("admin@library.local");
      setPassword("admin123");
    } else {
      setEmail("student@library.local");
      setPassword("student123");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const endpoint =
        activeTab === "student-register"
          ? `/api/${mode}/register`
          : `/api/${mode}/login`;

      const payload =
        activeTab === "student-register"
          ? { name, email, password }
          : { email, password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || "Authentication failed.");
        return;
      }

      if (activeTab === "student-register") {
        setSuccessMsg(data.message || "Registration successful! You can now log in.");
        setActiveTab("student-login");
        setPassword("");
      } else {
        onLoginSuccess(data.user);
        onClose();
      }
    } catch (err) {
      setErrorMsg("Network error: could not reach the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#202B26]/50 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-md border border-[#E2DFD5] bg-white shadow-lg">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-[#E2DFD5] px-6 py-4">
          <div>
            <span
              className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                isVulnerable
                  ? "bg-[#B94C45]/10 text-[#B94C45]"
                  : "bg-[#2E7656]/10 text-[#2E7656]"
              }`}
            >
              {isVulnerable
                ? "Vulnerable Mode · users_vulnerable"
                : "Hardened Mode · users_secure"}
            </span>
            <h3 className="font-editorial mt-1 text-2xl text-[#202B26]">
              {activeTab === "student-register"
                ? "Student Registration"
                : activeTab === "admin-login"
                ? "Administrator Sign In"
                : "Student Sign In"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#78817B] hover:bg-[#F7F6F0] hover:text-[#202B26] cursor-pointer"
            aria-label="Close modal"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-3 border-b border-[#E2DFD5] bg-[#F7F6F0] text-xs font-semibold">
          <button
            type="button"
            onClick={() => switchTab("student-login")}
            className={`py-2.5 transition-colors cursor-pointer ${
              activeTab === "student-login"
                ? "border-b-2 border-[#1E493B] bg-white text-[#1E493B]"
                : "text-[#78817B] hover:text-[#202B26]"
            }`}
          >
            Student Login
          </button>
          <button
            type="button"
            onClick={() => switchTab("student-register")}
            className={`py-2.5 transition-colors cursor-pointer ${
              activeTab === "student-register"
                ? "border-b-2 border-[#1E493B] bg-white text-[#1E493B]"
                : "text-[#78817B] hover:text-[#202B26]"
            }`}
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => switchTab("admin-login")}
            className={`py-2.5 transition-colors cursor-pointer ${
              activeTab === "admin-login"
                ? "border-b-2 border-[#1E493B] bg-white text-[#1E493B]"
                : "text-[#78817B] hover:text-[#202B26]"
            }`}
          >
            Admin Login
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {errorMsg && (
            <div className="flex items-start gap-2 rounded border border-[#B94C45]/30 bg-[#B94C45]/10 px-3 py-2.5 text-xs text-[#B94C45]">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2 rounded border border-[#2E7656]/30 bg-[#2E7656]/10 px-3 py-2.5 text-xs text-[#2E7656]">
              <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab === "student-register" && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#202B26]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex Rivera"
                className="input input-bordered w-full border-[#D8D4C8] bg-[#F7F6F0]/60 text-sm focus:border-[#1E493B] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#202B26]">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={
                activeTab === "admin-login"
                  ? "admin@library.local"
                  : "student@library.local"
              }
              className="input input-bordered w-full border-[#D8D4C8] bg-[#F7F6F0]/60 text-sm focus:border-[#1E493B] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#202B26]">
              Password
            </label>
            <input
              type="password"
              required
              minLength={activeTab === "student-register" && !isVulnerable ? 6 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="input input-bordered w-full border-[#D8D4C8] bg-[#F7F6F0]/60 text-sm focus:border-[#1E493B] focus:outline-none"
            />
            {activeTab === "student-register" && (
              <p className="mt-1 text-[11px] text-[#78817B]">
                {isVulnerable
                  ? "Vulnerable Mode: Stored as plain text in users_vulnerable."
                  : "Hardened Mode: Hashed one-way with bcrypt (minimum 6 chars) in users_secure."}
              </p>
            )}
          </div>

          {/* Seeded Demo Credential Helper for Login Tabs */}
          {activeTab !== "student-register" && (
            <div className="rounded border border-[#E2DFD5] bg-[#F7F6F0] p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#202B26]">
                  Seeded Lab Account
                </span>
                <button
                  type="button"
                  onClick={() =>
                    fillDemoCredentials(
                      activeTab === "admin-login" ? "admin" : "student"
                    )
                  }
                  className="font-semibold text-[#1E493B] underline hover:text-[#315C4B] cursor-pointer"
                >
                  Auto-fill credentials
                </button>
              </div>
              <p className="mt-1 font-mono-code text-[11px] text-[#78817B]">
                {activeTab === "admin-login"
                  ? "admin@library.local / admin123"
                  : "student@library.local / student123"}
              </p>
            </div>
          )}

          {activeTab === "student-register" && (
            <div className="rounded border border-[#E2DFD5] bg-[#F7F6F0] px-3 py-2 text-[11px] text-[#78817B]">
              Public registration creates a <strong>student</strong> account only.
              Admin accounts are provisioned via the seed script.
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn w-full border-[#1E493B] bg-[#1E493B] text-[#F7F6F0] hover:bg-[#315C4B] disabled:opacity-60"
          >
            {loading ? (
              <span className="loading loading-spinner loading-xs" />
            ) : activeTab === "student-register" ? (
              <FiUserPlus className="h-4 w-4" />
            ) : activeTab === "admin-login" ? (
              <FiShield className="h-4 w-4" />
            ) : (
              <FiLock className="h-4 w-4" />
            )}
            <span>
              {loading
                ? "Processing..."
                : activeTab === "student-register"
                ? "Create Student Account"
                : activeTab === "admin-login"
                ? "Sign In as Admin"
                : "Sign In as Student"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
