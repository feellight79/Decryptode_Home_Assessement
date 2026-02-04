import dotenv from 'dotenv';
dotenv.config();
import { getProvider } from './src/config/blockchain.js';

async function check() {
  const address = process.env.CONTRACT_ADDRESS;
  console.log('Checking contract at:', address);
  
  const provider = getProvider();
  const code = await provider.getCode(address);
  
  if (code && code !== '0x' && code !== '0x0') {
    console.log('✓ Contract code EXISTS at this address');
    console.log('  Code length:', code.length, 'characters');
  } else {
    console.log('✗ NO contract code found at this address');
    console.log('  The contract is not deployed or the Hardhat node was restarted.');
  }
}

check().catch(console.error);