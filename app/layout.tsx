import "./globals.css";
import "./welcome.css";
export const metadata = {
  title: "Harbour Medical Centre | Patient and staff access",
  description:
    "Hospital information management system for synthetic training records",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
