import "./globals.css";

export const metadata = {
  title: "Fitbit Heart Rate Dashboard",
  description: "Een lokaal dashboard voor je Fitbit gegevens",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl">
      <body className="min-h-screen bg-gray-50 text-gray-900 font-sans">
        <main className="max-w-7xl mx-auto p-4 md:p-8">
          {children}
        </main>
      </body>
    </html>
  );
}