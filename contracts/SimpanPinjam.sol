// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title SimpanPinjam
 * @dev Sistem simpan pinjam terdesentralisasi.
 *      User bisa deposit (simpan) ETH, withdraw, borrow (pinjam), dan repay.
 */
contract SimpanPinjam {
    // ============ State Variables ============
    address public owner;
    uint256 public interestRatePercent = 5; // Bunga 5%

    struct UserAccount {
        uint256 depositBalance;   // Saldo simpanan
        uint256 borrowBalance;    // Saldo pinjaman (pokok)
        uint256 interestOwed;     // Bunga yang harus dibayar
        uint256 lastBorrowTime;   // Waktu pinjaman terakhir
    }

    mapping(address => UserAccount) public accounts;

    uint256 public totalDeposits;
    uint256 public totalBorrows;

    // ============ Events ============
    event Deposited(address indexed user, uint256 amount, uint256 newBalance);
    event Withdrawn(address indexed user, uint256 amount, uint256 newBalance);
    event Borrowed(address indexed user, uint256 amount, uint256 totalBorrow);
    event Repaid(address indexed user, uint256 amount, uint256 remainingBorrow);
    event InterestRateUpdated(uint256 oldRate, uint256 newRate);

    // ============ Modifiers ============
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    // ============ Constructor ============
    constructor() {
        owner = msg.sender;
    }

    // ============ Deposit (Simpan) ============
    /**
     * @dev Menyetor ETH ke kontrak sebagai simpanan.
     */
    function deposit() external payable {
        require(msg.value > 0, "Deposit amount must be greater than 0");

        accounts[msg.sender].depositBalance += msg.value;
        totalDeposits += msg.value;

        emit Deposited(msg.sender, msg.value, accounts[msg.sender].depositBalance);
    }

    // ============ Withdraw (Tarik) ============
    /**
     * @dev Menarik saldo simpanan dari kontrak.
     * @param _amount Jumlah ETH yang ingin ditarik (dalam wei).
     */
    function withdraw(uint256 _amount) external {
        require(_amount > 0, "Withdraw amount must be greater than 0");
        require(accounts[msg.sender].depositBalance >= _amount, "Insufficient deposit balance");

        accounts[msg.sender].depositBalance -= _amount;
        totalDeposits -= _amount;

        (bool sent, ) = payable(msg.sender).call{value: _amount}("");
        require(sent, "Failed to send ETH");

        emit Withdrawn(msg.sender, _amount, accounts[msg.sender].depositBalance);
    }

    // ============ Borrow (Pinjam) ============
    /**
     * @dev Meminjam ETH dari pool.
     *      Syarat: user harus punya deposit sebagai collateral.
     *      Maksimal pinjaman = deposit balance user.
     *      Maksimal pinjaman juga dibatasi oleh 50% total pool.
     * @param _amount Jumlah ETH yang ingin dipinjam (dalam wei).
     */
    function borrow(uint256 _amount) external {
        require(_amount > 0, "Borrow amount must be greater than 0");
        require(accounts[msg.sender].depositBalance > 0, "Must have deposit as collateral");

        uint256 maxBorrowByCollateral = accounts[msg.sender].depositBalance - accounts[msg.sender].borrowBalance;
        require(_amount <= maxBorrowByCollateral, "Borrow exceeds collateral limit");

        uint256 availablePool = address(this).balance;
        require(_amount <= availablePool, "Not enough liquidity in pool");

        // Hitung bunga
        uint256 interest = (_amount * interestRatePercent) / 100;

        accounts[msg.sender].borrowBalance += _amount;
        accounts[msg.sender].interestOwed += interest;
        accounts[msg.sender].lastBorrowTime = block.timestamp;
        totalBorrows += _amount;

        (bool sent, ) = payable(msg.sender).call{value: _amount}("");
        require(sent, "Failed to send ETH");

        emit Borrowed(msg.sender, _amount, accounts[msg.sender].borrowBalance);
    }

    // ============ Repay (Bayar) ============
    /**
     * @dev Membayar pinjaman beserta bunga.
     *      User mengirim ETH untuk membayar pinjaman.
     */
    function repay() external payable {
        require(msg.value > 0, "Repay amount must be greater than 0");
        require(accounts[msg.sender].borrowBalance > 0, "No outstanding borrow");

        uint256 totalOwed = accounts[msg.sender].borrowBalance + accounts[msg.sender].interestOwed;
        require(msg.value <= totalOwed, "Repaying more than owed");

        // Bayar bunga dulu, lalu pokok
        if (msg.value <= accounts[msg.sender].interestOwed) {
            accounts[msg.sender].interestOwed -= msg.value;
        } else {
            uint256 remainingAfterInterest = msg.value - accounts[msg.sender].interestOwed;
            accounts[msg.sender].interestOwed = 0;
            accounts[msg.sender].borrowBalance -= remainingAfterInterest;
            totalBorrows -= remainingAfterInterest;
        }

        emit Repaid(
            msg.sender,
            msg.value,
            accounts[msg.sender].borrowBalance + accounts[msg.sender].interestOwed
        );
    }

    // ============ View Functions ============

    /**
     * @dev Mendapatkan informasi akun user.
     */
    function getAccountInfo(address _user)
        external
        view
        returns (
            uint256 depositBalance,
            uint256 borrowBalance,
            uint256 interestOwed,
            uint256 totalOwed
        )
    {
        UserAccount memory acc = accounts[_user];
        return (
            acc.depositBalance,
            acc.borrowBalance,
            acc.interestOwed,
            acc.borrowBalance + acc.interestOwed
        );
    }

    /**
     * @dev Mendapatkan total ETH di dalam kontrak (pool).
     */
    function getPoolBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @dev Mendapatkan statistik platform.
     */
    function getPlatformStats()
        external
        view
        returns (
            uint256 _totalDeposits,
            uint256 _totalBorrows,
            uint256 _poolBalance,
            uint256 _interestRate
        )
    {
        return (totalDeposits, totalBorrows, address(this).balance, interestRatePercent);
    }

    // ============ Admin Functions ============

    /**
     * @dev Mengubah suku bunga (hanya owner).
     * @param _newRate Suku bunga baru dalam persen.
     */
    function setInterestRate(uint256 _newRate) external onlyOwner {
        require(_newRate <= 100, "Interest rate too high");
        uint256 oldRate = interestRatePercent;
        interestRatePercent = _newRate;
        emit InterestRateUpdated(oldRate, _newRate);
    }

    // Allow contract to receive ETH directly
    receive() external payable {}
}
