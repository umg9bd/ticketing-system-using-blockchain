import hre from "hardhat";
import fs from "fs";
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
  console.log("Compiling contracts...");
  await hre.run("compile");
  
  console.log("Deploying TicketSystem...");
  const TicketSystem = await hre.ethers.getContractFactory("TicketSystem");
  
  // Deploying the contract
  const ticketSystem = await TicketSystem.deploy();
  await ticketSystem.waitForDeployment();

  const contractAddress = await ticketSystem.getAddress();
  console.log(`TicketSystem deployed to: ${contractAddress}`);

  // We also save the contract's artifact and address in the frontend directory
  const frontendPath = __dirname + "/../../frontend/src/utils/";
  if (!fs.existsSync(frontendPath)){
      fs.mkdirSync(frontendPath, { recursive: true });
  }

  const contractData = {
      address: contractAddress,
      abi: JSON.parse(fs.readFileSync(__dirname + "/../artifacts/contracts/TicketSystem.sol/TicketSystem.json")).abi
  };

  fs.writeFileSync(
      frontendPath + "ContractInfo.json",
      JSON.stringify(contractData, null, 2)
  );

  console.log("Contract info written to frontend!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
