import { useEffect, useState } from 'react';
import { useCre8ta } from '../../context/Cre8taContext';
import { ANALYTICS_BY_PERIOD } from '../../data/seedData';
import { analyticsApi, getAccessToken } from '../../lib/apiClient';
import type { AnalyticsPeriod } from '../../types/cre8ta';

const PERIODS: AnalyticsPeriod[] = ['weekly', 'monthly', 'yearly'];

export default function AnalyticsView() {
  const { user, isLiveBackend } = useCre8ta();
  const [period, setPeriod] = useState<AnalyticsPeriod>('weekly');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [liveStats, setLiveStats] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    if (!isLiveBackend || !user || !getAccessToken()) return;
    let cancelled = false;
    const req =
      user.role === 'brand'
        ? analyticsApi.getBrandDashboard()
        : analyticsApi.getCreatorDashboard();
    void req
      .then((res) => {
        if (!cancelled && res.analytics) {
          setLiveStats(res.analytics);
        }
      })
      .catch(() => {
        if (!cancelled) setLiveStats({});
      });
    return () => {
      cancelled = true;
    };
  }, [isLiveBackend, user]);

  const data = ANALYTICS_BY_PERIOD[period];
  const points = isLiveBackend
    ? data.trend.map((p) => ({
        label: p.label,
        value: liveStats?.monthlyViews ? Math.round(liveStats.monthlyViews / 1000) : 0,
      }))
    : data.trend;
  const maxValue = Math.max(...points.map((p) => p.value), 1);

  const chartWidth = 640;
  const chartHeight = 200;
  const padX = 28;
  const padY = 24;

  const getX = (index: number) =>
    points.length === 1
      ? chartWidth / 2
      : padX + (index / (points.length - 1)) * (chartWidth - padX * 2);

  const getY = (value: number) =>
    chartHeight - padY - (value / maxValue) * (chartHeight - padY * 2);

  const polylinePoints = points.map((p, idx) => `${getX(idx)},${getY(p.value)}`).join(' ');
  const areaPath =
    points.length > 1
      ? `M ${getX(0)},${chartHeight - padY} ` +
        points.map((p, idx) => `L ${getX(idx)},${getY(p.value)}`).join(' ') +
        ` L ${getX(points.length - 1)},${chartHeight - padY} Z`
      : '';

  const ageEntries = Object.entries(data.demographics.age);
  const maxAge = Math.max(...ageEntries.map(([, v]) => v), 1);
  const cityEntries = Object.entries(data.demographics.location);

  const stats = isLiveBackend
    ? user?.role === 'brand'
      ? [
          {
            label: 'Total Campaigns',
            value: String(liveStats?.totalCampaigns ?? 0),
            delta: `${liveStats?.activeCampaigns ?? 0} active`,
          },
          {
            label: 'Applications',
            value: String(liveStats?.totalApplications ?? 0),
            delta: `${liveStats?.acceptedApplications ?? 0} accepted`,
          },
          {
            label: 'Acceptance Rate',
            value: `${Math.round(liveStats?.acceptanceRate ?? 0)}%`,
            delta: 'live average',
          },
          {
            label: 'Total Spent',
            value: `R${(liveStats?.totalSpent ?? 0).toLocaleString()}`,
            delta: `${liveStats?.completedPayments ?? 0} settled`,
          },
        ]
      : [
          {
            label: 'Monthly Views',
            value: (liveStats?.monthlyViews ?? 0).toLocaleString(),
            delta: `${(liveStats?.followers ?? 0).toLocaleString()} followers`,
          },
          {
            label: 'Engagement Rate',
            value: `${Number(liveStats?.engagementRate ?? 0).toFixed(1)}%`,
            delta: 'live profile',
          },
          {
            label: 'Applications',
            value: String(liveStats?.totalApplications ?? 0),
            delta: `${liveStats?.acceptedApplications ?? 0} accepted`,
          },
          {
            label: 'Total Earnings',
            value: `R${(liveStats?.totalEarnings ?? 0).toLocaleString()}`,
            delta: `${liveStats?.totalPayments ?? 0} payouts`,
          },
        ]
    : [
        { label: 'Total Reach', value: data.summary.reach, delta: data.summary.reachDelta },
        {
          label: 'Engagement Rate',
          value: data.summary.engagement,
          delta: data.summary.engagementDelta,
        },
        {
          label: 'Deliverables',
          value: data.summary.submissions,
          delta: data.summary.submissionsDelta,
        },
        {
          label: 'Collaborations',
          value: data.summary.collabs,
          delta: data.summary.collabsDelta,
        },
      ];

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0C0D10] sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-[#525866]">
            Reach velocity, engagement benchmarks, and South African city distribution.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Analytics timeframe"
          className="inline-flex self-start rounded-lg bg-neutral-200/70 p-1 sm:self-auto"
        >
          {PERIODS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={period === item}
              onClick={() => {
                setPeriod(item);
                setHoveredIdx(null);
              }}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors duration-150 ${
                period === item
                  ? 'bg-white text-[#0C0D10] shadow-xs'
                  : 'text-[#525866] hover:text-[#0C0D10]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* 4-Column Tabular KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-neutral-200 bg-white p-5"
          >
            <div className="text-xs font-medium text-[#525866]">{stat.label}</div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[#0C0D10] tabular-nums">
              {stat.value}
            </div>
            <div className="mt-1 font-mono text-xs font-medium text-emerald-700 tabular-nums">
              {isLiveBackend ? stat.delta : `${stat.delta} vs previous period`}
            </div>
          </div>
        ))}
      </div>

      {/* Growth Trend SVG Chart */}
      <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-base font-bold text-[#0C0D10]">
            Reach Growth Trend
          </h2>
          <span className="font-mono text-xs text-[#525866] tabular-nums">
            {hoveredIdx !== null
              ? `${points[hoveredIdx].label}: ${points[hoveredIdx].value.toLocaleString()}K impressions`
              : `Peak: ${maxValue.toLocaleString()}K impressions`}
          </span>
        </div>

        <div className="mt-6 w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight + 24}`}
            className="h-56 w-full min-w-[440px]"
            role="img"
            aria-label="Audience reach growth chart"
          >
            {[0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = chartHeight - padY - ratio * (chartHeight - padY * 2);
              return (
                <line
                  key={ratio}
                  x1={padX}
                  x2={chartWidth - padX}
                  y1={y}
                  y2={y}
                  stroke="#E5E7EB"
                  strokeDasharray="3 4"
                />
              );
            })}

            {areaPath && <path d={areaPath} fill="#EA580C" fillOpacity="0.08" />}

            <polyline
              points={polylinePoints}
              fill="none"
              stroke="#EA580C"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {points.map((point, idx) => {
              const cx = getX(idx);
              const cy = getY(point.value);
              const active = hoveredIdx === idx;
              return (
                <g
                  key={point.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <circle cx={cx} cy={cy} r={14} fill="transparent" />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={active ? 6 : 4}
                    fill={active ? '#EA580C' : '#FFFFFF'}
                    stroke="#EA580C"
                    strokeWidth="2.5"
                  />
                  <text
                    x={cx}
                    y={chartHeight + 8}
                    textAnchor="middle"
                    className="fill-[#525866] font-mono text-[11px]"
                  >
                    {point.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Demographics 2-Column Split */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="font-display text-base font-bold text-[#0C0D10]">Audience Age</h2>
          {isLiveBackend ? (
            <p className="mt-6 text-sm text-[#525866]">
              Audience age insights will appear here once campaign impressions are recorded.
            </p>
          ) : (
            <div className="mt-6 grid h-44 grid-cols-4 items-end gap-4">
              {ageEntries.map(([bracket, pct]) => (
                <div key={bracket} className="flex h-full flex-col items-center justify-end gap-2">
                  <span className="font-mono text-xs font-semibold text-[#0C0D10] tabular-nums">
                    {pct}%
                  </span>
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className="w-full rounded-t-md bg-[#0C0D10] transition-opacity hover:bg-[#EA580C]"
                      style={{ height: `${Math.max(12, (pct / maxAge) * 100)}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs text-[#525866]">{bracket}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="font-display text-base font-bold text-[#0C0D10]">Top Reach by City</h2>
          {isLiveBackend ? (
            <p className="mt-6 text-sm text-[#525866]">
              South African city reach distribution will populate as campaigns deliver results.
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {cityEntries.map(([city, pct]) => (
                <div key={city}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#0C0D10]">{city}</span>
                    <span className="font-mono font-semibold text-[#0C0D10] tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                    <div
                      className="h-full rounded-full bg-[#EA580C]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
