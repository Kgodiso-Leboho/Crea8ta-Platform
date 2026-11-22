import { useState, type ChangeEvent } from "react";
import { campaignService } from "../api/campaignService";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Icon } from "../components/ui/Icon";

interface CreateCampaignPageProps {
  onSection: (section: string) => void;
}

interface CampaignFormState {
  title: string;
  budget: string;
  description: string;
  requirements: string;
  platform: string;
  category: string;
  deadline: string;
  deliverables: string;
}

interface CampaignFormErrors {
  title?: string;
  budget?: string;
  description?: string;
  platform?: string;
  category?: string;
  deadline?: string;
  submit?: string;
}

const INITIAL_FORM: CampaignFormState = {
  title: "",
  budget: "",
  description: "",
  requirements: "",
  platform: "",
  category: "",
  deadline: "",
  deliverables: "1",
};

const PLATFORMS = ["Instagram", "TikTok", "YouTube", "Twitter"] as const;
const CATEGORIES = ["Fashion", "Tech", "Food", "Travel", "Lifestyle"] as const;

export const CreateCampaignPage = ({ onSection }: CreateCampaignPageProps) => {
  const [form, setForm] = useState<CampaignFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<CampaignFormErrors>({});
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const updateField =
    (field: keyof CampaignFormState) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleSubmit = async () => {
    const e: CampaignFormErrors = {};
    if (!form.title.trim()) e.title = "Campaign title is required";
    if (!form.budget || Number(form.budget) <= 0) e.budget = "Valid budget is required";
    if (!form.description.trim()) e.description = "Description is required";
    if (!form.platform) e.platform = "Select a platform";
    if (!form.category) e.category = "Select a category";
    if (!form.deadline) e.deadline = "Set a deadline";

    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await campaignService.createCampaign({
        title: form.title.trim(),
        description: form.description.trim(),
        budget: parseFloat(form.budget.replace(/[^0-9.]/g, "")),
        category: form.category,
        platform: form.platform,
        deliverables: Math.max(1, parseInt(form.deliverables, 10) || 1),
        deadline: new Date(form.deadline).toISOString(),
        requirements: form.requirements
          .split("\n")
          .map((r) => r.trim())
          .filter(Boolean),
      });

      setSubmitted(true);
    } catch (error) {
      setErrors({
        submit: error instanceof Error ? error.message : "Failed to create campaign",
      });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(255,0,110,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
          <Icon name="check" size={32} color="#FF006E" />
        </div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Campaign Created! 🎉</h2>
        <p style={{ color: "var(--muted)", marginBottom: 28, textAlign: "center", maxWidth: 360 }}>
          Your campaign "{form.title}" is now live.
        </p>
        <div style={{ display: "flex", gap: 12 }}>
          <Button variant="gold" onClick={() => onSection("campaigns")}>
            View My Campaigns
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setSubmitted(false);
              setForm(INITIAL_FORM);
            }}
          >
            Create Another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 700 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800, marginBottom: 4 }}>Create a Campaign</h1>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>Publish your campaign to the marketplace.</p>
      </div>

      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <Input
          label="Campaign Title"
          placeholder="e.g., Summer Drop 2026"
          value={form.title}
          onChange={updateField("title")}
          error={errors.title}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <Input
            label="Budget (ZAR)"
            type="number"
            placeholder="15000"
            value={form.budget}
            onChange={updateField("budget")}
            error={errors.budget}
          />
          <Input
            label="Deliverables (Count)"
            type="number"
            min={1}
            value={form.deliverables}
            onChange={updateField("deliverables")}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 500 }}>Platform</label>
            <select
              className={`input ${errors.platform ? "error" : ""}`}
              value={form.platform}
              onChange={updateField("platform")}
            >
              <option value="">Select</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            {errors.platform && <span style={{ fontSize: 12, color: "#EF4444" }}>{errors.platform}</span>}
          </div>
          <Input
            label="Deadline"
            type="date"
            value={form.deadline}
            onChange={updateField("deadline")}
            error={errors.deadline}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 500 }}>Category</label>
          <select
            className={`input ${errors.category ? "error" : ""}`}
            value={form.category}
            onChange={updateField("category")}
          >
            <option value="">Select</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {errors.category && <span style={{ fontSize: 12, color: "#EF4444" }}>{errors.category}</span>}
        </div>

        <Input
          label="Description"
          placeholder="Campaign vision..."
          value={form.description}
          onChange={updateField("description")}
          error={errors.description}
          rows={4}
        />

        <Input
          label="Requirements (one per line)"
          placeholder="e.g., 50K+ followers"
          value={form.requirements}
          onChange={updateField("requirements")}
          rows={4}
        />

        <div style={{ display: "flex", gap: 12, paddingTop: 8 }}>
          <Button variant="gold" onClick={handleSubmit} disabled={loading} style={{ flex: 1, justifyContent: "center" }}>
            {loading ? "Publishing..." : "Publish Campaign"}
          </Button>
          <Button variant="ghost" onClick={() => onSection("brand-overview")}>
            Cancel
          </Button>
        </div>

        {errors.submit && <div style={{ color: "#FF006E", fontSize: 13, textAlign: "center" }}>{errors.submit}</div>}
      </div>
    </div>
  );
};