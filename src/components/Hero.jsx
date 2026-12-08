"use client";

import { FiArrowDown, FiLock, FiUnlock } from "react-icons/fi";
import { Separator } from "@heroui/react";

export default function Hero({ mode, user, onOpenAuth }) {
  const isVulnerable = mode === "vulnerable";

  return (
    <section id="top" className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-8 rounded-md border border-[#E2DFD5] bg-white p-6 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
        {/* Left Editorial Column */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold tracking-wide uppercase ${
                isVulnerable
                  ? "bg-[#B94C45]/10 text-[#B94C45]"
                  : "bg-[#2E7656]/10 text-[#2E7656]"
              }`}
            >
              {isVulnerable ? (
                <FiUnlock className="h-3.5 w-3.5" />
              ) : (
                <FiLock className="h-3.5 w-3.5" />
              )}
              {isVulnerable ? "Mode 01 · Vulnerable" : "Mode 02 · Hardened"}
            </span>
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#C59A5B]">
              Computer Security Lab
            </span>
          </div>

          <h1 className="font-editorial text-4xl leading-[1.08] tracking-tight text-[#202B26] sm:text-5xl">
            A Digital Reading Room Built to Compare{" "}
            <span className="italic text-[#1E493B]">Insecure</span> &{" "}
            <span className="italic text-[#1E493B]">Hardened</span> Code.
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[#78817B] sm:text-base">
            Explore four foundational web security principles inside one curated
            library environment: bcrypt password hashing, application-level role
            enforcement, MongoDB NoSQL injection defense, and Cross-Site
            Scripting protection.
          </p>

          <Separator className="my-2 bg-[#E2DFD5]" />

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#collection"
              className="btn border-[#1E493B] bg-[#1E493B] px-5 text-[#F7F6F0] hover:bg-[#315C4B]"
            >
              <span>Browse Collection</span>
              <FiArrowDown className="h-4 w-4" />
            </a>

            {!user ? (
              <button
                type="button"
                onClick={() => onOpenAuth("student-login")}
                className="btn border-[#D8D4C8] bg-[#F7F6F0] text-[#202B26] hover:border-[#1E493B] hover:bg-[#DCE8DF]/60"
              >
                Student & Admin Portal
              </button>
            ) : (
              <a
                href="#add-book"
                className="btn border-[#D8D4C8] bg-[#F7F6F0] text-[#202B26] hover:border-[#1E493B] hover:bg-[#DCE8DF]/60"
              >
                Test Add Book ({user.role})
              </a>
            )}
          </div>
        </div>

        {/* Right Framed Editorial Photography */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-md border border-[#E2DFD5] bg-[#F7F6F0]">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src="/images/hero-library.jpg"
                alt="Quiet editorial reading room with forest green bookshelves and warm daylight"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between border-t border-[#E2DFD5] bg-[#F7F6F0] px-4 py-2.5 text-xs text-[#78817B]">
              <span>Curated Lab Catalog</span>
              <span className="font-medium text-[#1E493B]">
                Shared MongoDB Atlas Demo
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
