import { useState } from "react";
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { parseEther, formatEther } from "viem";
import { SIMPAN_PINJAM_ABI, CONTRACT_ADDRESS } from "../contract.js";

export default function Repay() {
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState(null);
  const { address } = useAccount();

  const { data: accountInfo } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SIMPAN_PINJAM_ABI,
    functionName: "getAccountInfo",
    args: [address],
  });

  const borrowBalance = accountInfo ? formatEther(accountInfo[1]) : "0";
  const interestOwed = accountInfo ? formatEther(accountInfo[2]) : "0";
  const totalOwed = accountInfo ? formatEther(accountInfo[3]) : "0";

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

  const handleRepay = () => {
    if (!amount || parseFloat(amount) <= 0) {
      setStatus({ type: "error", message: "Masukkan jumlah yang valid" });
      return;
    }
    setStatus(null);
    reset();
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: SIMPAN_PINJAM_ABI,
      functionName: "repay",
      value: parseEther(amount),
    });
  };

  const displayStatus = isSuccess
    ? { type: "success", message: `Berhasil bayar pinjaman!` }
    : error
    ? { type: "error", message: error.shortMessage || error.message }
    : status;

  return (
    <div className="form-page">
      <div className="form-card">
        <div className="form-header">
          <h3>💳 Bayar (Repay) Pinjaman</h3>
          <p>Bayar pinjaman beserta bunga yang terutang.</p>
        </div>

        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Pokok Pinjaman</span>
            <span className="info-value">
              {parseFloat(borrowBalance).toFixed(4)} ETH
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">Bunga Terutang</span>
            <span className="info-value">
              {parseFloat(interestOwed).toFixed(4)} ETH
            </span>
          </div>
          <div className="info-item full-width">
            <span className="info-label">Total Hutang</span>
            <span className="info-value highlight-red">
              {parseFloat(totalOwed).toFixed(4)} ETH
            </span>
          </div>
        </div>

        <div className="form-body">
          <div className="input-group">
            <label htmlFor="repay-amount">Jumlah Pembayaran (ETH)</label>
            <div className="input-wrapper">
              <input
                id="repay-amount"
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

          <div className="quick-amounts">
            <button className="quick-btn" onClick={() => setAmount(totalOwed)}>
              Bayar Semua
            </button>
            <button
              className="quick-btn"
              onClick={() => setAmount(interestOwed)}
            >
              Bunga Saja
            </button>
          </div>

          <button
            className="btn btn-primary btn-full"
            onClick={handleRepay}
            disabled={
              isPending || isConfirming || !amount || parseFloat(totalOwed) <= 0
            }
          >
            {isPending
              ? "⏳ Menunggu konfirmasi wallet..."
              : isConfirming
              ? "⛏️ Memproses transaksi..."
              : "💳 Bayar Pinjaman"}
          </button>

          {parseFloat(totalOwed) <= 0 && (
            <div className="alert alert-success">
              ✅ Tidak ada pinjaman yang harus dibayar. Anda bebas hutang!
            </div>
          )}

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
