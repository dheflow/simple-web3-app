import { useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import Dashboard from "./components/Dashboard.jsx";
import Deposit from "./components/Deposit.jsx";
import Withdraw from "./components/Withdraw.jsx";
import Borrow from "./components/Borrow.jsx";
import Repay from "./components/Repay.jsx";
import TransactionHistory from "./components/TransactionHistory.jsx";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "deposit", label: "Simpan (Deposit)", icon: "💰" },
  { id: "withdraw", label: "Tarik (Withdraw)", icon: "🏧" },
  { id: "borrow", label: "Pinjam (Borrow)", icon: "🏦" },
  { id: "repay", label: "Bayar (Repay)", icon: "💳" },
  { id: "history", label: "Riwayat", icon: "📜" },
];

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const { isConnected } = useAccount();

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard />;
      case "deposit":
        return <Deposit />;
      case "withdraw":
        return <Withdraw />;
      case "borrow":
        return <Borrow />;
      case "repay":
        return <Repay />;
      case "history":
        return <TransactionHistory />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">🔗</span>
            <h1>SimpanPinjam</h1>
          </div>
          <p className="logo-subtitle">Decentralized Finance</p>
        </div>

        <nav className="nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => setActivePage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="network-badge">
            <span className="network-dot"></span>
            Hardhat Localhost
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="top-bar">
          <h2 className="page-title">
            {NAV_ITEMS.find((n) => n.id === activePage)?.icon}{" "}
            {NAV_ITEMS.find((n) => n.id === activePage)?.label}
          </h2>
          <ConnectButton
            showBalance={true}
            chainStatus="icon"
            accountStatus="address"
          />
        </header>

        <div className="content-area">
          {!isConnected ? (
            <div className="connect-prompt">
              <div className="connect-card">
                <div className="connect-icon">🦊</div>
                <h2>Hubungkan Wallet Anda</h2>
                <p>
                  Hubungkan wallet MetaMask Anda untuk mulai menggunakan
                  platform Simpan Pinjam terdesentralisasi.
                </p>
                <ConnectButton />
              </div>
            </div>
          ) : (
            renderPage()
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
