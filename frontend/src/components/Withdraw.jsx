import { useState } from "react";
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { parseEther, formatEther } from "viem";
import { SIMPAN_PINJAM_ABI, CONTRACT_ADDRESS } from "../contract.js";

export default function Withdraw() {
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState(null);
  const { address } = useAccount();

  const { data: accountInfo } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SIMPAN_PINJAM_ABI,
    functionName: "getAccountInfo",
    args: [address],
  });

  const depositBalance = accountInfo ? formatEther(accountInfo[0]) : "0";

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

  const handleWithdraw = () => {
    if (!amount || parseFloat(amount) <= 0) {
      setStatus({ type: "error", message: "Masukkan jumlah yang valid" });
      return;
    }
    setStatus(null);
    reset();
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: SIMPAN_PINJAM_ABI,
      functionName: "withdraw",
      args: [parseEther(amount)],
    });
  };

  const displayStatus = isSuccess
    ? { type: "success", message: `Berhasil tarik ${amount} ETH!` }
    : error
    ? { type: "error", message: error.shortMessage || error.message }
    : status;

  return (
    <div className="form-page">
      <div className="form-card">
        <div className="form-header">
          <h3>🏧 Tarik (Withdraw) ETH</h3>
          <p>Tarik saldo simpanan Anda dari kontrak.</p>
        </div>

        <div className="balance-info">
          <span>Saldo tersedia:</span>
          <strong>{parseFloat(depositBalance).toFixed(4)} ETH</strong>
        </div>

        <div className="form-body">
          <div className="input-group">
            <label htmlFor="withdraw-amount">Jumlah (ETH)</label>
            <div className="input-wrapper">
              <input
                id="withdraw-amount"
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
            <button
              className="quick-btn"
              onClick={() => setAmount(depositBalance)}
            >
              Max
            </button>
            {["0.1", "0.5", "1.0"].map((val) => (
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
            onClick={handleWithdraw}
            disabled={isPending || isConfirming || !amount}
          >
            {isPending
              ? "⏳ Menunggu konfirmasi wallet..."
              : isConfirming
              ? "⛏️ Memproses transaksi..."
              : "🏧 Withdraw ETH"}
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
