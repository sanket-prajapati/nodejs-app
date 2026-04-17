import "./globals.css";

export const metadata = {
  title: "Contact Form Demo",
  description: "Next.js frontend with a separate Node.js backend.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
