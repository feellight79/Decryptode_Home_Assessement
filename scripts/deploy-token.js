const hre = require("hardhat");
const path = require("path");
const fs = require("fs");

async function main() {
  console.log("Deploying MockERC20 (test token) on network:", hre.network.name);

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer address:", deployer.address);

  const MockERC20 = await hre.ethers.getContractFactory("MockERC20");
  const token = await MockERC20.deploy("Test Token", "TEST", 18);
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  console.log("MockERC20 deployed to:", tokenAddress);

  const mintAmount = hre.ethers.parseEther("1000");
  await token.mint(deployer.address, mintAmount);
  console.log("Minted 1000 TEST to", deployer.address);

  const envPath = path.join(__dirname, "..", "backend", ".env");
  let vaultAddress = null;
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf8");
    const match = envContent.match(/CONTRACT_ADDRESS=(.+)/);
    if (match) vaultAddress = match[1].trim();
  }
  if (vaultAddress) {
    const approveAmount = hre.ethers.MaxUint256;
    await token.approve(vaultAddress, approveAmount);
    console.log("Approved vault", vaultAddress, "to spend TEST");
  } else {
    console.log("(No CONTRACT_ADDRESS in backend/.env — approve the vault from the app if needed)");
  }

  console.log("\n---");
  console.log("Token Address (use this in the Vault page):", tokenAddress);
  console.log("Next: Paste the token address above into the frontend Vault page.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });