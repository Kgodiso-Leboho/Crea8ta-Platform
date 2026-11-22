import { useState } from "react";
import { authService } from "../api/authService";
import { type PageRoute } from "../types";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Icon } from "../components/ui/Icon";

interface ResetPasswordPageProps {
  token: string;
  onNavigate: (page: PageRoute) => void;
}

export const ResetPasswordPage = ({ token, onNavigate }: ResetPasswordPageProps) => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    setError("");

    if (!token) {
      setError("Invalid or missing reset token. Please request a new password reset link.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword(token, newPassword, confirmPassword);
      setSuccess(true);
      window.history.replaceState({}, "", "/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--surface)",
        padding: 24,
      }}
    >
      <div style={{ width: "100%", maxWidth: 440 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              cursor: "pointer",
              marginBottom: 24,
            }}
            onClick={() => onNavigate("landing")}
          >
            <div
              className="gold-gradient"
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="sparkle" size={16} color="#0D0D0D" />
            </div>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: 22,
              }}
            >
              Cre8ta
            </span>
          </div>

          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 28,
              fontWeight: 800,
              marginBottom: 8,
            }}
          >
            Set New Password
          </h1>
          <p style={{ color: "var(--muted)", fontSize: 15 }}>
            Enter and confirm your new password below.
          </p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {success ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: "rgba(0,200,83,0.1)",
                  color: "#00C853",
                  fontSize: 13,
                  textAlign: "center",
                }}
              >
                Password reset successfully. You can now sign in with your new password.
              </div>
              <Button
                variant="gold"
                onClick={() => onNavigate("login")}
                style={{ justifyContent: "center" }}
              >
                Go to Login
              </Button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <Input
                label="New Password"
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setNewPassword(e.target.value)
                }
              />
              <Input
                label="Confirm Password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setConfirmPassword(e.target.value)
                }
              />

              {error && (
                <div
                  style={{
                    fontSize: 12,
                    color: "#FF006E",
                    textAlign: "center",
                    padding: 8,
                    background: "rgba(255,0,110,0.1)",
                    borderRadius: 8,
                  }}
                >
                  {error}
                </div>
              )}

              <Button
                variant="gold"
                onClick={handleSubmit}
                disabled={loading}
                style={{ justifyContent: "center", marginTop: 4 }}
              >
                {loading ? (
                  <Icon name="loader" size={16} className="animate-spin" />
                ) : (
                  "Update Password"
                )}
              </Button>

              <div
                style={{
                  textAlign: "center",
                  paddingTop: 8,
                  borderTop: "1px solid var(--border)",
                  fontSize: 13,
                }}
              >
                <span
                  style={{
                    color: "var(--gold-dark)",
                    fontWeight: 500,
                    cursor: "pointer",
                  }}
                  onClick={() => onNavigate("login")}
                >
                  Back to Login
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};