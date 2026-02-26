const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("SimpanPinjam", function () {
  async function deploySimpanPinjamFixture() {
    const [owner, user1, user2] = await ethers.getSigners();
    const SimpanPinjam = await ethers.getContractFactory("SimpanPinjam");
    const simpanPinjam = await SimpanPinjam.deploy();
    return { simpanPinjam, owner, user1, user2 };
  }

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      const { simpanPinjam, owner } = await loadFixture(deploySimpanPinjamFixture);
      expect(await simpanPinjam.owner()).to.equal(owner.address);
    });

    it("Should have 5% interest rate by default", async function () {
      const { simpanPinjam } = await loadFixture(deploySimpanPinjamFixture);
      expect(await simpanPinjam.interestRatePercent()).to.equal(5);
    });
  });

  describe("Deposit", function () {
    it("Should allow deposit and update balance", async function () {
      const { simpanPinjam, user1 } = await loadFixture(deploySimpanPinjamFixture);
      const amount = ethers.parseEther("1.0");

      await expect(simpanPinjam.connect(user1).deposit({ value: amount }))
        .to.emit(simpanPinjam, "Deposited")
        .withArgs(user1.address, amount, amount);

      const info = await simpanPinjam.getAccountInfo(user1.address);
      expect(info.depositBalance).to.equal(amount);
    });

    it("Should reject zero deposit", async function () {
      const { simpanPinjam, user1 } = await loadFixture(deploySimpanPinjamFixture);
      await expect(
        simpanPinjam.connect(user1).deposit({ value: 0 })
      ).to.be.revertedWith("Deposit amount must be greater than 0");
    });

    it("Should accumulate multiple deposits", async function () {
      const { simpanPinjam, user1 } = await loadFixture(deploySimpanPinjamFixture);
      const amount = ethers.parseEther("1.0");

      await simpanPinjam.connect(user1).deposit({ value: amount });
      await simpanPinjam.connect(user1).deposit({ value: amount });

      const info = await simpanPinjam.getAccountInfo(user1.address);
      expect(info.depositBalance).to.equal(ethers.parseEther("2.0"));
    });
  });

  describe("Withdraw", function () {
    it("Should allow withdrawal", async function () {
      const { simpanPinjam, user1 } = await loadFixture(deploySimpanPinjamFixture);
      const depositAmt = ethers.parseEther("2.0");
      const withdrawAmt = ethers.parseEther("1.0");

      await simpanPinjam.connect(user1).deposit({ value: depositAmt });

      await expect(simpanPinjam.connect(user1).withdraw(withdrawAmt))
        .to.emit(simpanPinjam, "Withdrawn")
        .withArgs(user1.address, withdrawAmt, ethers.parseEther("1.0"));
    });

    it("Should reject withdrawal exceeding balance", async function () {
      const { simpanPinjam, user1 } = await loadFixture(deploySimpanPinjamFixture);
      await simpanPinjam.connect(user1).deposit({ value: ethers.parseEther("1.0") });

      await expect(
        simpanPinjam.connect(user1).withdraw(ethers.parseEther("2.0"))
      ).to.be.revertedWith("Insufficient deposit balance");
    });
  });

  describe("Borrow", function () {
    it("Should allow borrowing with collateral", async function () {
      const { simpanPinjam, user1, user2 } = await loadFixture(deploySimpanPinjamFixture);

      await simpanPinjam.connect(user2).deposit({ value: ethers.parseEther("10.0") });
      await simpanPinjam.connect(user1).deposit({ value: ethers.parseEther("5.0") });
      const borrowAmt = ethers.parseEther("2.0");

      await expect(simpanPinjam.connect(user1).borrow(borrowAmt))
        .to.emit(simpanPinjam, "Borrowed")
        .withArgs(user1.address, borrowAmt, borrowAmt);

      const info = await simpanPinjam.getAccountInfo(user1.address);
      expect(info.borrowBalance).to.equal(borrowAmt);
      expect(info.interestOwed).to.equal(ethers.parseEther("0.1"));
    });

    it("Should reject borrow without collateral", async function () {
      const { simpanPinjam, user1 } = await loadFixture(deploySimpanPinjamFixture);

      await expect(
        simpanPinjam.connect(user1).borrow(ethers.parseEther("1.0"))
      ).to.be.revertedWith("Must have deposit as collateral");
    });

    it("Should reject borrow exceeding collateral", async function () {
      const { simpanPinjam, user1, user2 } = await loadFixture(deploySimpanPinjamFixture);
      await simpanPinjam.connect(user2).deposit({ value: ethers.parseEther("10.0") });
      await simpanPinjam.connect(user1).deposit({ value: ethers.parseEther("1.0") });

      await expect(
        simpanPinjam.connect(user1).borrow(ethers.parseEther("2.0"))
      ).to.be.revertedWith("Borrow exceeds collateral limit");
    });
  });

  describe("Repay", function () {
    it("Should allow full repayment", async function () {
      const { simpanPinjam, user1, user2 } = await loadFixture(deploySimpanPinjamFixture);

      await simpanPinjam.connect(user2).deposit({ value: ethers.parseEther("10.0") });
      await simpanPinjam.connect(user1).deposit({ value: ethers.parseEther("5.0") });
      await simpanPinjam.connect(user1).borrow(ethers.parseEther("2.0"));

      const repayAmt = ethers.parseEther("2.1");
      await expect(simpanPinjam.connect(user1).repay({ value: repayAmt }))
        .to.emit(simpanPinjam, "Repaid")
        .withArgs(user1.address, repayAmt, 0);

      const info = await simpanPinjam.getAccountInfo(user1.address);
      expect(info.borrowBalance).to.equal(0);
      expect(info.interestOwed).to.equal(0);
    });

    it("Should allow partial repayment (interest first)", async function () {
      const { simpanPinjam, user1, user2 } = await loadFixture(deploySimpanPinjamFixture);

      await simpanPinjam.connect(user2).deposit({ value: ethers.parseEther("10.0") });
      await simpanPinjam.connect(user1).deposit({ value: ethers.parseEther("5.0") });
      await simpanPinjam.connect(user1).borrow(ethers.parseEther("2.0"));

      await simpanPinjam.connect(user1).repay({ value: ethers.parseEther("0.1") });

      const info = await simpanPinjam.getAccountInfo(user1.address);
      expect(info.borrowBalance).to.equal(ethers.parseEther("2.0"));
      expect(info.interestOwed).to.equal(0);
    });
  });

  describe("Platform Stats", function () {
    it("Should return correct platform stats", async function () {
      const { simpanPinjam, user1, user2 } = await loadFixture(deploySimpanPinjamFixture);

      await simpanPinjam.connect(user1).deposit({ value: ethers.parseEther("5.0") });
      await simpanPinjam.connect(user2).deposit({ value: ethers.parseEther("3.0") });

      const stats = await simpanPinjam.getPlatformStats();
      expect(stats._totalDeposits).to.equal(ethers.parseEther("8.0"));
      expect(stats._interestRate).to.equal(5);
    });
  });

  describe("Admin", function () {
    it("Should allow owner to change interest rate", async function () {
      const { simpanPinjam, owner } = await loadFixture(deploySimpanPinjamFixture);

      await expect(simpanPinjam.connect(owner).setInterestRate(10))
        .to.emit(simpanPinjam, "InterestRateUpdated")
        .withArgs(5, 10);
    });

    it("Should reject non-owner from changing interest rate", async function () {
      const { simpanPinjam, user1 } = await loadFixture(deploySimpanPinjamFixture);

      await expect(
        simpanPinjam.connect(user1).setInterestRate(10)
      ).to.be.revertedWith("Only owner can call this");
    });
  });
});
