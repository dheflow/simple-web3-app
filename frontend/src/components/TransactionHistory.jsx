import { useState, useEffect } from "react";
import { useAccount, usePublicClient } from "wagmi";
import { formatEther } from "viem";
import { SIMPAN_PINJAM_ABI, CONTRACT_ADDRESS } from "../contract.js";

const EVENT_NAMES = {
  Deposited: { label: "Deposit", icon: "💰", color: "#22c55e" },
  Withdrawn: { label: "Withdraw", icon: "🏧", color: "#f97316" },
  Borrowed: { label: "Borrow", icon: "🏦", color: "#3b82f6" },
  Repaid: { label: "Repay", icon: "💳", color: "#a855f7" },
};

export default function TransactionHistory() {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEvents() {
      if (!publicClient || !address) return;
      setLoading(true);

      try {
        const allEvents = [];

        // Fetch each event type
        for (const eventName of [
          "Deposited",
          "Withdrawn",
          "Borrowed",
          "Repaid",
        ]) {
          try {
            const logs = await publicClient.getLogs({
              address: CONTRACT_ADDRESS,
              event: SIMPAN_PINJAM_ABI.find(
                (item) => item.type === "event" && item.name === eventName,
              ),
              args: { user: address },
              fromBlock: 0n,
              toBlock: "latest",
            });

            for (const log of logs) {
              const block = await publicClient.getBlock({
                blockNumber: log.blockNumber,
              });
              allEvents.push({
                type: eventName,
                amount: formatEther(log.args.amount || 0n),
                blockNumber: Number(log.blockNumber),
                timestamp: Number(block.timestamp),
                txHash: log.transactionHash,
              });
            }
          } catch (e) {
            console.warn(`Error fetching ${eventName} events:`, e);
          }
        }

        // Sort by block number descending
        allEvents.sort((a, b) => b.blockNumber - a.blockNumber);
        setEvents(allEvents);
      } catch (e) {
        console.error("Error fetching events:", e);
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, [publicClient, address]);

  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="history-page">
      <div className="history-card">
        <div className="form-header">
          <h3>📜 Riwayat Transaksi</h3>
          <p>Semua transaksi Anda di platform SimpanPinjam.</p>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Memuat riwayat transaksi...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>Belum ada transaksi. Mulai dengan deposit ETH!</p>
          </div>
        ) : (
          <div className="events-list">
            {events.map((event, index) => {
              const meta = EVENT_NAMES[event.type];
              return (
                <div key={index} className="event-item">
                  <div
                    className="event-icon"
                    style={{
                      backgroundColor: meta.color + "22",
                      color: meta.color,
                    }}
                  >
                    {meta.icon}
                  </div>
                  <div className="event-details">
                    <div className="event-type">{meta.label}</div>
                    <div className="event-time">
                      {formatTime(event.timestamp)}
                    </div>
                  </div>
                  <div className="event-amount">
                    <span style={{ color: meta.color }}>
                      {event.type === "Deposited" || event.type === "Repaid"
                        ? "-"
                        : "+"}{" "}
                      {parseFloat(event.amount).toFixed(4)} ETH
                    </span>
                  </div>
                  <div className="event-hash">
                    <code title={event.txHash}>
                      {event.txHash.slice(0, 10)}...{event.txHash.slice(-6)}
                    </code>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
