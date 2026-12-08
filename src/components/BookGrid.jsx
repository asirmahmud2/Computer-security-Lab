"use client";

import { FiSearch, FiX, FiCode, FiShield, FiBook } from "react-icons/fi";
import { Spinner } from "@heroui/react";

export default function BookGrid({
  books,
  loading,
  searchQuery,
  onSearchChange,
  mode,
}) {
  const isVulnerable = mode === "vulnerable";

  return (
    <section id="collection" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Section Header + Search Field */}
      <div className="mb-8 flex flex-col gap-4 border-b border-[#E2DFD5] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C59A5B]">
            <FiBook className="h-3.5 w-3.5" />
            <span>Reading Archive</span>
          </div>
          <h2 className="font-editorial mt-1 text-3xl text-[#202B26] sm:text-4xl">
            Available Volumes
          </h2>
          <p className="mt-1.5 flex items-center gap-2 text-xs text-[#78817B]">
            {isVulnerable ? (
              <>
                <FiCode className="h-3.5 w-3.5 text-[#B94C45]" />
                <span>
                  <strong className="text-[#B94C45]">XSS Demo Active:</strong> Book
                  titles are rendered as raw HTML via{" "}
                  <code className="font-mono-code rounded bg-[#B94C45]/10 px-1 py-0.5 text-[11px] text-[#B94C45]">
                    dangerouslySetInnerHTML
                  </code>
                </span>
              </>
            ) : (
              <>
                <FiShield className="h-3.5 w-3.5 text-[#2E7656]" />
                <span>
                  <strong className="text-[#2E7656]">XSS Protected:</strong> Book
                  titles are safely escaped and rendered as plain React text.
                </span>
              </>
            )}
          </p>
        </div>

        {/* Search Input */}
        <div className="flex w-full items-center gap-3 md:w-80">
          <label className="input input-bordered flex w-full items-center gap-2 border-[#D8D4C8] bg-white focus-within:border-[#1E493B] focus-within:outline-none">
            <FiSearch className="h-4 w-4 text-[#78817B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search books by title..."
              className="grow text-sm text-[#202B26] placeholder:text-[#78817B]"
              aria-label="Search books by title"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="text-[#78817B] hover:text-[#202B26] cursor-pointer"
                aria-label="Clear search"
              >
                <FiX className="h-4 w-4" />
              </button>
            )}
          </label>
        </div>
      </div>

      {/* Loading, Empty, or Responsive Book Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-[#E2DFD5] bg-white py-16">
          <Spinner size="md" className="text-[#1E493B]" />
          <p className="mt-3 text-sm text-[#78817B]">Loading library collection...</p>
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-md border border-[#E2DFD5] bg-white py-14 text-center">
          <p className="font-editorial text-2xl text-[#202B26]">No matching titles found</p>
          <p className="mt-1 text-sm text-[#78817B]">
            Try clearing your search filter or adding a new book below.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {books.map((book) => (
            <article
              key={book._id}
              className="group flex flex-col overflow-hidden rounded-md border border-[#E2DFD5] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#315C4B]/60"
            >
              {/* Consistent 2:3 Cover Image Container */}
              <div className="relative aspect-[2/3] w-full overflow-hidden border-b border-[#E2DFD5] bg-[#DCE8DF]/30">
                <img
                  src={book.coverUrl || "/images/fallback-cover.svg"}
                  alt={`Cover of ${book.title}`}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/images/fallback-cover.svg";
                  }}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.15em] text-[#C59A5B]">
                    {book.category}
                  </span>

                  {/* SECURITY DEMONSTRATION 4: Cross-Site Scripting (XSS) */}
                  {isVulnerable ? (
                    // VULNERABLE: Renders user-supplied title directly as HTML
                    <h3
                      className="font-editorial mt-1.5 text-xl leading-snug text-[#202B26] break-words"
                      dangerouslySetInnerHTML={{ __html: book.title }}
                    />
                  ) : (
                    // HARDENED: React automatically escapes text nodes
                    <h3 className="font-editorial mt-1.5 text-xl leading-snug text-[#202B26] break-words">
                      {book.title}
                    </h3>
                  )}
                </div>

                <p className="mt-3 border-t border-[#F0EDE4] pt-2.5 text-xs font-medium text-[#78817B]">
                  {book.author}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
