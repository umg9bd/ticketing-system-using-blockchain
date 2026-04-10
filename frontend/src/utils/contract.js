import { ethers } from 'ethers';
import ContractInfo from './ContractInfo.json';

// Return read-only provider
export const getProvider = () => {
  if (typeof window !== 'undefined' && window.ethereum) {
    // Use "any" to prevent ethers from crashing if the network changes underneath it
    return new ethers.BrowserProvider(window.ethereum, "any");
  }
  return new ethers.JsonRpcProvider('http://127.0.0.1:8545');
};

export const switchToHardhat = async () => {
  if (typeof window === 'undefined' || !window.ethereum) return;
  
  // 31337 in hex is 0x7a69
  const chainIdHex = '0x7a69';

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: chainIdHex }],
    });
  } catch (switchError) {
    // 4902 means the chain is not added to MetaMask yet
    if (switchError.code === 4902) {
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: chainIdHex,
              chainName: 'Hardhat Local Network',
              rpcUrls: ['http://127.0.0.1:8545/'],
              nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
            },
          ],
        });
      } catch (addError) {
        console.error("Failed to add Hardhat network", addError);
      }
    } else {
      console.error("Failed to switch to Hardhat network", switchError);
    }
  }
};

// Return a contract instance
export const getContract = async (withSigner = false) => {
  if (withSigner) {
    // FORCE MetaMask to use Hardhat before we ask it to sign anything
    await switchToHardhat();
    const provider = getProvider();
    const signer = await provider.getSigner();
    return new ethers.Contract(ContractInfo.address, ContractInfo.abi, signer);
  }
  
  const provider = getProvider();
  return new ethers.Contract(ContractInfo.address, ContractInfo.abi, provider);
};
