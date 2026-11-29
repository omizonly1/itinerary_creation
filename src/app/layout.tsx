import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Al Goni Tours and Travels — Trip Itinerary Studio",
  description:
    "Crafting Your Perfect Getaway — Create, customize, and export branded travel itineraries for Al Goni Tours and Travels.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#faf7f5] text-[#181412]">
        {children}
      </body>
    </html>
  );
}
