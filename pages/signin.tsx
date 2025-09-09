import { NostrConnectAccount } from "applesauce-accounts/accounts";
import { NostrConnectSigner } from "applesauce-signers";
import Document from "../components/Document";
import BottomNav from "../components/BottomNav";
import { DEFAULT_SIGNER_RELAY, SIGNER_PERMISSIONS } from "../const";
import { mutations, page, type InferAnchors } from "../helpers/mutations";
import { getConfig, updateConfig } from "../services/config";
import { pool } from "../services/nostr";
import { css } from "../helpers/css";

let abortSigner: AbortController | null = null;
let newSigner: NostrConnectSigner | null = null;
let timeoutId: NodeJS.Timeout | null = null;

function cancelSigner() {
  if (!abortSigner) return;

  if (abortSigner) abortSigner;
  if (timeoutId) clearTimeout(timeoutId);
  abortSigner = null;
  newSigner = null;
  timeoutId = null;
}

function getNewSigner() {
  if (newSigner) {
    if (timeoutId) clearTimeout(timeoutId);

    // Restart timer
    setTimeout(cancelSigner, 5 * 60 * 1000);

    return newSigner;
  }

  // Create new abort controller for this signer attempt
  abortSigner = new AbortController();

  newSigner = new NostrConnectSigner({
    pool,
    relays: [DEFAULT_SIGNER_RELAY],
  });

  // Start waiting for the signer to connect
  // @ts-expect-error - signal is not typed
  newSigner.waitForSigner(abortSigner.signal);

  // Set up 5-minute timeout
  timeoutId = setTimeout(cancelSigner, 5 * 60 * 1000); // 5 minutes in milliseconds

  // Clean up timeout if abort is called before timeout
  // @ts-expect-error - signal is not typed
  abortSigner.signal.addEventListener("abort", () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  });

  return newSigner;
}

const signinMutations = mutations({
  connectQR: async (stream) => {
    try {
      const signer = getNewSigner();

      // Don't need to pass signal here because signer is already waiting
      await signer.waitForSigner();
      console.log("Signer connected via QR");

      const pubkey = await signer.getPublicKey();
      console.log("Found pubkey", { pubkey });

      // Create account and update config
      const account = new NostrConnectAccount(pubkey, signer);

      // Clear local state
      newSigner = null;
      abortSigner = null;

      // Update the config
      updateConfig({ account: account.toJSON() });

      // Navigate to home - using client-side navigation as per the rules
      stream.executeScript("window.location.href = '/'");

      return { success: true, pubkey };
    } catch (error) {
      console.error("QR signer connection error:", { error });
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      stream.patchSignals(
        JSON.stringify({
          error: `Failed to connect signer: ${errorMessage}`,
          connected: false,
        }),
      );

      throw error;
    }
  },
});

const pageStyles = css`
  .kindle-header {
    text-align: center;
    margin-bottom: 20px;
    border-bottom: 2px solid black;
    padding-bottom: 10px;
    padding-top: 10px;
  }
  .kindle-title {
    font-size: 20px;
    font-weight: bold;
    margin: 0;
    color: black;
  }
  .kindle-nav-button {
    padding: 10px 16px;
    border: 2px solid black;
    background-color: white;
    color: black;
    font-size: 14px;
    font-weight: bold;
    cursor: pointer;
    text-decoration: none;
    display: inline-block;
    text-align: center;
  }
  .kindle-nav-button:hover {
    background-color: #f0f0f0;
  }
`;

const qrCodeStyles = css`
  .kindle-qr-section {
    text-align: center;
    margin-bottom: 25px;
  }
  .kindle-qr-instruction {
    font-size: 16px;
    margin-bottom: 20px;
    color: black;
    font-weight: normal;
  }
  .kindle-qr-container {
    display: flex;
    justify-content: center;
    margin: 0 auto 20px;
  }
  .kindle-qr-box {
    border: 3px solid black;
    padding: 8px;
    background-color: white;
    display: inline-block;
  }
  .kindle-qr-image {
    width: 280px;
    height: 280px;
    display: block;
  }
  .kindle-uri-fallback {
    background-color: #f8f8f8;
    border: 1px solid #ccc;
    padding: 12px;
    margin-top: 15px;
    font-family: monospace;
    font-size: 11px;
    word-break: break-all;
    line-height: 1.2;
    color: #666;
  }
`;

function QRCodeSection({ signer }: { signer: NostrConnectSigner }) {
  const connectUrl = signer.getNostrConnectURI({
    name: "reKindle",
    permissions: SIGNER_PERMISSIONS,
  });
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(connectUrl)}`;

  return (
    <>
      {qrCodeStyles}
      <div class="kindle-qr-section">
        <div class="kindle-qr-instruction">
          Scan this with your Nostr signer app
        </div>

        <div class="kindle-qr-container">
          <div class="kindle-qr-box">
            <img
              src={qrCodeUrl}
              alt="Nostr Connect QR Code"
              class="kindle-qr-image"
            />
          </div>
        </div>
      </div>
    </>
  );
}

const statusStyles = css`
  .kindle-error-box {
    border: 3px solid #666;
    background-color: #f0f0f0;
    padding: 15px;
    margin-bottom: 20px;
    display: none;
  }
  .kindle-error-box[data-show="true"] {
    display: block !important;
  }
  .kindle-error-title {
    font-weight: bold;
    color: black;
    margin-bottom: 5px;
  }
  .kindle-error-text {
    color: #333;
    font-size: 14px;
  }
  .kindle-loading[data-show="false"],
  .kindle-loading:not([data-show="true"]) {
    display: none !important;
  }
  .kindle-loading[data-show="true"] {
    display: inline !important;
  }
`;

function StatusMessages() {
  return (
    <>
      {statusStyles}
      <div class="kindle-error-box" data-signals-error data-show="$error">
        <div class="kindle-error-title">Error:</div>
        <div class="kindle-error-text" data-text="$error"></div>
      </div>
    </>
  );
}

function SetupPage({
  mutations,
}: {
  mutations: InferAnchors<typeof signinMutations>;
}) {
  let signer = getNewSigner();

  return (
    <>
      <StatusMessages />
      <QRCodeSection signer={signer} />

      {/* Auto-connect on load */}
      <div data-on-load={mutations.connectQR()} style="display: none;"></div>
    </>
  );
}

const signin = page(({ req, mutations }) => {
  const config = getConfig();
  const hasAccount = !!config.account;

  // If user is already signed in, redirect to home
  if (hasAccount) {
    // Using client-side redirect as per the rules
    return (
      <Document title="Redirecting...">
        <script>window.location.href = '/';</script>
      </Document>
    );
  }

  return (
    <Document title="reKindle - Sign In">
      <>
        {pageStyles}
        <div class="kindle-header">
          <h1 class="kindle-title">Nostr Connect</h1>
        </div>
        <SetupPage mutations={mutations} />
        <BottomNav>
          <>
            <div></div> {/* Spacer for centering */}
            <a href="/" class="kindle-nav-button">
              Back to Home
            </a>
          </>
        </BottomNav>
      </>
    </Document>
  );
}, signinMutations);

export default {
  "/signin": signin,
};
