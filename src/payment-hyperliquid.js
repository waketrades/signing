// Paying a plan in USDC on Hyperliquid, signed in MetaMask (EIP-712). Two forms, depending on where your USDC is:
// - usdSend: free USDC of your perps balance;
// - sendAsset, spot to spot: USDC of your spot balance (a Unified Account keeps its USDC in spot).
// `destination` is WakeTrades' receiving address and `amount` your plan's price, both shown by GET /api/v1/subscription
// before you sign. This file does not hard-code them.

export function buildPayment({ source, chainIdHex, hyperliquidChain, destination, amount, token = null, now = Date.now() }) {
  const spot = source === "spot";
  const action = spot
    ? { type: "sendAsset", hyperliquidChain, signatureChainId: chainIdHex, destination, sourceDex: "spot", destinationDex: "spot", token, amount: String(amount), fromSubAccount: "", nonce: now }
    : { type: "usdSend", hyperliquidChain, signatureChainId: chainIdHex, destination, amount: String(amount), time: now };
  const primaryType = spot ? "HyperliquidTransaction:SendAsset" : "HyperliquidTransaction:UsdSend";
  const s = (name) => ({ name, type: "string" });
  const fields = spot
    ? [s("hyperliquidChain"), s("destination"), s("sourceDex"), s("destinationDex"), s("token"), s("amount"), s("fromSubAccount"), { name: "nonce", type: "uint64" }]
    : [s("hyperliquidChain"), s("destination"), s("amount"), { name: "time", type: "uint64" }];
  const typedData = {
    domain: { name: "HyperliquidSignTransaction", version: "1", chainId: parseInt(chainIdHex, 16), verifyingContract: "0x0000000000000000000000000000000000000000" },
    types: { EIP712Domain: [{ name: "name", type: "string" }, { name: "version", type: "string" }, { name: "chainId", type: "uint256" }, { name: "verifyingContract", type: "address" }], [primaryType]: fields },
    primaryType, message: Object.fromEntries(fields.map((f) => [f.name, action[f.name]])),
  };
  return { action, typedData };
}
