import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";

// Use chainId 1337 to match MetaMask's built-in "Localhost 8545" network
const hardhatLocalhost = {
  id: 1337,
  name: "Localhost 8545",
  nativeCurrency: {
    decimals: 18,
    name: "Ether",
    symbol: "ETH",
  },
  rpcUrls: {
    default: { http: ["http://127.0.0.1:8545"] },
  },
  testnet: true,
};

export const config = getDefaultConfig({
  appName: "SimpanPinjam DeFi",
  projectId: "simpanpinjam-defi-local",
  chains: [hardhatLocalhost],
  transports: {
    [hardhatLocalhost.id]: http("http://127.0.0.1:8545"),
  },
});
