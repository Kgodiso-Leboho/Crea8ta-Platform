import { useState, useEffect, useRef } from "react";
import "./styles/global.css";
import "./styles/animations.css";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { type PageRoute } from "./types";
import { Navbar } from "./components/layout/NavBar";
import { LandingPage } from "./pages/LandingPage";
import { AuthPage } from "./pages/AuthPage";
import { CreatorDashboard } from "./pages/CreatorDashboard";
import { BrandDashboard } from "./pages/BrandDashboard";
import { MarketplacePage } from "./pages/MarketplacePage";
import { AIToolsPage } from "./pages/AIToolsPage";
import { CreatorProfilePage } from "./pages/CreatorProfilePage";
import { VerifyEmail } from "./pages/VerifyEmail";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";

const AppContent = () => {
  const { user, loading } = useAuth();
  const [page, setPage] = useState<PageRoute>("landing");
  const [creatorSection, setCreatorSection] = useState<string>("overview");
  const [brandSection, setBrandSection] = useState<string>("brand-overview");
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | number | undefined>(undefined);
  const [resetToken, setResetToken] = useState<string>(() => {
    return new URLSearchParams(window.location.search).get("token") || "";
  });
  const initialRedirectDone = useRef<boolean>(false);

  useEffect(() => {
    if (window.location.pathname === "/verify-email") {
      setPage("verify-email");
      return;
    }

    if (window.location.pathname === "/reset-password") {
      const token = new URLSearchParams(window.location.search).get("token") || "";
      setResetToken(token);
      setPage("reset-password");
      return;
    }

    if (loading) return;

    if (user) {
      if (!initialRedirectDone.current || page === "login" || page === "register") {
        initialRedirectDone.current = true;
        setPage(user.role === "brand" ? "brand-dashboard" : "creator-dashboard");
      }
    } else {
      initialRedirectDone.current = true;
    }
  }, [loading, user, page]);

  const navigate = (p: PageRoute) => {
    if (
      p !== "reset-password" &&
      p !== "verify-email" &&
      (window.location.pathname === "/reset-password" ||
        window.location.pathname === "/verify-email")
    ) {
      window.history.replaceState({}, "", "/");
    }

    setPage(p);
    if (p === "creator-dashboard") setCreatorSection("overview");
    if (p === "brand-dashboard") setBrandSection("brand-overview");
    if (p !== "creator-profile") setSelectedCreatorId(undefined);
    window.scrollTo(0, 0);
  };

  const handleCreatorSection = (s: string) => {
    setCreatorSection(s);
    setPage("creator-dashboard");
  };

  const handleBrandSection = (s: string) => {
    setBrandSection(s);
    setPage("brand-dashboard");
  };

  const backToDashboardRoute: PageRoute =
    user?.role === "brand" ? "brand-dashboard" : "creator-dashboard";

  const showNavbar =
    page === "landing" || page === "marketplace" || page === "ai-tools";

  return (
    <div className="cre8ta-root">
      {showNavbar && <Navbar onNavigate={navigate} currentPage={page} />}

      {page === "landing" && <LandingPage onNavigate={navigate} />}
      {page === "login" && <AuthPage mode="login" onNavigate={navigate} />}
      {page === "register" && <AuthPage mode="register" onNavigate={navigate} />}
      {page === "verify-email" && <VerifyEmail onNavigate={navigate} />}
      {page === "reset-password" && (
        <ResetPasswordPage token={resetToken} onNavigate={navigate} />
      )}

      {page === "creator-dashboard" && (
        <CreatorDashboard
          section={creatorSection}
          onSection={handleCreatorSection}
          onNavigate={navigate}
        />
      )}

      {page === "creator-profile" && (
        <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 24px" }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => navigate(backToDashboardRoute)}
            style={{ marginBottom: 20 }}
          >
            ← Back to dashboard
          </button>
          <CreatorProfilePage
            onNavigate={navigate}
            creatorId={selectedCreatorId}
          />
        </div>
      )}

      {page === "brand-dashboard" && (
        <BrandDashboard
          section={brandSection}
          onSection={handleBrandSection}
          onNavigate={navigate}
        />
      )}

      {page === "marketplace" && (
        <div style={{ padding: "80px 24px 60px", maxWidth: 1200, margin: "0 auto" }}>
          <MarketplacePage onNavigate={navigate} />
        </div>
      )}

      {page === "ai-tools" && (
        <div style={{ padding: "80px 24px 60px", maxWidth: 900, margin: "0 auto" }}>
          <AIToolsPage />
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}