import { useState } from "react";
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { parseEther, formatEther } from "viem";
import { SIMPAN_PINJAM_ABI, CONTRACT_ADDRESS } from "../contract.js";

export default function Borrow() {
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState(null);
  const { address } = useAccount();

  const { data: accountInfo } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SIMPAN_PINJAM_ABI,
    functionName: "getAccountInfo",
    args: [address],
  });

  const { data: platformStats } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SIMPAN_PINJAM_ABI,
    functionName: "getPlatformStats",
  });

  const depositBalance = accountInfo ? formatEther(accountInfo[0]) : "0";
  const currentBorrow = accountInfo ? formatEther(accountInfo[1]) : "0";
  const maxBorrow = accountInfo
    ? formatEther(accountInfo[0] - accountInfo[1])
    : "0";
  const interestRate = platformStats ? Number(platformStats[3]) : 5;

  const {
    data: hash,
    writeContract,
    isPending,
    error,
    reset,
  } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const handleBorrow = () => {
    if (!amount || parseFloat(amount) <= 0) {
      setStatus({ type: "error", message: "Masukkan jumlah yang valid" });
      return;
    }
    setStatus(null);
    reset();
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: SIMPAN_PINJAM_ABI,
      functionName: "borrow",
      args: [parseEther(amount)],
    });
  };

  const estimatedInterest = amount
    ? (parseFloat(amount) * interestRate) / 100
    : 0;

  const displayStatus = isSuccess
    ? { type: "success", message: `Berhasil pinjam ${amount} ETH!` }
    : error
    ? { type: "error", message: error.shortMessage || error.message }
    : status;

  return (
    <div className="form-page">
      <div className="form-card">
        <div className="form-header">
          <h3>🏦 Pinjam (Borrow) ETH</h3>
          <p>
            Pinjam ETH dari pool. Deposit Anda sebagai jaminan (collateral).
          </p>
        </div>

        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Deposit (Collateral)</span>
            <span className="info-value">
              {parseFloat(depositBalance).toFixed(4)} ETH
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">Pinjaman Saat Ini</span>
            <span className="info-value">
              {parseFloat(currentBorrow).toFixed(4)} ETH
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">Maks Pinjaman</span>
            <span className="info-value highlight">
              {parseFloat(maxBorrow).toFixed(4)} ETH
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">Suku Bunga</span>
            <span className="info-value">{interestRate}%</span>
          </div>
        </div>

        <div className="form-body">
          <div className="input-group">
            <label htmlFor="borrow-amount">Jumlah Pinjaman (ETH)</label>
            <div className="input-wrapper">
              <input
                id="borrow-amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={isPending || isConfirming}
              />
              <span className="input-suffix">ETH</span>
            </div>
          </div>

          {amount && parseFloat(amount) > 0 && (
            <div className="estimate-box">
              <div className="estimate-row">
                <span>Jumlah Pinjaman</span>
                <span>{parseFloat(amount).toFixed(4)} ETH</span>
              </div>
              <div className="estimate-row">
                <span>Bunga ({interestRate}%)</span>
                <span>{estimatedInterest.toFixed(4)} ETH</span>
              </div>
              <div className="estimate-row total">
                <span>Total Bayar Nanti</span>
                <span>
                  {(parseFloat(amount) + estimatedInterest).toFixed(4)} ETH
                </span>
              </div>
            </div>
          )}

          <button
            className="btn btn-primary btn-full"
            onClick={handleBorrow}
            disabled={isPending || isConfirming || !amount}
          >
            {isPending
              ? "⏳ Menunggu konfirmasi wallet..."
              : isConfirming
              ? "⛏️ Memproses transaksi..."
              : "🏦 Pinjam ETH"}
          </button>

          {displayStatus && (
            <div className={`alert alert-${displayStatus.type}`}>
              {displayStatus.type === "success" ? "✅" : "❌"}{" "}
              {displayStatus.message}
            </div>
          )}

          {hash && (
            <div className="tx-hash">
              <span>TX Hash:</span>
              <code>{hash}</code>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
