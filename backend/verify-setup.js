import dotenv from 'dotenv';
dotenv.config();

import { getContract, getProvider } from './src/config/blockchain.js';

async function verify() {
  console.log('Verifying setup...\n');
  
  console.log('Environment:');
  console.log('  RPC_URL:', process.env.RPC_URL);
  console.log('  CONTRACT_ADDRESS:', process.env.CONTRACT_ADDRESS);
  console.log('');
  
  const provider = getProvider();
  const block = await provider.getBlockNumber();
  console.log('✓ RPC connected, block:', block);
  
  const contract = getContract();
  if (!contract) {
    console.error('✗ Contract is null!');
    return;
  }
  
  console.log('✓ Contract instance created');
  const paused = await contract.paused();
  console.log('✓ Contract call successful, paused:', paused);
  console.log('\n✅ Setup verified!');
}

verify().catch(console.error);