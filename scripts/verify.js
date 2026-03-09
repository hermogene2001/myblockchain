const { run } = require("hardhat");

async function main() {
  const vaultFactoryAddress = "0x..."; // Replace with deployed address
  await run("verify:verify", {
    address: vaultFactoryAddress,
    constructorArguments: [],
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});