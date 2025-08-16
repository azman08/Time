// app/layout.js
import "./globals.css";

export const metadata = {
  title: "Progress - Time Visualization",
  description:
    "Interactive visualization of time progress across different scales, from milliseconds to millennia.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
