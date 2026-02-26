import { useState } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import { SIMPAN_PINJAM_ABI, CONTRACT_ADDRESS } from "../contract.js";

export default function Deposit() {
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState(null);
  const [submittedAmount, setSubmittedAmount] = useState("");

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

  const handleDeposit = () => {
    if (!amount || parseFloat(amount) <= 0) {
      setStatus({ type: "error", message: "Masukkan jumlah yang valid" });
      return;
    }
    setStatus(null);
    setSubmittedAmount(amount);
    reset();
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: SIMPAN_PINJAM_ABI,
      functionName: "deposit",
      value: parseEther(amount),
    });
  };

  // Derive status from transaction state
  const displayStatus = isSuccess
    ? { type: "success", message: `Berhasil deposit ${submittedAmount} ETH!` }
    : error
    ? { type: "error", message: error.shortMessage || error.message }
    : status;

  return (
    <div className="form-page">
      <div className="form-card">
        <div className="form-header">
          <h3>💰 Simpan (Deposit) ETH</h3>
          <p>Setor ETH ke dalam kontrak sebagai simpanan Anda.</p>
        </div>

        <div className="form-body">
          <div className="input-group">
            <label htmlFor="deposit-amount">Jumlah (ETH)</label>
            <div className="input-wrapper">
              <input
                id="deposit-amount"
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
            {["0.1", "0.5", "1.0", "5.0"].map((val) => (
              <button
                key={val}
                className="quick-btn"
                onClick={() => setAmount(val)}
              >
                {val} ETH
              </button>
            ))}
          </div>

          <button
            className="btn btn-primary btn-full"
            onClick={handleDeposit}
            disabled={isPending || isConfirming || !amount}
          >
            {isPending
              ? "⏳ Menunggu konfirmasi wallet..."
              : isConfirming
              ? "⛏️ Memproses transaksi..."
              : "💰 Deposit ETH"}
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
