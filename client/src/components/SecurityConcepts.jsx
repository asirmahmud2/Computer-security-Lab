import { useState } from "react";
import { FiKey, FiShield, FiDatabase, FiCode, FiInfo, FiCopy, FiCheck } from "react-icons/fi";

const NOSQL_TEST_SNIPPET = `fetch("/api/vulnerable/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    email: "admin@library.local",
    password: { "$ne": "" }
  })
}).then(r => r.json()).then(d => { console.log(d); location.reload(); });`;

const SECURITY_CONCEPTS = [
  {
    id: "hashing",
    icon: FiKey,
    title: "1. Password Hashing (bcrypt)",
    summary:
      "Passwords should never be stored in plain text. bcrypt is a one-way password-hashing algorithm with built-in salting and configurable work factor—not reversible encryption.",
    vulnerableBehavior:
      "Plain-text passwords are saved directly in users_vulnerable and compared as raw strings during login.",
    hardenedBehavior:
      "Passwords are hashed with bcrypt.hash() before saving to users_secure and verified via bcrypt.compare().",
  },
  {
    id: "rbac",
    icon: FiShield,
    title: "2. Role-Based Access Control (RBAC)",
    summary:
      "Applying the Principle of Least Privilege ensures students can only read books while only administrators can add new volumes, enforced on the server rather than just hiding UI buttons.",
    vulnerableBehavior:
      "POST /api/vulnerable/books performs no role verification, letting any student add books (Broken Access Control).",
    hardenedBehavior:
      "POST /api/hardened/books checks req.session.user.role === 'admin' and returns HTTP 403 Forbidden to students.",
  },
  {
    id: "nosql",
    icon: FiDatabase,
    title: "3. MongoDB NoSQL Injection",
    summary:
      "Passing unvalidated JSON objects directly into MongoDB queries lets attackers inject operators like { \"$ne\": \"\" }. Note: MongoDB NoSQL injection is distinct from SQL injection.",
    vulnerableBehavior:
      "POST /api/vulnerable/login passes req.body.password directly into findOne(), letting { \"$ne\": \"\" } bypass login.",
    hardenedBehavior:
      "POST /api/hardened/login verifies email and password are strings, looks up the exact email, then checks bcrypt.compare().",
  },
  {
    id: "xss",
    icon: FiCode,
    title: "4. Cross-Site Scripting (XSS)",
    summary:
      "When untrusted input is injected into the DOM as executable HTML, malicious scripts can run in a visitor's browser. Escaping output renders payloads as harmless text.",
    vulnerableBehavior:
      "Book titles are rendered using React's dangerouslySetInnerHTML, allowing <img src=x onerror=\"alert('XSS Demo')\"> to execute.",
    hardenedBehavior:
      "Book titles are rendered as standard React text nodes so HTML tags appear safely as literal characters.",
  },
];

export default function SecurityConcepts({ mode }) {
  const isVulnerable = mode === "vulnerable";
  const [copied, setCopied] = useState(false);

  async function handleCopySnippet() {
    try {
      await navigator.clipboard.writeText(NOSQL_TEST_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  }

  return (
    <section id="security-lab" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-[#E2DFD5] pb-5">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C59A5B]">
          Interactive Architecture Guide
        </span>
        <h2 className="font-editorial mt-1 text-3xl text-[#202B26] sm:text-4xl">
          Four Security Demonstrations
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-[#78817B]">
          Toggle between Vulnerable and Hardened modes in the navigation bar to
          compare how each defense works in real time.
        </p>
      </div>

      {/* 2x2 Concept Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {SECURITY_CONCEPTS.map((concept) => {
          const IconComponent = concept.icon;
          return (
            <div
              key={concept.id}
              className="flex flex-col justify-between rounded-md border border-[#E2DFD5] bg-white p-6"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#DCE8DF] text-[#1E493B]">
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <h3 className="font-editorial text-2xl text-[#202B26]">
                    {concept.title}
                  </h3>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#78817B]">
                  {concept.summary}
                </p>

                {concept.id === "nosql" && (
                  <div className="mt-4 rounded border border-[#E2DFD5] bg-[#F7F6F0] p-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#202B26]">
                        Browser Console Test (NoSQL Injection)
                      </span>
                      <button
                        type="button"
                        onClick={handleCopySnippet}
                        className="inline-flex items-center gap-1 rounded border border-[#D8D4C8] bg-white px-2 py-1 text-[11px] font-semibold text-[#1E493B] hover:border-[#1E493B] cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <FiCheck className="h-3 w-3 text-[#2E7656]" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <FiCopy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="font-mono-code overflow-x-auto rounded bg-white p-2.5 text-[11px] leading-relaxed text-[#202B26] border border-[#E2DFD5]">
                      <code>{NOSQL_TEST_SNIPPET}</code>
                    </pre>
                    <p className="mt-1.5 text-[11px] text-[#78817B]">
                      Paste into DevTools Console to test bypass. Change{" "}
                      <code className="font-mono-code text-[#1E493B]">vulnerable</code> to{" "}
                      <code className="font-mono-code text-[#1E493B]">hardened</code> to
                      verify rejection (HTTP 400).
                    </p>
                  </div>
                )}
              </div>

              {/* Current Mode Behavior Indicator */}
              <div
                className={`mt-5 rounded border px-4 py-3 text-xs leading-relaxed ${
                  isVulnerable
                    ? "border-[#B94C45]/30 bg-[#B94C45]/5 text-[#202B26]"
                    : "border-[#2E7656]/30 bg-[#2E7656]/5 text-[#202B26]"
                }`}
              >
                <span
                  className={`mb-1 block text-[10px] font-bold uppercase tracking-wider ${
                    isVulnerable ? "text-[#B94C45]" : "text-[#2E7656]"
                  }`}
                >
                  {isVulnerable
                    ? "Current Behavior · Vulnerable Mode"
                    : "Current Behavior · Hardened Mode"}
                </span>
                {isVulnerable
                  ? concept.vulnerableBehavior
                  : concept.hardenedBehavior}
              </div>
            </div>
          );
        })}
      </div>

      {/* Academic Clarifications Banner */}
      <div className="mt-6 rounded-md border border-[#E2DFD5] bg-[#DCE8DF]/40 p-5 text-xs leading-relaxed text-[#202B26]">
        <div className="flex items-start gap-3">
          <FiInfo className="mt-0.5 h-4 w-4 shrink-0 text-[#1E493B]" />
          <div className="space-y-1">
            <p className="font-semibold text-[#1E493B]">
              Academic Scope & Architecture Clarifications
            </p>
            <p className="text-[#202B26]/85">
              <strong>Application-Level RBAC:</strong> This portal uses one shared
              MongoDB Atlas account (<code className="font-mono-code">readWrite</code> on{" "}
              <code className="font-mono-code">secure_library_demo</code>). Role checks
              between students and admins are enforced at the Express application
              layer rather than via separate MongoDB database users.{" "}
              <strong>One-Way Hashing:</strong> bcrypt hashes cannot be decrypted back
              to plain text. <strong>NoSQL vs. SQL:</strong> The login bypass
              demonstrates MongoDB operator injection, which is distinct from SQL
              injection.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
