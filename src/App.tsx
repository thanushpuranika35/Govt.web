import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { AppProvider } from "./context/AppContext";
import { AboutPage } from "./pages/AboutPage";
import { AssistantPage } from "./pages/AssistantPage";
import { AuthPage } from "./pages/AuthPage";
import { CitizenPortal } from "./pages/CitizenPortal";
import { ContactPage } from "./pages/ContactPage";
import { GovernanceAnalytics } from "./pages/GovernanceAnalytics";
import { HomePage } from "./pages/HomePage";
import { OfficerDashboard } from "./pages/OfficerDashboard";

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 text-slate-900">
          <Navbar />
          <main className="mx-auto min-h-[65vh] max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/register" element={<CitizenPortal mode="register" />} />
              <Route path="/track" element={<CitizenPortal mode="track" />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/officer" element={<OfficerDashboard mode="officer" />} />
              <Route path="/analytics" element={<GovernanceAnalytics />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
