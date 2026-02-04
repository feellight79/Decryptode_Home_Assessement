const hre = require("hardhat");

async function main() {
  console.log("Deploying TokenVault contract...");

  const TokenVault = await hre.ethers.getContractFactory("TokenVault");
  
  const tokenVault = await TokenVault.deploy();
  
  await tokenVault.waitForDeployment();
  
  const address = await tokenVault.getAddress();
  
  console.log("TokenVault deployed to:", address);
  console.log("\nContract Address:", address);
  console.log("\nNext steps:");
  console.log("1. Copy the contract address above");
  console.log("2. Update backend/.env with CONTRACT_ADDRESS=" + address);
  console.log("3. Copy the ABI from artifacts/contracts/TokenVault.sol/TokenVault.json");
  console.log("4. Update backend/src/config/blockchain.js with the ABI");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });