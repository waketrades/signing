import test from "node:test";
import assert from "node:assert/strict";
import { signInMessage, deleteAccountMessage, STATEMENTS, SIGN_IN_CHAIN_ID } from "../src/sign-in.js";
import { buildApproveAgent, KEY_DAYS } from "../src/trading-key.js";
import { buildPayment } from "../src/payment-hyperliquid.js";
import { buildEthPayment, USDC_ETHEREUM, usdcUnits } from "../src/payment-ethereum.js";
import { registerLighterKeyMessage, LIGHTER_KEY_ACTIONS } from "../src/lighter-key.js";

const ME = "0x1111111111111111111111111111111111111111";
const RECEIVER = "0x2222222222222222222222222222222222222222";
const KEY = "0x3333333333333333333333333333333333333333";
const NOW = 1_764_300_000_000;

test("sign-in: readable, no order, no permission, EIP-4361 lines", () => {
  const m = signInMessage({ domain: "waketrades.com", address: ME, uri: "https://waketrades.com", nonce: "abc", issuedAt: "2026-11-28T00:00:00.000Z", expiresAt: "2026-11-28T00:05:00.000Z" });
  const lines = m.split("\n");
  assert.equal(lines[0], "waketrades.com wants you to sign in with your Ethereum account:");
  assert.equal(lines[3], STATEMENTS.signIn);
  assert.match(m, /No order will be placed and no permission is granted\./);
  assert.ok(lines.includes(`Chain ID: ${SIGN_IN_CHAIN_ID}`));
});

test("AI agent codes: the statement says what the agent can't do", () => {
  for (const s of [STATEMENTS.agentManage, STATEMENTS.agentView]) assert.match(s, /can't .*withdraw, sign the trading key or pay\./);
});

test("account deletion message names the site and the address", () => {
  const m = deleteAccountMessage({ domain: "waketrades.com", address: ME, nonce: "n", issuedAt: "t" });
  assert.ok(m.startsWith("Delete my WakeTrades account\n") && m.includes(`Address: ${ME}\n`));
});

test("trading key: an ApproveAgent action only, expiring in under 180 days", () => {
  const { action, typedData, validUntil } = buildApproveAgent({ chainIdHex: "0xa4b1", hyperliquidChain: "Mainnet", agentAddress: KEY, agentName: "WakeTrades", now: NOW });
  assert.equal(typedData.primaryType, "HyperliquidTransaction:ApproveAgent");
  assert.equal(action.type, "approveAgent");
  assert.deepEqual(Object.keys(typedData.message), ["hyperliquidChain", "agentAddress", "agentName", "nonce"]);
  assert.ok(validUntil < NOW + KEY_DAYS * 86_400_000);
  assert.equal(typedData.message.agentName, `WakeTrades valid_until ${validUntil}`);
});

test("payment on Hyperliquid: usdSend or sendAsset, to the given destination, for the given amount", () => {
  const perps = buildPayment({ source: "perps", chainIdHex: "0xa4b1", hyperliquidChain: "Mainnet", destination: RECEIVER, amount: 19.5, now: NOW });
  assert.equal(perps.typedData.primaryType, "HyperliquidTransaction:UsdSend");
  assert.deepEqual(perps.typedData.message, { hyperliquidChain: "Mainnet", destination: RECEIVER, amount: "19.5", time: NOW });
  const spot = buildPayment({ source: "spot", chainIdHex: "0xa4b1", hyperliquidChain: "Mainnet", destination: RECEIVER, amount: 19.5, token: "USDC:0x00000000000000000000000000000000", now: NOW });
  assert.equal(spot.typedData.primaryType, "HyperliquidTransaction:SendAsset");
  assert.equal(spot.typedData.message.sourceDex, "spot");
  assert.equal(spot.typedData.message.destinationDex, "spot");
  assert.equal(spot.typedData.message.fromSubAccount, "");
});

test("payment on Ethereum: one USDC transfer(receiver, amount), no ETH", () => {
  const p = buildEthPayment({ receiver: RECEIVER, from: ME, plan: "1m", price: 19.5 });
  assert.equal(p.tx.to, USDC_ETHEREUM);
  assert.equal(p.tx.value, "0x0");
  assert.equal(p.amountUnits, String(usdcUnits(19.5)));
  assert.equal(p.tx.data, "0xa9059cbb" + RECEIVER.slice(2).padStart(64, "0") + (19_500_000).toString(16).padStart(64, "0"));
});

test("Lighter key: Lighter's own registration message, for one account and one key slot", () => {
  const m = registerLighterKeyMessage({ publicKey: "0xabc", nonce: 7, accountIndex: 42, apiKeyIndex: 4 });
  assert.equal(m, "Register Lighter Account\n\npubkey: 0xabc\nnonce: 0x0000000000000007\naccount index: 0x000000000000002a\napi key index: 0x0000000000000004\nOnly sign this message for a trusted client!");
  assert.ok(!LIGHTER_KEY_ACTIONS.some((a) => /Transfer|Withdraw/.test(a)));
});
