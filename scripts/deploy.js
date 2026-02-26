const hre = require("hardhat");

async function main() {
  console.log("Deploying SimpanPinjam contract...");

  const SimpanPinjam = await hre.ethers.getContractFactory("SimpanPinjam");
  const simpanPinjam = await SimpanPinjam.deploy();

  await simpanPinjam.waitForDeployment();

  const address = await simpanPinjam.getAddress();
  console.log(`SimpanPinjam deployed to: ${address}`);
  console.log("Save this address for frontend configuration!");

  // Verify deployment
  const stats = await simpanPinjam.getPlatformStats();
  console.log(`Interest Rate: ${stats._interestRate}%`);
  console.log(`Pool Balance: ${hre.ethers.formatEther(stats._poolBalance)} ETH`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
