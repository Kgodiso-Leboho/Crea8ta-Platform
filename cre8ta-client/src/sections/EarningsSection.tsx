import { useState, useEffect, useMemo } from "react";
import {
  paymentService,
  type EarningsSummary,
  type Transaction,
  type TransactionStatus,
} from "../api/paymentService";
import { type PageRoute } from "../types";
import { StatCard } from "../components/ui/StatCard";
import { Badge } from "../components/ui/Badge";
import { Avatar } from "../components/ui/Avatar";
import { Icon } from "../components/ui/Icon";
import { Button } from "../components/ui/Button";

type FilterPeriod = "all" | TransactionStatus;

interface EarningsSectionProps {
  onNavigate?: (page: PageRoute) => void;
}

const FILTER_TABS: { id: FilterPeriod; label: string }[] = [
  { id: "all", label: "All" },
  { id: "paid", label: "Paid" },
  { id: "pending", label: "Pending" },
];

const formatAmount = (amount: number): string =>
  new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(amount);

export const EarningsSection = ({}: EarningsSectionProps) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedPeriod, setSelectedPeriod] = useState<FilterPeriod>("all");
  const [earningsData, setEarningsData] = useState<EarningsSummary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const loadEarnings = async () => {
      setLoading(true);
      try {
        const res = await paymentService.getEarnings();
        setEarningsData(res.summary ?? null);
        setTransactions(Array.isArray(res.transactions) ? res.transactions : []);
      } catch {
        setEarningsData(null);
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    };

    loadEarnings();
  }, []);

  const filteredTransactions = useMemo(() => {
    if (selectedPeriod === "all") return transactions;
    return transactions.filter((t) => t.status === selectedPeriod);
  }, [transactions, selectedPeriod]);

  if (loading) {
    return (
      <div style={{ animation: "fadeUp .4s ease" }}>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 26,
            fontWeight: 800,
            marginBottom: 24,
          }}
        >
          Earnings
        </h1>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16,
          }}
        >
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="skeleton"
              style={{ height: 100, borderRadius: 16 }}
            />
          ))}
        </div>
      </div>
    );
  }

  const pendingAmount = earningsData?.pending ?? 0;

  return (
    <div style={{ animation: "fadeUp .4s ease" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 26,
            fontWeight: 800,
          }}
        >
          Earnings
        </h1>
        <Badge variant="orange" icon="trending">
          Balance: {formatAmount(earningsData?.totalEarned ?? 0)}
        </Badge>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <StatCard
          label="Total Earned"
          value={formatAmount(earningsData?.totalEarned ?? 0)}
          icon="dollar"
          color="#FF6B35"
        />
        <StatCard
          label="This Month"
          value={formatAmount(earningsData?.thisMonth ?? 0)}
          icon="trending"
          color="#10B981"
        />
        <StatCard
          label="Pending"
          value={formatAmount(pendingAmount)}
          icon="zap"
          color="#F59E0B"
        />
        <StatCard
          label="Withdrawn"
          value={formatAmount(earningsData?.withdrawn ?? 0)}
          icon="check"
          color="#3B82F6"
        />
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedPeriod(tab.id)}
            className={`btn ${selectedPeriod === tab.id ? "btn-gold" : "btn-ghost"} btn-sm`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="card">
        <h3
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: 16,
            marginBottom: 16,
          }}
        >
          Recent Transactions
        </h3>

        {filteredTransactions.length === 0 ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
            <Icon name="dollar" size={40} style={{ opacity: 0.3, marginBottom: 8 }} />
            <p>No transactions found</p>
          </div>
        ) : (
          filteredTransactions.map((t, i) => (
            <div
              key={t.id || i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "16px 0",
                borderBottom:
                  i < filteredTransactions.length - 1
                    ? "1px solid var(--border)"
                    : "none",
              }}
            >
              <Avatar name={t.brandName} image={t.brandLogo} size={44} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{t.brandName}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>
                  {t.campaignTitle}
                </div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>
                  {new Date(t.date).toLocaleDateString()}
                </div>
              </div>
              <Badge variant={t.status === "paid" ? "green" : "gold"}>
                {t.status === "paid" ? "Completed" : "Processing"}
              </Badge>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 16,
                  color: t.status === "paid" ? "#10B981" : "#F59E0B",
                }}
              >
                {formatAmount(t.amount)}
              </div>
            </div>
          ))
        )}
      </div>

      {pendingAmount > 0 && (
        <div style={{ marginTop: 24, textAlign: "center" }}>
          <Button variant="gold">Withdraw {formatAmount(pendingAmount)}</Button>
        </div>
      )}
    </div>
  );
};