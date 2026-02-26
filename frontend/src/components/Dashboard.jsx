import { useAccount, useReadContract } from "wagmi";
import { formatEther } from "viem";
import { SIMPAN_PINJAM_ABI, CONTRACT_ADDRESS } from "../contract.js";

export default function Dashboard() {
  const { address } = useAccount();

  const { data: accountInfo, refetch: refetchAccount } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SIMPAN_PINJAM_ABI,
    functionName: "getAccountInfo",
    args: [address],
  });

  const { data: platformStats, refetch: refetchStats } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SIMPAN_PINJAM_ABI,
    functionName: "getPlatformStats",
  });

  const depositBalance = accountInfo ? formatEther(accountInfo[0]) : "0";
  const borrowBalance = accountInfo ? formatEther(accountInfo[1]) : "0";
  const interestOwed = accountInfo ? formatEther(accountInfo[2]) : "0";
  const totalOwed = accountInfo ? formatEther(accountInfo[3]) : "0";

  const totalDeposits = platformStats ? formatEther(platformStats[0]) : "0";
  const totalBorrows = platformStats ? formatEther(platformStats[1]) : "0";
  const poolBalance = platformStats ? formatEther(platformStats[2]) : "0";
  const interestRate = platformStats ? Number(platformStats[3]) : 0;

  return (
    <div className="dashboard">
      {/* User Account Section */}
      <section className="section">
        <h3 className="section-title">💼 Akun Anda</h3>
        <div className="stats-grid">
          <div className="stat-card gradient-blue">
            <div className="stat-label">Saldo Simpanan</div>
            <div className="stat-value">
              {parseFloat(depositBalance).toFixed(4)} ETH
            </div>
            <div className="stat-sub">Deposit Balance</div>
          </div>
          <div className="stat-card gradient-red">
            <div className="stat-label">Jumlah Pinjaman</div>
            <div className="stat-value">
              {parseFloat(borrowBalance).toFixed(4)} ETH
            </div>
            <div className="stat-sub">Borrow Balance</div>
          </div>
          <div className="stat-card gradient-orange">
            <div className="stat-label">Bunga Terutang</div>
            <div className="stat-value">
              {parseFloat(interestOwed).toFixed(4)} ETH
            </div>
            <div className="stat-sub">Interest Owed</div>
          </div>
          <div className="stat-card gradient-purple">
            <div className="stat-label">Total Hutang</div>
            <div className="stat-value">
              {parseFloat(totalOwed).toFixed(4)} ETH
            </div>
            <div className="stat-sub">Pinjaman + Bunga</div>
          </div>
        </div>
      </section>

      {/* Platform Stats Section */}
      <section className="section">
        <h3 className="section-title">🌐 Statistik Platform</h3>
        <div className="stats-grid">
          <div className="stat-card glass">
            <div className="stat-label">Total Simpanan</div>
            <div className="stat-value">
              {parseFloat(totalDeposits).toFixed(4)} ETH
            </div>
          </div>
          <div className="stat-card glass">
            <div className="stat-label">Total Pinjaman</div>
            <div className="stat-value">
              {parseFloat(totalBorrows).toFixed(4)} ETH
            </div>
          </div>
          <div className="stat-card glass">
            <div className="stat-label">Pool Balance</div>
            <div className="stat-value">
              {parseFloat(poolBalance).toFixed(4)} ETH
            </div>
          </div>
          <div className="stat-card glass">
            <div className="stat-label">Suku Bunga</div>
            <div className="stat-value">{interestRate}%</div>
          </div>
        </div>
      </section>

      <button
        className="btn btn-secondary"
        onClick={() => {
          refetchAccount();
          refetchStats();
        }}
      >
        🔄 Refresh Data
      </button>
    </div>
  );
}
