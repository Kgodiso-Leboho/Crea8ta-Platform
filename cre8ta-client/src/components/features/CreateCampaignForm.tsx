import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useCre8ta } from '../../context/Cre8taContext';
import type { BrandSection, CampaignCategory, SocialPlatform } from '../../types/cre8ta';

const PLATFORMS: SocialPlatform[] = ['Instagram', 'TikTok', 'YouTube', 'X'];
const CATEGORIES: CampaignCategory[] = [
  'Fashion',
  'Tech',
  'Food',
  'Travel',
  'Lifestyle',
  'Fitness',
];

interface CreateCampaignFormProps {
  onNavigateSection: (section: BrandSection) => void;
}

export default function CreateCampaignForm({ onNavigateSection }: CreateCampaignFormProps) {
  const { createCampaign } = useCre8ta();

  const [title, setTitle] = useState('');
  const [budget, setBudget] = useState('');
  const [deliverables, setDeliverables] = useState('2');
  const [platform, setPlatform] = useState<SocialPlatform | ''>('');
  const [category, setCategory] = useState<CampaignCategory | ''>('');
  const [deadline, setDeadline] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [createdTitle, setCreatedTitle] = useState<string | null>(null);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = 'Campaign title is required.';
    const parsedBudget = Number(budget.replace(/[^0-9.]/g, ''));
    if (!parsedBudget || parsedBudget <= 0) next.budget = 'Enter a valid ZAR budget.';
    if (!platform) next.platform = 'Select a target platform.';
    if (!category) next.category = 'Select a category.';
    if (!deadline) next.deadline = 'Set a submission deadline.';
    if (!description.trim()) next.description = 'Add a campaign overview.';
    return { next, parsedBudget };
  };

  const submitCampaign = (status: 'active' | 'draft') => {
    const { next, parsedBudget } = validate();
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setErrors({});
    const requirementLines = requirements
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    createCampaign({
      title: title.trim(),
      description: description.trim(),
      budget: parsedBudget,
      category: category as CampaignCategory,
      platform: platform as SocialPlatform,
      deliverables: Math.max(1, parseInt(deliverables, 10) || 1),
      deadline,
      requirements: requirementLines,
      status,
    });

    setCreatedTitle(title.trim());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitCampaign('active');
  };

  const resetForm = () => {
    setTitle('');
    setBudget('');
    setDeliverables('2');
    setPlatform('');
    setCategory('');
    setDeadline('');
    setDescription('');
    setRequirements('');
    setErrors({});
    setCreatedTitle(null);
  };

  if (createdTitle) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-neutral-200 bg-white p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold text-[#0C0D10]">
          Campaign Created
        </h1>
        <p className="mt-2 text-sm text-[#525866]">
          &ldquo;{createdTitle}&rdquo; is saved and ready in your campaigns list.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigateSection('campaigns')}
            className="cursor-pointer rounded-lg bg-[#EA580C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#C2410C]"
          >
            View My Campaigns
          </button>
          <button
            type="button"
            onClick={resetForm}
            className="cursor-pointer rounded-lg border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-[#0C0D10] hover:border-[#0C0D10]"
          >
            Create Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0C0D10] sm:text-3xl">
          Create a Campaign
        </h1>
        <p className="mt-1 text-sm text-[#525866]">
          Publish a funded brief to the marketplace or save it as a draft for your team.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5 rounded-xl border border-neutral-200 bg-white p-6 sm:p-8"
      >
        <div>
          <label htmlFor="camp-title" className="block text-xs font-semibold text-[#0C0D10]">
            Campaign Title
          </label>
          <input
            id="camp-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Autumn Capsule 2027: Streetwear Lookbook"
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-[#0C0D10] placeholder:text-neutral-400 focus:border-[#EA580C] focus:outline-none"
          />
          {errors.title && <p className="mt-1 text-xs text-red-700">{errors.title}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="camp-budget" className="block text-xs font-semibold text-[#0C0D10]">
              Budget (ZAR)
            </label>
            <input
              id="camp-budget"
              type="number"
              min={500}
              step={500}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="15000"
              className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 font-mono text-sm text-[#0C0D10] tabular-nums placeholder:text-neutral-400 focus:border-[#EA580C] focus:outline-none"
            />
            {errors.budget && <p className="mt-1 text-xs text-red-700">{errors.budget}</p>}
          </div>

          <div>
            <label
              htmlFor="camp-deliverables"
              className="block text-xs font-semibold text-[#0C0D10]"
            >
              Deliverables (Count)
            </label>
            <input
              id="camp-deliverables"
              type="number"
              min={1}
              max={20}
              value={deliverables}
              onChange={(e) => setDeliverables(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 font-mono text-sm text-[#0C0D10] tabular-nums focus:border-[#EA580C] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="camp-platform" className="block text-xs font-semibold text-[#0C0D10]">
              Platform
            </label>
            <select
              id="camp-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as SocialPlatform)}
              className="mt-1.5 w-full cursor-pointer rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
            >
              <option value="">Select</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            {errors.platform && <p className="mt-1 text-xs text-red-700">{errors.platform}</p>}
          </div>

          <div>
            <label htmlFor="camp-category" className="block text-xs font-semibold text-[#0C0D10]">
              Category
            </label>
            <select
              id="camp-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as CampaignCategory)}
              className="mt-1.5 w-full cursor-pointer rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
            >
              <option value="">Select</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.category && <p className="mt-1 text-xs text-red-700">{errors.category}</p>}
          </div>

          <div>
            <label htmlFor="camp-deadline" className="block text-xs font-semibold text-[#0C0D10]">
              Deadline
            </label>
            <input
              id="camp-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 font-mono text-sm text-[#0C0D10] focus:border-[#EA580C] focus:outline-none"
            />
            {errors.deadline && <p className="mt-1 text-xs text-red-700">{errors.deadline}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="camp-desc" className="block text-xs font-semibold text-[#0C0D10]">
            Campaign Brief
          </label>
          <textarea
            id="camp-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Outline the product, creative angle, and key message..."
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-[#0C0D10] placeholder:text-neutral-400 focus:border-[#EA580C] focus:outline-none"
          />
          {errors.description && <p className="mt-1 text-xs text-red-700">{errors.description}</p>}
        </div>

        <div>
          <label htmlFor="camp-req" className="block text-xs font-semibold text-[#0C0D10]">
            Requirements (one per line)
          </label>
          <textarea
            id="camp-req"
            rows={4}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder={'50K+ South African followers\n1 vertical Reel + 2 static frames\n30-day organic usage rights'}
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-[#0C0D10] placeholder:text-neutral-400 focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-neutral-200 pt-5">
          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-[#EA580C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C2410C]"
          >
            Publish Campaign
          </button>
          <button
            type="button"
            onClick={() => submitCampaign('draft')}
            className="cursor-pointer rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-[#0C0D10] hover:border-[#0C0D10]"
          >
            Save as Draft
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('brand-overview')}
            className="ml-auto cursor-pointer text-sm font-medium text-[#525866] hover:text-[#0C0D10]"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
