import { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useCre8ta } from '../../context/Cre8taContext';
import { ASSETS } from '../../data/seedData';

const formatZAR = (amount: number) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(amount);

export default function EarningsView() {
  const { transactions, withdrawPendingFunds } = useCre8ta();
  const [filter, setFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const summary = useMemo(() => {
    const paid = transactions
      .filter((t) => t.status === 'paid')
      .reduce((sum, t) => sum + t.amount, 0);
    const pending = transactions
      .filter((t) => t.status === 'pending')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalEarned = paid + pending;
    const currentMonthPrefix = new Date().toISOString().slice(0, 7);
    const thisMonth = transactions
      .filter((t) => t.date.startsWith(currentMonthPrefix))
      .reduce((sum, t) => sum + t.amount, 0);
    return { totalEarned, thisMonth, pending, withdrawn: paid };
  }, [transactions]);

  const visible = useMemo(
    () => (filter === 'all' ? transactions : transactions.filter((t) => t.status === filter)),
    [transactions, filter]
  );

  const handleWithdraw = () => {
    const result = withdrawPendingFunds();
    if (result.amount > 0) {
      setConfirmation(
        `Initiated ZAR EFT payout of ${formatZAR(result.amount)} across ${result.count} ${
          result.count === 1 ? 'campaign' : 'campaigns'
        }.`
      );
    }
  };

  return (
    <div>
      <div className="grid items-stretch overflow-hidden rounded-2xl border border-neutral-200 bg-white sm:grid-cols-12">
        <div className="h-44 border-b border-neutral-200 bg-[#F7F7F8] sm:col-span-4 sm:h-auto sm:border-r sm:border-b-0">
          <img
            src={ASSETS.illusZarPayouts}
            alt="Editorial illustration of creator earnings growth and ZAR ledger settlements"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
        </div>
        <div className="flex flex-col justify-between gap-4 p-6 sm:col-span-8 sm:flex-row sm:items-center sm:p-7">
          <div>
            <p className="text-xs font-semibold text-[#EA580C]">Direct ZAR Settlements</p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0C0D10] sm:text-3xl">
              Earnings &amp; Payouts
            </h1>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#525866]">
              Brands fund campaign budgets in escrow. Approved deliverables settle directly to your
              South African bank account via EFT with zero FX fees.
            </p>
          </div>

          {summary.pending > 0 && (
            <button
              type="button"
              onClick={handleWithdraw}
              className="inline-flex cursor-pointer items-center gap-2 self-start whitespace-nowrap shrink-0 rounded-lg bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C2410C] sm:self-center"
            >
              Withdraw {formatZAR(summary.pending)}
              <ArrowUpRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {confirmation && (
        <div
          role="status"
          className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            {confirmation}
          </span>
          <button
            type="button"
            onClick={() => setConfirmation(null)}
            className="cursor-pointer text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Summary KPI Grid */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Earned', value: formatZAR(summary.totalEarned) },
          { label: 'This Month', value: formatZAR(summary.thisMonth) },
          { label: 'Available to Withdraw', value: formatZAR(summary.pending) },
          { label: 'Settled via EFT', value: formatZAR(summary.withdrawn) },
        ].map((card) => (
          <div key={card.label} className="rounded-xl border border-neutral-200 bg-white p-5">
            <div className="text-xs font-medium text-[#525866]">{card.label}</div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[#0C0D10] tabular-nums">
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Filter & Transaction Table */}
      <div className="mt-6 rounded-xl border border-neutral-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-6 py-4">
          <h2 className="font-display text-base font-bold text-[#0C0D10]">
            Transaction Ledger
          </h2>
          <div className="inline-flex rounded-lg bg-neutral-100 p-1">
            {(['all', 'paid', 'pending'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                  filter === tab
                    ? 'bg-white text-[#0C0D10] shadow-xs'
                    : 'text-[#525866] hover:text-[#0C0D10]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#525866]">
            No transactions match this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-xs text-[#525866]">
                  <th className="px-6 py-3 font-medium">Campaign &amp; Brand</th>
                  <th className="px-6 py-3 font-medium">Reference</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {visible.map((tx) => (
                  <tr key={tx.id} className="transition-colors hover:bg-neutral-50">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-[#0C0D10]">{tx.brandName}</div>
                      <div className="text-xs text-[#525866]">{tx.campaignTitle}</div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-[#525866] tabular-nums">
                      {tx.reference}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-[#525866] tabular-nums">
                      {new Date(tx.date).toLocaleDateString('en-ZA', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-semibold ${
                          tx.status === 'paid' ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {tx.status === 'paid' ? 'Settled' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-semibold text-[#0C0D10] tabular-nums">
                      {formatZAR(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
