// The trading key: an ApproveAgent action, signed once in MetaMask (EIP-712). It registers a key held by WakeTrades as an
// API wallet (agent) of your Hyperliquid account. Fields are those of Hyperliquid's approveAgent action:
// hyperliquidChain, agentAddress, agentName, nonce. "valid_until <ms>" after the name sets the expiry.

export const KEY_DAYS = 180;   // Hyperliquid's maximum for an API wallet
const DAY = 86_400_000;

// chainIdHex is the network currently selected in MetaMask (Hyperliquid accepts a signature from any chain; MetaMask
// refuses a chain other than the selected one). hyperliquidChain is "Mainnet" (or "Testnet").
export function buildApproveAgent({ chainIdHex, hyperliquidChain, agentAddress, agentName, now = Date.now() }) {
  const validUntil = now + KEY_DAYS * DAY - 60 * 60_000;   // one hour under the 180-day maximum
  const action = {
    type: "approveAgent",
    hyperliquidChain,
    signatureChainId: chainIdHex,
    agentAddress,
    agentName: `${agentName} valid_until ${validUntil}`,
    nonce: now,
  };
  const typedData = {
    domain: { name: "HyperliquidSignTransaction", version: "1", chainId: parseInt(chainIdHex, 16), verifyingContract: "0x0000000000000000000000000000000000000000" },
    types: {
      EIP712Domain: [
        { name: "name", type: "string" }, { name: "version", type: "string" },
        { name: "chainId", type: "uint256" }, { name: "verifyingContract", type: "address" },
      ],
      "HyperliquidTransaction:ApproveAgent": [
        { name: "hyperliquidChain", type: "string" }, { name: "agentAddress", type: "address" },
        { name: "agentName", type: "string" }, { name: "nonce", type: "uint64" },
      ],
    },
    primaryType: "HyperliquidTransaction:ApproveAgent",
    message: { hyperliquidChain: action.hyperliquidChain, agentAddress: action.agentAddress, agentName: action.agentName, nonce: action.nonce },
  };
  return { action, typedData, validUntil };
}
