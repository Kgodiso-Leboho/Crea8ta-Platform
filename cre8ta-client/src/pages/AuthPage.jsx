import { useState } from "react";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Icon } from "../components/ui/Icon";

const API_URL = "http://localhost:5000/api"; 

export const AuthPage = ({ mode = "login", onNavigate }) => {
  const [step, setStep] = useState(mode === "register" ? 0 : 1);
  const [view, setView] = useState(mode); 
  const [role, setRole] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const validate = () => {
    const e = {};
    if (!form.email) e.email = "Email is required";
    if (view !== "forgot-password" && !form.password) e.password = "Password is required";
    if (view === "register" && !form.name) e.name = "Full name is required";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Invalid email format";
    return e;
  };

  const handleLogin = async () => {
    setLoading(true);
    setErrors({});
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || resData.errors?.[0]?.message || "Login failed");
      }

      // Accessing data from the "data" wrapper sent by your backend
      const { user, accessToken } = resData.data;

      localStorage.setItem("token", accessToken);
      localStorage.setItem("cre8ta_current_user", JSON.stringify(user));
      
      onNavigate(user.role === "brand" ? "brand-dashboard" : "creator-dashboard");
    } catch (err) {
      setErrors({ general: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    setErrors({});
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name: form.name, 
          email: form.email, 
          password: form.password, 
          role 
        }),
      });
      
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || resData.errors?.[0]?.message || "Registration failed");
      }

      // Accessing data from the "data" wrapper sent by your backend
      const { user, accessToken } = resData.data;

      localStorage.setItem("token", accessToken);
      localStorage.setItem("cre8ta_current_user", JSON.stringify(user));
      
      onNavigate(user.role === "brand" ? "brand-dashboard" : "creator-dashboard");
    } catch (err) {
      setErrors({ general: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setLoading(true);
    setErrors({});
    setMessage("");
    try {
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");
      setMessage("Reset link sent! Check your inbox.");
    } catch (err) {
      setErrors({ general: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (view === "login") handleLogin();
    else if (view === "register") handleRegister();
    else if (view === "forgot-password") handleForgotPassword();
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface)", padding: "24px", paddingTop: 88 }}>
      <div style={{ width: "100%", maxWidth: 440 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", marginBottom: 32 }} onClick={() => onNavigate("landing")}>
            <div className="gold-gradient" style={{ width: 36, height: 36, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="sparkle" size={16} color="#0D0D0D" />
            </div>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 22 }}>Cre8ta</span>
          </div>
          
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 800, marginBottom: 8 }}>
            {view === "forgot-password" ? "Reset Password" : step === 0 ? "Who are you?" : view === "login" ? "Welcome back" : `Join as ${role === "brand" ? "Brand" : "Creator"}`}
          </h1>
          <p style={{ color: "var(--muted)", fontSize: 15 }}>
            {view === "forgot-password" ? "Enter your email to receive a recovery link." : step === 0 ? "Choose your role to personalize your experience." : view === "login" ? "Sign in to your Cre8ta account." : "Create your free account today."}
          </p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {step === 0 && view === "register" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[{ id: "creator", icon: "camera", title: "I'm a Creator" }, { id: "brand", icon: "briefcase", title: "I'm a Brand" }].map(r => (
                <div key={r.id} onClick={() => setRole(r.id)} style={{ padding: 20, borderRadius: 12, border: `2px solid ${role === r.id ? "var(--gold)" : "var(--border)"}`, cursor: "pointer", background: role === r.id ? "rgba(245,200,66,.07)" : "var(--white)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: role === r.id ? "rgba(245,200,66,.2)" : "var(--surface-2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icon name={r.icon} size={20} color={role === r.id ? "var(--gold-dark)" : "var(--muted)"} />
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{r.title}</div>
                  </div>
                </div>
              ))}
              <Button variant="gold" onClick={() => role && setStep(1)} disabled={!role} style={{ marginTop: 8, justifyContent: "center" }}>Continue <Icon name="arrow" size={16} /></Button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {view === "register" && (
                <Input label="Full name" placeholder="Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} error={errors.name} />
              )}
              <Input label="Email address" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} error={errors.email} />
              {view !== "forgot-password" && (
                <Input label="Password" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} error={errors.password} />
              )}
              
              {errors.general && <div style={{ fontSize: 12, color: "#FF006E", textAlign: "center", padding: 8, background: "rgba(255,0,110,0.1)", borderRadius: 8 }}>{errors.general}</div>}
              {message && <div style={{ fontSize: 12, color: "#00C853", textAlign: "center", padding: 8, background: "rgba(0,200,83,0.1)", borderRadius: 8 }}>{message}</div>}

              {view === "login" && (
                <div style={{ textAlign: "right", marginTop: -8 }}>
                  <span onClick={() => setView("forgot-password")} style={{ fontSize: 13, color: "var(--gold-dark)", cursor: "pointer", fontWeight: 500 }}>Forgot password?</span>
                </div>
              )}

              <Button variant="gold" onClick={handleSubmit} disabled={loading} style={{ justifyContent: "center", marginTop: 4 }}>
                {loading ? "..." : view === "login" ? "Sign in" : view === "register" ? "Create account" : "Send Reset Link"}
              </Button>
              
              <div style={{ textAlign: "center", paddingTop: 8, borderTop: "1px solid var(--border)", fontSize: 13, color: "var(--muted)" }}>
                <span style={{ color: "var(--gold-dark)", fontWeight: 500, cursor: "pointer" }}
                  onClick={() => {
                    const nextView = view === "login" ? "register" : "login";
                    setView(nextView);
                    setStep(nextView === "register" ? 0 : 1);
                    setErrors({});
                    setMessage("");
                  }}>
                  {view === "login" ? "Don't have an account? Sign up" : "Back to Login"}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};