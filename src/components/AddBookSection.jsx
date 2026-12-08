"use client";

import { useState } from "react";
import {
  FiPlusCircle,
  FiShield,
  FiAlertTriangle,
  FiCheckCircle,
  FiAlertCircle,
  FiTerminal,
} from "react-icons/fi";

const XSS_DEMO_PAYLOAD = `<img src=x onerror="alert('XSS Demo')">`;

export default function AddBookSection({
  mode,
  user,
  onBookAdded,
  onOpenAuth,
}) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("Security Engineering");
  const [coverUrl, setCoverUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const isVulnerable = mode === "vulnerable";

  function handleFillXssDemo() {
    setTitle(XSS_DEMO_PAYLOAD);
    setAuthor("Security Lab Test");
    setCategory("XSS Demonstration");
    setCoverUrl("");
    setFeedback(null);
  }

  async function handleAddBook(e) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      const response = await fetch(`/api/${mode}/books`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          author,
          category,
          coverUrl,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setFeedback({
          type: "error",
          status: response.status,
          text: data.message || "Request rejected by server.",
        });
        return;
      }

      setFeedback({
        type: "success",
        status: response.status,
        text: data.message || "Book added to catalog.",
      });
      setTitle("");
      setAuthor("");
      setCoverUrl("");
      onBookAdded();
    } catch (err) {
      setFeedback({
        type: "error",
        status: 500,
        text: "Network error while sending request.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="add-book" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 overflow-hidden rounded-md border border-[#E2DFD5] bg-white lg:grid-cols-12">
        {/* Left Explanation Column */}
        <div className="flex flex-col justify-between border-b border-[#E2DFD5] bg-[#F7F6F0]/70 p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C59A5B]">
              {isVulnerable ? (
                <FiAlertTriangle className="h-3.5 w-3.5 text-[#B94C45]" />
              ) : (
                <FiShield className="h-3.5 w-3.5 text-[#2E7656]" />
              )}
              <span>RBAC & XSS Test Bench</span>
            </div>

            <h2 className="font-editorial text-3xl text-[#202B26]">
              Acquire New Volume
            </h2>

            <p className="text-sm leading-relaxed text-[#78817B]">
              {isVulnerable
                ? "In Vulnerable Mode, the backend route skips role checks completely. Even a regular student can submit a book—and any HTML inserted into the title will execute in the catalog."
                : "In Hardened Mode, the backend inspects your server-side session role. Students receive HTTP 403 Forbidden, and book titles are rendered strictly as escaped text."}
            </p>

            {/* Current Session Role Status Box */}
            <div className="rounded border border-[#E2DFD5] bg-white p-4 text-xs">
              <div className="font-semibold text-[#202B26]">
                Current Session Status
              </div>
              {user ? (
                <div className="mt-1.5 space-y-1 text-[#78817B]">
                  <p>
                    Signed in as <strong className="text-[#202B26]">{user.name}</strong>{" "}
                    (<span className="uppercase font-semibold text-[#1E493B]">{user.role}</span>)
                  </p>
                  {!isVulnerable && user.role !== "admin" && (
                    <p className="text-[#B94C45]">
                      Tip: Try submitting this form as a student to observe the backend
                      returning <strong>HTTP 403 Forbidden</strong>.
                    </p>
                  )}
                </div>
              ) : (
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[#78817B]">
                  <span>Not signed in for this mode.</span>
                  <button
                    type="button"
                    onClick={() => onOpenAuth("student-login")}
                    className="font-semibold text-[#1E493B] underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quick XSS Payload Helper */}
          <div className="mt-6 rounded border border-dashed border-[#C59A5B]/70 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#202B26]">
                <FiTerminal className="h-3.5 w-3.5 text-[#C59A5B]" />
                XSS Test Payload
              </span>
              <button
                type="button"
                onClick={handleFillXssDemo}
                className="text-xs font-semibold text-[#1E493B] underline hover:text-[#315C4B] cursor-pointer"
              >
                Fill XSS Payload
              </button>
            </div>
            <code className="font-mono-code mt-2 block break-all rounded bg-[#F7F6F0] px-2.5 py-1.5 text-[11px] text-[#202B26]">
              {XSS_DEMO_PAYLOAD}
            </code>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="p-6 sm:p-8 lg:col-span-7">
          <form onSubmit={handleAddBook} className="space-y-4">
            {feedback && (
              <div
                className={`flex items-start gap-2.5 rounded border px-4 py-3 text-xs ${
                  feedback.type === "success"
                    ? "border-[#2E7656]/30 bg-[#2E7656]/10 text-[#2E7656]"
                    : "border-[#B94C45]/30 bg-[#B94C45]/10 text-[#B94C45]"
                }`}
              >
                {feedback.type === "success" ? (
                  <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <div>
                  <span className="font-semibold">
                    HTTP {feedback.status}:{" "}
                  </span>
                  <span>{feedback.text}</span>
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202B26]">
                Book Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Designing Data-Intensive Applications"
                className="input input-bordered w-full border-[#D8D4C8] bg-[#F7F6F0]/50 text-sm focus:border-[#1E493B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202B26]">
                  Author
                </label>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Martin Kleppmann"
                  className="input input-bordered w-full border-[#D8D4C8] bg-[#F7F6F0]/50 text-sm focus:border-[#1E493B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202B26]">
                  Category
                </label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Software Engineering"
                  className="input input-bordered w-full border-[#D8D4C8] bg-[#F7F6F0]/50 text-sm focus:border-[#1E493B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202B26]">
                Cover Image URL{" "}
                <span className="font-normal text-[#78817B]">(optional)</span>
              </label>
              <input
                type="text"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="Leave blank to use editorial fallback cover"
                className="input input-bordered w-full border-[#D8D4C8] bg-[#F7F6F0]/50 text-sm focus:border-[#1E493B] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs text-[#78817B]">
                Target endpoint:{" "}
                <code className="font-mono-code text-[11px] text-[#1E493B]">
                  POST /api/{mode}/books
                </code>
              </span>

              <button
                type="submit"
                disabled={loading}
                className="btn border-[#1E493B] bg-[#1E493B] px-6 text-[#F7F6F0] hover:bg-[#315C4B] disabled:opacity-60"
              >
                {loading ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <FiPlusCircle className="h-4 w-4" />
                )}
                <span>{loading ? "Submitting..." : "Add Book to Catalog"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
