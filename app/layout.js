import "./globals.css";

export const metadata = {
  title: { default: "Mundane", template: "%s — Mundane" },
  description: "AI handles the mundane. You focus on what actually needs you.",
  openGraph: {
    title: "Mundane",
    description: "AI handles the mundane. You focus on what actually needs you.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}