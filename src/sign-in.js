// Sign-in messages, signed with personal_sign (EIP-191). Signing one is free: it places no order and grants no
// permission on your Hyperliquid account. Format: EIP-4361 "Sign-In with Ethereum", so MetaMask shows it as a sign-in
// request and warns you if the site showing it is not `domain`.

// Arbitrum One, where Hyperliquid deposits live. Information only: nothing is signed on-chain.
export const SIGN_IN_CHAIN_ID = 42161;

// The sentence in the middle of the message tells you what the signature is for.
export const STATEMENTS = {
  // Connecting your wallet to the site, the API or the MCP server.
  signIn: "Sign-in only. No order will be placed and no permission is granted.",
  // Profile › AI Agent, "Manage copying" code.
  agentManage: "Connect an AI agent. It can manage copying until your plan ends (6 months at most). It can't withdraw, sign the trading key or pay.",
  // Profile › AI Agent, "View only" code.
  agentView: "Connect an AI agent, view only. It can see your account until your plan ends (6 months at most). It can't change settings, close positions, withdraw, sign the trading key or pay.",
};

// `address` is your wallet address in EIP-55 mixed case (as MetaMask shows it). `nonce`, `issuedAt` and `expiresAt`
// come from the server; the nonce is valid a few minutes and can be used once.
export function signInMessage({ domain, address, statement = STATEMENTS.signIn, uri, nonce, issuedAt, expiresAt }) {
  return [
    `${domain} wants you to sign in with your Ethereum account:`,
    address,
    ``,
    statement,
    ``,
    `URI: ${uri}`,
    `Version: 1`,
    `Chain ID: ${SIGN_IN_CHAIN_ID}`,
    `Nonce: ${nonce}`,
    `Issued At: ${issuedAt}`,
    `Expiration Time: ${expiresAt}`,
  ].join("\n");
}

// Deleting your account (Profile › Delete account). `address` is in lower case.
export function deleteAccountMessage({ domain, address, nonce, issuedAt }) {
  return [
    `Delete my WakeTrades account`,
    ``,
    `Site: ${domain}`,
    `Address: ${address}`,
    `Copying stops for good. My open positions stay on Hyperliquid with their stop orders.`,
    `Nonce: ${nonce}`,
    `Issued at: ${issuedAt}`,
  ].join("\n");
}
