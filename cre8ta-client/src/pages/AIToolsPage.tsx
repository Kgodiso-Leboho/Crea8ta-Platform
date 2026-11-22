import { useState } from "react";
import { aiService, type AIToolType } from "../api/aiService";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Skeleton } from "../components/ui/Skeleton";
import { Icon, type IconName } from "../components/ui/Icon";

interface ToolConfig {
  id: AIToolType;
  icon: IconName;
  label: string;
  placeholder: string;
  inputLabel: string;
}

const TOOLS: ToolConfig[] = [
  {
    id: "caption",
    icon: "sparkle",
    label: "Caption Generator",
    placeholder: "e.g. outdoor fashion shoot, golden hour, Cape Town beach...",
    inputLabel: "Post description",
  },
  {
    id: "idea",
    icon: "zap",
    label: "Content Ideas",
    placeholder: "e.g. African fashion creator, targets Gen Z women...",
    inputLabel: "Your niche & audience",
  },
  {
    id: "profile",
    icon: "user",
    label: "Profile Optimizer",
    placeholder: "Paste your current bio or profile details...",
    inputLabel: "Your profile details",
  },
];

export const AIToolsPage = () => {
  const [activeTool, setActiveTool] = useState<AIToolType>("caption");
  const [inputs, setInputs] = useState<Record<AIToolType, string>>({
    caption: "",
    idea: "",
    profile: "",
  });
  const [outputs, setOutputs] = useState<Record<AIToolType, string>>({
    caption: "",
    idea: "",
    profile: "",
  });
  const [errors, setErrors] = useState<Partial<Record<AIToolType, string>>>({});
  const [loading, setLoading] = useState<Partial<Record<AIToolType, boolean>>>({});
  const [copied, setCopied] = useState<Partial<Record<AIToolType, boolean>>>({});

  const generate = async (tool: AIToolType) => {
    const prompt = inputs[tool].trim();
    if (!prompt) return;

    setLoading((prev) => ({ ...prev, [tool]: true }));
    setOutputs((prev) => ({ ...prev, [tool]: "" }));
    setErrors((prev) => ({ ...prev, [tool]: undefined }));

    try {
      const data = await aiService.generate(tool, prompt);
      setOutputs((prev) => ({ ...prev, [tool]: data.result || "" }));
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [tool]: err instanceof Error ? err.message : "Generation failed",
      }));
    } finally {
      setLoading((prev) => ({ ...prev, [tool]: false }));
    }
  };

  const copyOutput = (tool: AIToolType) => {
    const text = outputs[tool];
    if (!text) return;

    navigator.clipboard?.writeText(text);
    setCopied((prev) => ({ ...prev, [tool]: true }));
    setTimeout(() => {
      setCopied((prev) => ({ ...prev, [tool]: false }));
    }, 2000);
  };

  const currentTool = TOOLS.find((t) => t.id === activeTool) || TOOLS[0];
  const isGenerating = Boolean(loading[currentTool.id]);
  const currentOutput = outputs[currentTool.id];
  const currentError = errors[currentTool.id];
  const isCopied = Boolean(copied[currentTool.id]);

  return (
    <div style={{ maxWidth: 800, animation: "fadeUp .4s ease" }}>
      <div style={{ marginBottom: 32 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "linear-gradient(135deg, rgba(245,200,66,.2), rgba(245,200,66,.05))",
            border: "1px solid rgba(245,200,66,.3)",
            borderRadius: 100,
            padding: "6px 14px",
            marginBottom: 12,
          }}
        >
          <Icon name="sparkle" size={14} color="var(--gold-dark)" />
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--gold-dark)" }}>
            Powered by Cre8ta AI
          </span>
        </div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800, marginBottom: 4 }}>
          AI Creator Tools
        </h1>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>
          Your AI-powered toolkit for captions, ideas, and profile growth.
        </p>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
        {TOOLS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTool(t.id)}
            className={`btn ${activeTool === t.id ? "btn-gold" : "btn-ghost"} btn-sm`}
            style={{ gap: 6 }}
          >
            <Icon name={t.icon} size={14} /> {t.label}
          </button>
        ))}
      </div>

      <div key={currentTool.id} style={{ animation: "scaleIn .25s ease" }}>
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: "rgba(245,200,66,.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name={currentTool.icon} size={18} color="var(--gold-dark)" />
            </div>
            <div>
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18 }}>
                {currentTool.label}
              </h2>
            </div>
          </div>

          <Input
            label={currentTool.inputLabel}
            placeholder={currentTool.placeholder}
            value={inputs[currentTool.id]}
            onChange={(e) =>
              setInputs((prev) => ({ ...prev, [currentTool.id]: e.target.value }))
            }
            rows={3}
          />

          <Button
            variant="gold"
            onClick={() => generate(currentTool.id)}
            disabled={isGenerating || !inputs[currentTool.id].trim()}
            style={{ marginTop: 14, justifyContent: "center" }}
          >
            {isGenerating ? (
              "Generating..."
            ) : (
              <>
                <Icon name="sparkle" size={16} /> Generate
              </>
            )}
          </Button>
        </div>

        {currentError && (
          <div
            style={{
              fontSize: 13,
              color: "#FF006E",
              padding: 12,
              background: "rgba(255,0,110,0.1)",
              borderRadius: 10,
              marginBottom: 16,
            }}
          >
            {currentError}
          </div>
        )}

        {isGenerating && (
          <div className="card">
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Skeleton height={13} />
              <Skeleton height={13} width="85%" />
              <Skeleton height={13} width="70%" />
            </div>
          </div>
        )}

        {currentOutput && !isGenerating && (
          <div className="card" style={{ animation: "scaleIn .3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10B981" }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: "#15803D" }}>AI Suggestion</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => copyOutput(currentTool.id)} style={{ gap: 6 }}>
                <Icon name={isCopied ? "check" : "copy"} size={14} />
                {isCopied ? "Copied!" : "Copy"}
              </button>
            </div>
            <div
              style={{
                background: "var(--surface)",
                borderRadius: 10,
                padding: 18,
                fontSize: 14,
                lineHeight: 1.85,
                whiteSpace: "pre-wrap",
                color: "var(--ink)",
              }}
            >
              {currentOutput}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <Button variant="ghost" size="sm" onClick={() => generate(currentTool.id)}>
                Regenerate
              </Button>
            </div>
          </div>
        )}

        {!currentOutput && !isGenerating && !currentError && (
          <div
            className="card"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "48px 24px",
              border: "2px dashed var(--border)",
              background: "var(--surface)",
            }}
          >
            <Icon name={currentTool.icon} size={24} color="var(--gold-dark)" style={{ marginBottom: 16 }} />
            <p style={{ color: "var(--muted)", fontSize: 14, textAlign: "center" }}>
              Enter details and click Generate to use Cre8ta AI.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};