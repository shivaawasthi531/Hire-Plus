import "./globals.css";
import Navbar from "../components/Navbar";
import ProfileCompletionModal from "../components/ProfileCompletionModal";
import { AuthProvider } from "../context/AuthContext";

export const metadata = {
  title: "Pathway | Placement Portal",
  description: "Find your next opportunity with Pathway.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          <ProfileCompletionModal />
          <main className="min-h-[calc(100vh-72px)]">{children}</main>
          <footer className="border-t border-slate-100 bg-white py-7 text-center text-xs text-slate-500">Pathway Placement Portal · Connecting talent with opportunity</footer>
        </AuthProvider>
      </body>
    </html>
  );
}
