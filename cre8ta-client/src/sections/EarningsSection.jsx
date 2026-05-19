import { useState, useEffect } from "react";
import { StatCard } from "../components/ui/StatCard";
import { Badge } from "../components/ui/Badge";
import { Avatar } from "../components/ui/Avatar";
import { Icon } from "../components/ui/Icon";
import { Button } from "../components/ui/Button";

const API_URL = "http://localhost:5000/api";

export const EarningsSection = ({ onNavigate }) => {
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState("all");
  const [earningsData, setEarningsData] = useState(null);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    fetchEarnings();
  }, []);

  const fetchEarnings = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/payments/earnings`, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const resData = await response.json();
      if (response.ok) {
        setEarningsData(resData.summary);
        setTransactions(resData.transactions || []);
      }
    } catch (err) {
      console.error("Earnings fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredTransactions = () => {
    if (selectedPeriod === "all") return transactions;
    return transactions.filter(t => t.status === selectedPeriod);
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-ZA', { 
      style: 'currency', 
      currency: 'ZAR',
      maximumFractionDigits: 0 
    }).format(amount);
  };

  if (loading) {
    return (
      <div style={{ animation: "fadeUp .4s ease" }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800, marginBottom: 24 }}>Earnings</h1>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 100, borderRadius: 16 }} />)}
        </div>
      </div>
    );
  }

  return (
    <div style={{ animation: "fadeUp .4s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800 }}>Earnings</h1>
        <Badge variant="orange" icon="trending">
          Balance: {formatAmount(earningsData?.totalEarned || 0)}
        </Badge>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Earned" value={formatAmount(earningsData?.totalEarned || 0)} icon="dollar" color="#FF6B35" />
        <StatCard label="This Month" value={formatAmount(earningsData?.thisMonth || 0)} icon="trending" color="#10B981" />
        <StatCard label="Pending" value={formatAmount(earningsData?.pending || 0)} icon="zap" color="#F59E0B" />
        <StatCard label="Withdrawn" value={formatAmount(earningsData?.withdrawn || 0)} icon="check" color="#3B82F6" />
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button onClick={() => setSelectedPeriod("all")} className={`btn ${selectedPeriod === "all" ? "btn-gold" : "btn-ghost"} btn-sm`}>
          All
        </button>
        <button onClick={() => setSelectedPeriod("paid")} className={`btn ${selectedPeriod === "paid" ? "btn-gold" : "btn-ghost"} btn-sm`}>
          Paid
        </button>
        <button onClick={() => setSelectedPeriod("pending")} className={`btn ${selectedPeriod === "pending" ? "btn-gold" : "btn-ghost"} btn-sm`}>
          Pending
        </button>
      </div>

      <div className="card">
        <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Recent Transactions</h3>
        
        {getFilteredTransactions().length === 0 ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
            <Icon name="R" size={40} style={{ opacity: 0.3 }} />
            <p>No transactions found</p>
          </div>
        ) : (
          getFilteredTransactions().map((t, i) => (
            <div key={t.id || i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 0", borderBottom: i < getFilteredTransactions().length - 1 ? "1px solid var(--border)" : "none" }}>
              <Avatar name={t.brandName} image={t.brandLogo} size={44} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{t.brandName}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{t.campaignTitle}</div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>{new Date(t.date).toLocaleDateString()}</div>
              </div>
              <Badge variant={t.status === "paid" ? "green" : "gold"}>
                {t.status === "paid" ? "Completed" : "Processing"}
              </Badge>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16, color: t.status === "paid" ? "#10B981" : "#F59E0B" }}>
                {formatAmount(t.amount)}
              </div>
            </div>
          ))
        )}
      </div>

      {earningsData?.pending > 0 && (
        <div style={{ marginTop: 24, textAlign: "center" }}>
          <Button variant="gold">Withdraw {formatAmount(earningsData.pending)}</Button>
        </div>
      )}
    </div>
  );
};