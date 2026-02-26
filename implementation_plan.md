# Decentralized Simpan Pinjam (Savings & Lending) dApp

Membangun aplikasi simpan pinjam terdesentralisasi menggunakan Solidity smart contract, Hardhat framework, dan React frontend dengan Wagmi + RainbowKit untuk koneksi wallet.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Smart Contract | Solidity ^0.8.20 |
| Contract Framework | Hardhat |
| API Gateway | Alchemy (configurable) |
| Connection Library | Viem (used by Wagmi internally) |
| React Web3 Hooks | Wagmi v2 |
| Wallet UI | RainbowKit |
| Frontend Framework | React + Vite |
| Styling | Vanilla CSS (premium dark theme) |

---

## Proposed Changes

### Smart Contract (`/contracts`)

#### [NEW] contracts/SimpanPinjam.sol

Smart contract utama dengan fitur:
- **Deposit (Simpan)**: User menyetor ETH ke kontrak, saldo dicatat on-chain
- **Withdraw (Tarik)**: User menarik saldo deposit
- **Borrow (Pinjam)**: User meminjam ETH dari pool (maksimal 50% dari total pool, harus punya collateral/deposit)
- **Repay (Bayar)**: User membayar pinjaman + bunga sederhana (5%)
- **Events**: Emit event untuk setiap transaksi (Deposited, Withdrawn, Borrowed, Repaid)
- **View functions**: Cek saldo deposit, pinjaman, total pool

#### [NEW] hardhat.config.js

Konfigurasi Hardhat:
- Solidity compiler 0.8.20
- Network: localhost (Hardhat node), Sepolia testnet (via Alchemy)
- Account settings

#### [NEW] scripts/deploy.js

Script deployment kontrak ke network yang dipilih.

#### [NEW] test/SimpanPinjam.test.js

Unit test untuk semua fungsi kontrak:
- Test deposit, withdraw, borrow, repay
- Test edge cases (insufficient balance, over-borrow)
- Test events

---

### Frontend (`/frontend`)

#### [NEW] frontend/ (Vite React App)

Dibuat menggunakan `npx create-vite@latest`.

#### [NEW] frontend/src/main.jsx

Entry point dengan provider setup:
- `WagmiProvider` untuk Web3 state
- `RainbowKitProvider` untuk wallet UI
- `QueryClientProvider` untuk caching

#### [NEW] frontend/src/wagmi.js

Konfigurasi Wagmi:
- Chain: Hardhat localhost (chainId 31337) + Sepolia
- Transport: HTTP via Alchemy/default
- Connectors: RainbowKit wallet connectors

#### [NEW] frontend/src/App.jsx

Layout utama dengan:
- Navigation sidebar
- RainbowKit ConnectButton
- Router untuk halaman-halaman

#### [NEW] frontend/src/components/Dashboard.jsx

Halaman dashboard:
- Saldo deposit user
- Jumlah pinjaman user
- Total pool kontrak
- Statistik overview

#### [NEW] frontend/src/components/Deposit.jsx

Form deposit ETH ke kontrak.

#### [NEW] frontend/src/components/Withdraw.jsx

Form withdraw saldo dari kontrak.

#### [NEW] frontend/src/components/Borrow.jsx

Form pinjam ETH dari pool.

#### [NEW] frontend/src/components/Repay.jsx

Form bayar pinjaman.

#### [NEW] frontend/src/components/TransactionHistory.jsx

Menampilkan riwayat transaksi dari contract events.

#### [NEW] frontend/src/index.css

Styling premium dengan:
- Dark theme glassmorphism
- Gradient accents
- Smooth animations & transitions
- Responsive layout

---

## Verification Plan

### Automated Tests

1. **Smart Contract Tests** (Hardhat):
   ```
   cd "e:\Project Individual\web3-simpan-pinjam"
   npx hardhat test
   ```
   Test meliputi: deposit, withdraw, borrow, repay, edge cases, events.

2. **Contract Deployment** ke local node:
   ```
   npx hardhat node
   npx hardhat run scripts/deploy.js --network localhost
   ```

### Manual Verification (Browser)

1. Jalankan Hardhat node lokal → `npx hardhat node`
2. Deploy kontrak → `npx hardhat run scripts/deploy.js --network localhost`
3. Jalankan frontend → `cd frontend && npm run dev`
4. Buka browser, connect wallet via RainbowKit (MetaMask)
5. Test alur: Deposit → Cek Dashboard → Borrow → Repay → Withdraw
