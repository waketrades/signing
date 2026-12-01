// Linking a Lighter account (Connected accounts › + Add an account › Lighter): one personal_sign in your wallet. It
// registers a key held by WakeTrades as an API key of your Lighter account. The message is written by Lighter's own
// signer (ChangePubKey); this file rebuilds it so you can check it before signing.
//
// publicKey: the new API key's public key (0x + 80 hex characters), shown again in Lighter › API keys.
// nonce: that key's next nonce on Lighter. accountIndex: your Lighter account number. apiKeyIndex: the key's slot (4 to 254;
// WakeTrades never uses 0 to 3, kept for Lighter's own apps, and never replaces a key you already have).
const hex16 = (n) => `0x${BigInt(n).toString(16).padStart(16, "0")}`;

export function registerLighterKeyMessage({ publicKey, nonce, accountIndex, apiKeyIndex }) {
  return `Register Lighter Account\n\npubkey: ${publicKey}\nnonce: ${hex16(nonce)}\naccount index: ${hex16(accountIndex)}\napi key index: ${hex16(apiKeyIndex)}\nOnly sign this message for a trusted client!`;
}

// WakeTrades' signer for Lighter knows these calls by name and refuses every other one, before it reaches Lighter's signer.
// Setting up the key, when you link: create it, load it, and prepare the message above.
export const LIGHTER_SETUP_CALLS = ["GenerateAPIKey", "CreateClient", "SignChangePubKey"];
// Using the key afterwards: orders (with their stop loss and take profit), cancels, leverage, and reading your account.
export const LIGHTER_KEY_ACTIONS = ["SignCreateOrder", "SignCancelOrder", "SignUpdateLeverage", "CreateAuthToken"];
