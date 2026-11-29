// Paying a plan in USDC on Ethereum: one ERC-20 transfer(receiver, amount) of the USDC contract, sent by your wallet
// with eth_sendTransaction. No ETH is sent (value 0). `receiver` is WakeTrades' receiving address, shown by
// GET /api/v1/subscription before you send. This file does not hard-code it.

export const USDC_ETHEREUM = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";   // Circle's USDC on Ethereum mainnet
const TRANSFER_SELECTOR = "0xa9059cbb";                                     // transfer(address,uint256)

// USDC has 6 decimals: amounts are whole units, never floating point.
export const usdcUnits = (price) => BigInt(Math.round(Number(price) * 1e6));
const word = (hex) => hex.padStart(64, "0");

export function buildEthPayment({ chainId = 1, usdc = USDC_ETHEREUM, receiver, from, plan, price }) {
  const units = usdcUnits(price);
  const data = TRANSFER_SELECTOR + word(String(receiver).toLowerCase().replace(/^0x/, "")) + word(units.toString(16));
  return { plan, price, method: "ethereum", chainId, token: usdc.toLowerCase(), receiver, from, amountUnits: String(units),
    tx: { to: usdc.toLowerCase(), data, value: "0x0" } };
}
