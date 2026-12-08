"use client";

import { FiBookOpen, FiLogIn, FiLogOut, FiShield, FiAlertTriangle, FiUser } from "react-icons/fi";
import { Chip } from "@heroui/react";

export default function Navbar({
  mode,
  user,
  onSwitchMode,
  onOpenAuth,
  onLogout,
  switchingMode,
}) {
  const isVulnerable = mode === "vulnerable";

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DFD5] bg-[#F7F6F0]/95 backdrop-blur-sm">
      {/* Top status ribbon clearly identifying active security mode */}
      <div
        className={`w-full px-4 py-1.5 text-xs font-medium tracking-wide text-white transition-colors ${
          isVulnerable ? "bg-[#B94C45]" : "bg-[#2E7656]"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isVulnerable ? (
              <FiAlertTriangle className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <FiShield className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>
              {isVulnerable
                ? "VULNERABLE MODE ACTIVE — Intentionally insecure for local educational demonstration only."
                : "HARDENED MODE ACTIVE — bcrypt hashing, backend RBAC, input validation, and XSS escaping enforced."}
            </span>
          </div>
          <span className="hidden sm:inline opacity-90">
            Lab Environment · single-db: secure_library_demo
          </span>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav className="navbar mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Brand Logo */}
        <div className="navbar-start gap-3">
          <a href="#top" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#1E493B]/20 bg-[#1E493B] text-[#F7F6F0] transition-colors group-hover:bg-[#315C4B]">
              <FiBookOpen className="h-5 w-5 text-[#C59A5B]" />
            </div>
            <div>
              <span className="font-editorial block text-2xl leading-none tracking-tight text-[#202B26]">
                Athenaeum
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#78817B]">
                Security Portal
              </span>
            </div>
          </a>
        </div>

        {/* Center: Editorial Anchor Links */}
        <div className="navbar-center hidden lg:flex">
          <ul className="flex items-center gap-7 text-sm font-medium text-[#202B26]">
            <li>
              <a
                href="#collection"
                className="transition-colors hover:text-[#1E493B]"
              >
                Collection
              </a>
            </li>
            <li>
              <a
                href="#add-book"
                className="transition-colors hover:text-[#1E493B]"
              >
                Acquire Book
              </a>
            </li>
            <li>
              <a
                href="#security-lab"
                className="transition-colors hover:text-[#1E493B]"
              >
                Security Lab
              </a>
            </li>
          </ul>
        </div>

        {/* Right: Mode Toggle + Session Controls */}
        <div className="navbar-end flex flex-wrap items-center gap-3">
          {/* Mode Switch Control */}
          <div
            className="inline-flex items-center rounded-md border border-[#D8D4C8] bg-white p-0.5"
            role="group"
            aria-label="Security Mode Switch"
          >
            <button
              type="button"
              disabled={switchingMode}
              onClick={() => onSwitchMode("vulnerable")}
              className={`flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isVulnerable
                  ? "bg-[#B94C45] text-white"
                  : "text-[#78817B] hover:text-[#202B26]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isVulnerable ? "bg-white" : "bg-[#B94C45]"
                }`}
              />
              Vulnerable
            </button>
            <button
              type="button"
              disabled={switchingMode}
              onClick={() => onSwitchMode("hardened")}
              className={`flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                !isVulnerable
                  ? "bg-[#2E7656] text-white"
                  : "text-[#78817B] hover:text-[#202B26]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  !isVulnerable ? "bg-white" : "bg-[#2E7656]"
                }`}
              />
              Hardened
            </button>
          </div>

          {/* Authenticated User Info or Login/Register Trigger */}
          {user ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden sm:flex items-center gap-2 rounded-md border border-[#E2DFD5] bg-white px-3 py-1.5">
                <FiUser className="h-3.5 w-3.5 text-[#1E493B]" />
                <div className="text-left leading-tight">
                  <div className="text-xs font-semibold text-[#202B26]">
                    {user.name}
                  </div>
                  <div className="text-[10px] text-[#78817B]">{user.email}</div>
                </div>
                <Chip
                  size="sm"
                  variant="soft"
                  className={
                    user.role === "admin"
                      ? "bg-[#C59A5B]/20 text-[#8A642B] font-semibold uppercase text-[10px]"
                      : "bg-[#DCE8DF] text-[#1E493B] font-semibold uppercase text-[10px]"
                  }
                >
                  {user.role}
                </Chip>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="btn btn-sm border-[#D8D4C8] bg-white text-[#202B26] hover:border-[#B94C45] hover:bg-[#B94C45] hover:text-white"
              >
                <FiLogOut className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Log Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenAuth("student-login")}
                className="btn btn-sm border-[#1E493B] bg-[#1E493B] text-[#F7F6F0] hover:bg-[#315C4B]"
              >
                <FiLogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth("student-register")}
                className="btn btn-sm hidden sm:inline-flex border-[#D8D4C8] bg-white text-[#202B26] hover:border-[#1E493B] hover:bg-[#DCE8DF]/50"
              >
                Register
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
