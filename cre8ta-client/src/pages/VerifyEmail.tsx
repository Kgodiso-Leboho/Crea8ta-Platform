import { useEffect, useRef, useState } from "react";
import { authService } from "../api/authService";
import { type PageRoute } from "../types";
import { Icon } from "../components/ui/Icon";
import { Button } from "../components/ui/Button";

type VerificationStatus = "verifying" | "success" | "error";

interface VerifyEmailProps {
  onNavigate: (page: PageRoute) => void;
}

export const VerifyEmail = ({ onNavigate }: VerifyEmailProps) => {
  const [status, setStatus] = useState<VerificationStatus>("verifying");
  const [error, setError] = useState<string>("");
  const hasCalledRef = useRef<boolean>(false);

  useEffect(() => {
    if (hasCalledRef.current) return;
    hasCalledRef.current = true;

    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get("token");

    if (!token) {
      setStatus("error");
      setError("No verification token found.");
      return;
    }

    const verify = async () => {
      try {
        await authService.verifyEmail(token);
        setStatus("success");
      } catch (err) {
        setStatus("error");
        setError(err instanceof Error ? err.message : "Verification failed");
      }
    };

    verify();
  }, []);

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface)", padding: 24 }}>
      <div className="card" style={{ maxWidth: 400, width: "100%", textAlign: "center", padding: 40 }}>
        {status === "verifying" && (
          <>
            <Icon name="loader" size={48} color="var(--gold)" className="animate-spin" />
            <h2 style={{ marginTop: 24, fontWeight: 800 }}>Verifying your email...</h2>
            <p style={{ color: "var(--muted)", marginTop: 8 }}>Please wait while we activate your account.</p>
          </>
        )}

        {status === "success" && (
          <>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(16,185,129,0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto" }}>
              <Icon name="check" size={32} color="#10B981" />
            </div>
            <h2 style={{ marginTop: 24, fontWeight: 800 }}>Account Verified!</h2>
            <p style={{ color: "var(--muted)", marginTop: 8 }}>Your email has been successfully verified. You can now access all features.</p>
            <Button variant="gold" onClick={() => onNavigate("login")} style={{ marginTop: 32, width: "100%", justifyContent: "center" }}>
              Go to Login
            </Button>
          </>
        )}

        {status === "error" && (
          <>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(255,0,110,0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto" }}>
              <Icon name="alert" size={32} color="#FF006E" />
            </div>
            <h2 style={{ marginTop: 24, fontWeight: 800 }}>Verification Failed</h2>
            <p style={{ color: "var(--muted)", marginTop: 8 }}>{error || "The link may be expired or invalid."}</p>
            <Button variant="ghost" onClick={() => onNavigate("landing")} style={{ marginTop: 32, width: "100%", justifyContent: "center" }}>
              Back to Home
            </Button>
          </>
        )}
      </div>
    </div>
  );
};