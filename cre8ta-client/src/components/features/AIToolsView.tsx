import { useState } from 'react';
import { Check, Copy, RefreshCw, Sparkles } from 'lucide-react';
import { aiApi } from '../../lib/apiClient';
import type { AIToolType } from '../../types/cre8ta';

interface ToolConfig {
  id: AIToolType;
  label: string;
  inputLabel: string;
  placeholder: string;
  samplePrompt: string;
}

const TOOLS: ToolConfig[] = [
  {
    id: 'caption',
    label: 'Caption Generator',
    inputLabel: 'Post details',
    placeholder: 'e.g. Outdoor streetwear lookbook at golden hour in Maboneng featuring new gum-sole sneakers...',
    samplePrompt:
      'Golden hour streetwear Reel in Maboneng styling minimalist gum-sole runners and an olive canvas weekender tote for Solo Collective SA.',
  },
  {
    id: 'idea',
    label: 'Content Ideas',
    inputLabel: 'Your niche & target audience',
    placeholder: 'e.g. Cape Town tech & desk-setup creator targeting young African remote workers and filmmakers...',
    samplePrompt:
      'Cape Town tech and audio gear creator reaching South African creators aged 20-32 looking for reliable mobile shoot rigs under R5,000.',
  },
  {
    id: 'profile',
    label: 'Profile Optimizer',
    inputLabel: 'Current bio or profile summary',
    placeholder: 'Paste your current bio, follower count, city, and core content pillars...',
    samplePrompt:
      'Fashion & lifestyle creator in Joburg, 185K followers, I post outfits and coffee spots. DM for collabs.',
  },
  {
    id: 'pitch',
    label: 'Brand Pitch',
    inputLabel: 'Brand & campaign angle',
    placeholder: 'Describe the brand you want to pitch, your metrics, and your proposed deliverable...',
    samplePrompt:
      'Pitching Veld & Vine Roasters (Cape Winelands cold brew) for a 2-part TikTok morning studio routine series. 185K followers, 6.4% engagement, Johannesburg audience.',
  },
];

const PLATFORMS = ['Instagram', 'TikTok', 'YouTube', 'X'] as const;
const TONES = ['Editorial & Crisp', 'Conversational', 'Direct & Commercial'] as const;

export default function AIToolsView() {
  const [activeTool, setActiveTool] = useState<AIToolType>('caption');
  const [platform, setPlatform] = useState<(typeof PLATFORMS)[number]>('Instagram');
  const [tone, setTone] = useState<(typeof TONES)[number]>('Editorial & Crisp');
  const [prompts, setPrompts] = useState<Record<AIToolType, string>>({
    caption: '',
    idea: '',
    profile: '',
    pitch: '',
  });
  const [outputs, setOutputs] = useState<Record<AIToolType, string>>({
    caption: '',
    idea: '',
    profile: '',
    pitch: '',
  });
  const [loadingTool, setLoadingTool] = useState<AIToolType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const currentConfig = TOOLS.find((t) => t.id === activeTool) ?? TOOLS[0];
  const currentPrompt = prompts[activeTool];
  const currentOutput = outputs[activeTool];
  const isGenerating = loadingTool === activeTool;

  const generate = async (toolId: AIToolType, overridePrompt?: string) => {
    const promptText = (overridePrompt ?? prompts[toolId]).trim();
    if (!promptText) return;

    setLoadingTool(toolId);
    setError(null);

    try {
      const payload = await aiApi.generate({
        toolType: toolId,
        prompt: promptText,
        platform,
        tone,
      });

      setOutputs((prev) => ({ ...prev, [toolId]: payload.result || '' }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Studio right now.');
    } finally {
      setLoadingTool(null);
    }
  };

  const handleCopy = () => {
    if (!currentOutput) return;
    navigator.clipboard?.writeText(currentOutput);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const useSample = () => {
    setPrompts((prev) => ({ ...prev, [activeTool]: currentConfig.samplePrompt }));
    setError(null);
  };

  return (
    <div className="max-w-4xl">
      <div className="grid items-stretch overflow-hidden rounded-2xl border border-neutral-200 bg-white sm:grid-cols-12">
        <div className="h-44 border-b border-neutral-200 bg-[#F7F7F8] sm:col-span-5 sm:h-auto sm:border-r sm:border-b-0">
          <img
            src="/src/assets/images/illus_ai_studio_1798451564035.jpg"
            alt="Editorial illustration of a creator studio desk with camera, microphone, and script notebook"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
        </div>
        <div className="flex flex-col justify-center p-6 sm:col-span-7 sm:p-7">
          <p className="text-xs font-semibold text-[#EA580C]">Cre8ta AI Studio</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0C0D10] sm:text-3xl">
            AI Creator Studio
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#525866]">
            Generate captions, shoot-ready video concepts, bio rewrites, and brand pitches tuned for
            South African audiences.
          </p>
        </div>
      </div>

      {/* Segmented Interactive Tool Selector */}
      <div
        role="tablist"
        aria-label="AI Studio tools"
        className="mt-6 inline-flex flex-wrap gap-1 rounded-xl bg-neutral-200/70 p-1"
      >
        {TOOLS.map((tool) => {
          const active = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveTool(tool.id);
                setError(null);
              }}
              className={`cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
                active
                  ? 'bg-white text-[#0C0D10] shadow-xs'
                  : 'text-[#525866] hover:text-[#0C0D10]'
              }`}
            >
              {tool.label}
            </button>
          );
        })}
      </div>

      {/* Input Panel */}
      <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ai-platform" className="block text-xs font-semibold text-[#0C0D10]">
              Target platform
            </label>
            <select
              id="ai-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as (typeof PLATFORMS)[number])}
              className="mt-1.5 w-full cursor-pointer rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ai-tone" className="block text-xs font-semibold text-[#0C0D10]">
              Voice &amp; tone
            </label>
            <select
              id="ai-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value as (typeof TONES)[number])}
              className="mt-1.5 w-full cursor-pointer rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="ai-prompt" className="text-xs font-semibold text-[#0C0D10]">
              {currentConfig.inputLabel}
            </label>
            <button
              type="button"
              onClick={useSample}
              className="cursor-pointer text-xs font-medium text-[#EA580C] hover:text-[#C2410C]"
            >
              Load example brief
            </button>
          </div>
          <textarea
            id="ai-prompt"
            rows={4}
            value={currentPrompt}
            onChange={(e) =>
              setPrompts((prev) => ({ ...prev, [activeTool]: e.target.value }))
            }
            placeholder={currentConfig.placeholder}
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#0C0D10] placeholder:text-neutral-400 focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <span className="font-mono text-xs text-[#525866] tabular-nums">
            {currentPrompt.length}/2000
          </span>
          <button
            type="button"
            disabled={isGenerating || !currentPrompt.trim()}
            onClick={() => generate(activeTool)}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#EA580C] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {isGenerating ? 'Generating...' : 'Generate'}
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Loading Skeleton */}
      {isGenerating && (
        <div className="mt-5 rounded-xl border border-neutral-200 bg-white p-6">
          <div className="h-3 w-32 animate-pulse rounded bg-neutral-200" />
          <div className="mt-4 space-y-2.5">
            <div className="h-3.5 w-full animate-pulse rounded bg-neutral-100" />
            <div className="h-3.5 w-11/12 animate-pulse rounded bg-neutral-100" />
            <div className="h-3.5 w-4/5 animate-pulse rounded bg-neutral-100" />
            <div className="h-3.5 w-2/3 animate-pulse rounded bg-neutral-100" />
          </div>
        </div>
      )}

      {/* Generated Output */}
      {!isGenerating && currentOutput && (
        <div className="mt-5 rounded-xl border border-neutral-200 bg-white p-6">
          <div className="flex items-center justify-between gap-4 border-b border-neutral-200 pb-4">
            <span className="text-xs font-semibold text-[#0C0D10]">
              {currentConfig.label} · {platform}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => generate(activeTool)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-[#0C0D10] hover:border-neutral-400"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0C0D10] px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#0C0D10]">
            {currentOutput}
          </div>
        </div>
      )}

    </div>
  );
}
