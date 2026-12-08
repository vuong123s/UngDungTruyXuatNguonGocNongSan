import { ethers } from 'ethers';
import env from './env';
import traceabilityABI from '../../abi/Traceability.json';

let provider: ethers.JsonRpcProvider;
let signer: ethers.NonceManager;
let contract: ethers.Contract;

export const isBlockchainConfigured = () =>
  Boolean(env.BLOCKCHAIN_RPC_URL && env.BLOCKCHAIN_PRIVATE_KEY && env.CONTRACT_ADDRESS);

const assertBlockchainConfigured = () => {
  if (!isBlockchainConfigured()) {
    throw new Error(
      'Blockchain chưa được cấu hình. Cần BLOCKCHAIN_RPC_URL, BLOCKCHAIN_PRIVATE_KEY và CONTRACT_ADDRESS.'
    );
  }
};

const getProvider = (): ethers.JsonRpcProvider => {
  if (!provider) {
    provider = new ethers.JsonRpcProvider(env.BLOCKCHAIN_RPC_URL, undefined, {
      staticNetwork: true,
    });
  }
  return provider;
};

const getSigner = (): ethers.NonceManager => {
  assertBlockchainConfigured();
  if (!signer) {
    signer = new ethers.NonceManager(
      new ethers.Wallet(env.BLOCKCHAIN_PRIVATE_KEY, getProvider())
    );
  }
  return signer;
};

const getContract = (): ethers.Contract => {
  assertBlockchainConfigured();
  if (!contract) {
    contract = new ethers.Contract(
      env.CONTRACT_ADDRESS,
      traceabilityABI,
      getSigner()
    );
  }
  return contract;
};

const getReadonlyContract = (): ethers.Contract => {
  assertBlockchainConfigured();
  return new ethers.Contract(
    env.CONTRACT_ADDRESS,
    traceabilityABI,
    getProvider()
  );
};

export { getProvider, getSigner, getContract, getReadonlyContract };
