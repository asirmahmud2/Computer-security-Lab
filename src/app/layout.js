import "./globals.css";

export const metadata = {
  title: "Athenaeum Portal — Secure Library Lab",
  description:
    "Computer Security Lab demonstrating Vulnerable vs. Hardened web security controls.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="library">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F7F6F0] text-[#202B26] antialiased">
        {children}
      </body>
    </html>
  );
}
