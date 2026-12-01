# What you sign with WakeTrades

[WakeTrades](https://waketrades.com) copies the Hyperliquid traders you choose onto your own Hyperliquid account. Your
funds stay on that account. This repository holds, as readable code, **every message and transaction a WakeTrades user
signs**, so that you, or your AI assistant, can check them before signing.

This is a copy of the code the site, the API and the MCP server use, written to be read: a test in our main code
checks that both produce exactly the same messages, and each production release that changes one of them publishes a
new version here.

## The six things you sign

| When | What MetaMask shows | Kind | What it allows | Code |
|---|---|---|---|---|
| Connecting your wallet (site, API, MCP) | "waketrades.com wants you to sign in…" | personal_sign (EIP-4361) | Nothing. No order, no permission. Free. | [`src/sign-in.js`](src/sign-in.js) |
| Connecting an AI agent (Profile › AI Agent) | Same, with a sentence saying what the agent can and can't do | personal_sign (EIP-4361) | Your agent manages copying, or only reads, until your plan ends. It can't withdraw, sign the trading key or pay. | [`src/sign-in.js`](src/sign-in.js) |
| Setting up copying, once | `HyperliquidTransaction:ApproveAgent` | EIP-712 | Registers WakeTrades' trading key as an API wallet of your Hyperliquid account, for 180 days at most. | [`src/trading-key.js`](src/trading-key.js) |
| Linking a Lighter account (Connected accounts › + Add an account) | "Register Lighter Account", with the key, your account number and the key's slot | personal_sign | Registers WakeTrades' key as an API key of your Lighter account. | [`src/lighter-key.js`](src/lighter-key.js) |
| Paying a plan on Hyperliquid | `HyperliquidTransaction:UsdSend` or `HyperliquidTransaction:SendAsset` | EIP-712 | Sends your plan's price in USDC to WakeTrades' receiving address. | [`src/payment-hyperliquid.js`](src/payment-hyperliquid.js) |
| Paying a plan on Ethereum | A USDC `transfer` | Transaction | Sends your plan's price in USDC on Ethereum to WakeTrades' receiving address. No ETH is sent. | [`src/payment-ethereum.js`](src/payment-ethereum.js) |

Deleting your account asks for one more readable message ("Delete my WakeTrades account"), also in
[`src/sign-in.js`](src/sign-in.js).

The receiving address and the price are not written in this repository. Before you pay, the site shows them, and
`GET https://waketrades.com/api/v1/subscription` returns them. Check that the destination and the amount you sign match.

## What WakeTrades never asks you to sign

A withdrawal (`withdraw3`), a transfer to anyone other than the receiving address above, a change of your account's
settings by signature, a token approval (`approve`) on Ethereum, or any message from a site other than
**waketrades.com**. If you are asked to, don't sign, and write to support@waketrades.com.

## What the trading key can and can't do

The trading key is a Hyperliquid **API wallet** ("agent wallet" in
[Hyperliquid's docs](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/nonces-and-api-wallets)).
WakeTrades holds it, encrypted, and uses it to open and close the copies of your leaders' trades on your account.

- **It can trade.** WakeTrades signs four kinds of actions with it: `order` (open, add, reduce, close, and the stop
  loss and take profit copied from your leader), `cancel`, `updateLeverage`, and `agentSetAbstraction` (the one-click
  switch to a Unified Account). Bad trades can lose money: that is the risk of copying.
- **It can't move your funds out.** On Hyperliquid, withdrawals (`withdraw3`) and transfers to another address
  (`usdSend`, `sendAsset`) are signed in your wallet's name, in the same format as the payment above, and WakeTrades
  never has your wallet. The one transfer an API wallet may sign, `agentSendAsset`, has to stay on your own account:
  Hyperliquid's [exchange endpoint docs](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/exchange-endpoint)
  say "Destination must match the source address."
- **It expires and can be revoked.** It is valid 180 days at most (`valid_until` in its name). You see it, named
  `WakeTrades`, on [app.hyperliquid.xyz](https://app.hyperliquid.xyz) › API, and you can remove it there at any time,
  without asking us.

## What the Lighter key is used for

When you link a Lighter account, WakeTrades creates a new API key for it, in a free slot (4 to 254: it never replaces a
key you already have), and you register it with the one message above. WakeTrades' signer for Lighter knows seven
calls by name and refuses every other one before it reaches Lighter's signer. Three set up the key when you link
(`GenerateAPIKey`, `CreateClient`, `SignChangePubKey`). Four use it afterwards: placing an order (`SignCreateOrder`,
including the stop loss and take profit), cancelling one (`SignCancelOrder`), setting leverage (`SignUpdateLeverage`)
and reading your account (`CreateAuthToken`). Transfers and withdrawals (`SignTransfer`, `SignWithdraw`) are not in
that list. The list is in [`src/lighter-key.js`](src/lighter-key.js). You see the key in Lighter's API keys and can
remove it there; "Disconnect" in WakeTrades deletes our copy of it.

## Run the tests

No dependencies. Node.js 20 or later:

```sh
npm test
```

## Questions

support@waketrades.com · [Docs](https://waketrades.com/docs/) · [Terms of use](https://waketrades.com/docs/legal/terms)

MIT License.
