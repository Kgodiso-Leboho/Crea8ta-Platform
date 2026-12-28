import React, { useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, Sparkles } from 'lucide-react';
import { aiApi } from '../../lib/apiClient';
import { ASSETS } from '../../data/seedData';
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
    placeholder:
      'e.g. Outdoor streetwear lookbook at golden hour in Maboneng featuring new gum-sole sneakers...',
    samplePrompt:
      'Golden hour streetwear Reel in Maboneng styling minimalist gum-sole runners and an olive canvas weekender tote for Solo Collective SA.',
  },
  {
    id: 'idea',
    label: 'Content Ideas',
    inputLabel: 'Your niche & target audience',
    placeholder:
      'e.g. Cape Town tech & desk-setup creator targeting young African remote workers and filmmakers...',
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
    placeholder:
      'Describe the brand you want to pitch, your metrics, and your proposed deliverable...',
    samplePrompt:
      'Pitching Veld & Vine Roasters (Cape Winelands cold brew) for a 2-part TikTok morning studio routine series. 185K followers, 6.4% engagement, Johannesburg audience.',
  },
];

const PLATFORMS = ['Instagram', 'TikTok', 'YouTube', 'X'] as const;
const TONES = ['Editorial & Crisp', 'Conversational', 'Direct & Commercial'] as const;

interface CardField {
  label: string;
  value: string;
}

interface StructuredCard {
  index: string;
  title: string;
  fields: CardField[];
  bullets: string[];
  paragraphs: string[];
  rawText: string;
}

interface ProseBlock {
  type: 'subject' | 'heading' | 'field' | 'bullet' | 'paragraph';
  label?: string;
  text: string;
}

interface ParsedOutput {
  intro: string[];
  cards: StructuredCard[];
  prose: ProseBlock[];
}

function stripMarkdown(input: string): string {
  return input
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/(^|[\s([{"'])\*([^*\n]+?)\*(?=[\s)\]}",.!?:;]|$)/g, '$1$2')
    .replace(/^\s*[-*•]\s+/gm, '- ')
    .replace(/^\s*[-*_]{3,}\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function cleanHeaderTitle(raw: string): string {
  return raw
    .replace(/^#{1,6}\s*/, '')
    .replace(/\*\*/g, '')
    .replace(/__/g, '')
    .replace(/^\*+|\*+$/g, '')
    .replace(/:\s*$/, '')
    .trim();
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex =
    /(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*|#[A-Za-z0-9_]+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`b-${keyIdx++}`} className="font-semibold text-[#0C0D10]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={`i-${keyIdx++}`} className="italic text-[#0C0D10]">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('#')) {
      nodes.push(
        <span key={`h-${keyIdx++}`} className="font-medium text-[#EA580C]">
          {token}
        </span>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function matchCardStart(line: string): { num: string; title: string } | null {
  const cleaned = line.replace(/^#{1,6}\s*/, '').trim();
  if (!cleaned) return null;

  // Matches: **1. Title**, 1. **Title**, 1. Title, **Option 1: Title**, Concept 1: Title
  const numbered = cleaned.match(
    /^(?:\*\*|__)?(?:(?:Option|Concept|Idea|Caption|Variation)\s+)?(\d{1,2})[.):\-]\s*(.+?)(?:\*\*|__)?$/i
  );
  if (numbered) {
    const title = cleanHeaderTitle(numbered[2]);
    if (title.length > 0 && title.length <= 140) {
      return { num: numbered[1].padStart(2, '0'), title };
    }
  }

  return null;
}

function matchKeyValue(line: string): CardField | null {
  const stripped = line.replace(/^\s*[-*•]\s+/, '').trim();
  const boldField = stripped.match(/^\*\*([^*\n]{2,42}?)(?::)?\*\*\s*:?\s+(.+)$/);
  if (boldField) {
    return {
      label: boldField[1].replace(/:$/, '').trim(),
      value: boldField[2].trim(),
    };
  }

  const plainField = stripped.match(
    /^(Format|Platform|Hook|3-Second Hook|Opening Hook|Brand Angle|CTA|Call to Action|Hashtags|Caption|Visual|Shot List|Deliverable|Target Audience|Bio|Headline|Tagline|Angle|Subject|Tone)\s*:\s+(.+)$/i
  );
  if (plainField) {
    return {
      label: plainField[1].trim(),
      value: plainField[2].trim(),
    };
  }

  return null;
}

function parseStructuredOutput(rawText: string): ParsedOutput {
  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  const intro: string[] = [];
  const cards: StructuredCard[] = [];
  let currentCard: StructuredCard | null = null;
  let currentCardLines: string[] = [];

  const flushCard = () => {
    if (!currentCard) return;
    currentCard.rawText = stripMarkdown(currentCardLines.join('\n'));
    cards.push(currentCard);
    currentCard = null;
    currentCardLines = [];
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || /^[-*_]{3,}$/.test(trimmed)) continue;

    const cardStart = matchCardStart(trimmed);
    if (cardStart) {
      flushCard();
      currentCard = {
        index: cardStart.num,
        title: cardStart.title,
        fields: [],
        bullets: [],
        paragraphs: [],
        rawText: '',
      };
      currentCardLines = [`${cardStart.title}`];
      continue;
    }

    if (currentCard) {
      currentCardLines.push(trimmed);
      const kv = matchKeyValue(trimmed);
      if (kv) {
        currentCard.fields.push(kv);
      } else if (/^[-*•]\s+/.test(trimmed)) {
        currentCard.bullets.push(trimmed.replace(/^[-*•]\s+/, '').trim());
      } else {
        currentCard.paragraphs.push(trimmed);
      }
    } else {
      intro.push(trimmed);
    }
  }

  flushCard();

  if (cards.length > 0) {
    return { intro, cards, prose: [] };
  }

  // Fallback for non-numbered outputs (Brand Pitch emails, Profile rewrites)
  const prose: ProseBlock[] = [];
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || /^[-*_]{3,}$/.test(trimmed)) continue;

    const subjectMatch = trimmed.match(/^(?:\*\*)?Subject(?:\*\*)?\s*:\s*(.+)$/i);
    if (subjectMatch) {
      prose.push({
        type: 'subject',
        label: 'Subject',
        text: cleanHeaderTitle(subjectMatch[1]),
      });
      continue;
    }

    if (/^#{1,6}\s+/.test(trimmed) || (/^\*\*[^*]+\*\*:?$/.test(trimmed) && trimmed.length < 90)) {
      prose.push({
        type: 'heading',
        text: cleanHeaderTitle(trimmed),
      });
      continue;
    }

    const kv = matchKeyValue(trimmed);
    if (kv) {
      prose.push({
        type: 'field',
        label: kv.label,
        text: kv.value,
      });
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      prose.push({
        type: 'bullet',
        text: trimmed.replace(/^[-*•]\s+/, '').trim(),
      });
      continue;
    }

    prose.push({
      type: 'paragraph',
      text: trimmed,
    });
  }

  return { intro: [], cards: [], prose };
}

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
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedCardKey, setCopiedCardKey] = useState<string | null>(null);

  const currentConfig = TOOLS.find((t) => t.id === activeTool) ?? TOOLS[0];
  const currentPrompt = prompts[activeTool];
  const currentOutput = outputs[activeTool];
  const isGenerating = loadingTool === activeTool;

  const parsedOutput = useMemo(
    () => (currentOutput ? parseStructuredOutput(currentOutput) : null),
    [currentOutput]
  );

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

  const handleCopyAll = () => {
    if (!currentOutput) return;
    navigator.clipboard?.writeText(stripMarkdown(currentOutput));
    setCopiedAll(true);
    window.setTimeout(() => setCopiedAll(false), 1800);
  };

  const handleCopyItem = (key: string, text: string) => {
    navigator.clipboard?.writeText(stripMarkdown(text));
    setCopiedCardKey(key);
    window.setTimeout(() => {
      setCopiedCardKey((prev) => (prev === key ? null : prev));
    }, 1800);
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
            src={ASSETS.illusAiStudio}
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
      <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-6">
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
        <div className="mt-6 space-y-4 rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
            <div className="h-4 w-44 animate-pulse rounded bg-neutral-200" />
            <div className="h-8 w-24 animate-pulse rounded-lg bg-neutral-100" />
          </div>
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-neutral-200 bg-[#FAFAFB] p-5"
            >
              <div className="h-4 w-56 animate-pulse rounded bg-neutral-200" />
              <div className="mt-3 space-y-2">
                <div className="h-3 w-full animate-pulse rounded bg-neutral-100" />
                <div className="h-3 w-5/6 animate-pulse rounded bg-neutral-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Formatted Editorial Output */}
      {!isGenerating && parsedOutput && (
        <section
          aria-label="Generated AI Studio results"
          className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white"
        >
          {/* Output Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 bg-[#FAFAFB] px-6 py-4">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#EA580C]" aria-hidden="true" />
              <span className="font-display text-sm font-bold text-[#0C0D10]">
                {currentConfig.label}
              </span>
              <span className="text-neutral-300" aria-hidden="true">
                /
              </span>
              <span className="font-mono text-xs text-[#525866]">
                {platform} · {tone}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => generate(activeTool)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0C0D10] transition-colors hover:border-neutral-400"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate
              </button>
              <button
                type="button"
                onClick={handleCopyAll}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0C0D10] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#EA580C]"
              >
                {copiedAll ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedAll ? 'Copied All' : 'Copy All'}
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Optional Intro Summary */}
            {parsedOutput.intro.length > 0 && (
              <div className="mb-5 space-y-1.5 text-sm leading-relaxed text-[#525866]">
                {parsedOutput.intro.map((line, idx) => (
                  <p key={`intro-${idx}`}>{renderInline(line)}</p>
                ))}
              </div>
            )}

            {/* Structured Numbered Cards (Ideas, Captions, Concepts) */}
            {parsedOutput.cards.length > 0 && (
              <div className="space-y-4">
                {parsedOutput.cards.map((card, cardIdx) => {
                  const cardKey = `${activeTool}-${card.index}-${cardIdx}`;
                  const isCopied = copiedCardKey === cardKey;

                  return (
                    <article
                      key={cardKey}
                      className="rounded-xl border border-neutral-200 bg-[#FAFAFB] p-5 transition-colors hover:border-neutral-300"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-baseline gap-3">
                          <span className="font-mono text-xs font-semibold text-[#EA580C] tabular-nums">
                            {card.index}
                          </span>
                          <h3 className="font-display text-base font-bold leading-snug text-[#0C0D10]">
                            {card.title}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyItem(cardKey, card.rawText)}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#525866] transition-colors hover:border-[#0C0D10] hover:text-[#0C0D10]"
                        >
                          {isCopied ? (
                            <Check className="h-3 w-3 text-emerald-700" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          {isCopied ? 'Copied' : 'Copy'}
                        </button>
                      </div>

                      {card.fields.length > 0 && (
                        <dl className="mt-4 divide-y divide-neutral-200/80 border-t border-neutral-200/80">
                          {card.fields.map((field, fIdx) => (
                            <div
                              key={`${cardKey}-f-${fIdx}`}
                              className="grid gap-1.5 py-2.5 first:pt-3 last:pb-0 sm:grid-cols-12 sm:gap-4"
                            >
                              <dt className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#525866] sm:col-span-3 sm:pt-0.5">
                                {field.label}
                              </dt>
                              <dd className="text-sm leading-relaxed text-[#0C0D10] sm:col-span-9">
                                {renderInline(field.value)}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      )}

                      {card.paragraphs.length > 0 && (
                        <div className="mt-3.5 space-y-2 border-t border-neutral-200/80 pt-3.5 text-sm leading-relaxed text-[#0C0D10]">
                          {card.paragraphs.map((p, pIdx) => (
                            <p key={`${cardKey}-p-${pIdx}`}>{renderInline(p)}</p>
                          ))}
                        </div>
                      )}

                      {card.bullets.length > 0 && (
                        <ul className="mt-3.5 space-y-2 border-t border-neutral-200/80 pt-3.5">
                          {card.bullets.map((item, bIdx) => (
                            <li
                              key={`${cardKey}-b-${bIdx}`}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-[#0C0D10]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EA580C]"
                              />
                              <span>{renderInline(item)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            {/* Editorial Prose Layout (Brand Pitches, Profile Rewrites) */}
            {parsedOutput.prose.length > 0 && (
              <div className="space-y-3.5">
                {parsedOutput.prose.map((block, idx) => {
                  if (block.type === 'subject') {
                    const subjKey = `subject-${idx}`;
                    return (
                      <div
                        key={subjKey}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-[#FAFAFB] px-4 py-3"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#EA580C]">
                            Subject Line
                          </span>
                          <p className="mt-0.5 font-display text-sm font-bold text-[#0C0D10]">
                            {block.text}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyItem(subjKey, block.text)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#525866] hover:border-[#0C0D10] hover:text-[#0C0D10]"
                        >
                          {copiedCardKey === subjKey ? (
                            <Check className="h-3 w-3 text-emerald-700" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          {copiedCardKey === subjKey ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    );
                  }

                  if (block.type === 'heading') {
                    return (
                      <h3
                        key={`h-${idx}`}
                        className="border-t border-neutral-200 pt-4 font-display text-base font-bold text-[#0C0D10] first:border-t-0 first:pt-0"
                      >
                        {block.text}
                      </h3>
                    );
                  }

                  if (block.type === 'field' && block.label) {
                    return (
                      <div
                        key={`f-${idx}`}
                        className="grid gap-1 rounded-lg bg-[#FAFAFB] px-4 py-3 sm:grid-cols-12 sm:gap-4"
                      >
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#525866] sm:col-span-3 sm:pt-0.5">
                          {block.label}
                        </span>
                        <span className="text-sm leading-relaxed text-[#0C0D10] sm:col-span-9">
                          {renderInline(block.text)}
                        </span>
                      </div>
                    );
                  }

                  if (block.type === 'bullet') {
                    return (
                      <div
                        key={`bl-${idx}`}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#0C0D10]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EA580C]"
                        />
                        <span>{renderInline(block.text)}</span>
                      </div>
                    );
                  }

                  return (
                    <p key={`p-${idx}`} className="text-sm leading-relaxed text-[#0C0D10]">
                      {renderInline(block.text)}
                    </p>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
