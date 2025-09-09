import { NostrConnectSigner } from "applesauce-signers";

export const DEFAULT_LOOKUP_RELAYS = ["wss://purplepag.es"];
export const DEFAULT_SIGNER_RELAY = "wss://relay.nsec.app";

export const SIGNER_PERMISSIONS = NostrConnectSigner.buildSigningPermissions([
  1, 7,
]);
