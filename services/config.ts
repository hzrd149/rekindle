import type { SerializedAccount } from "applesauce-accounts";
import fs from "fs/promises";
import { BehaviorSubject, map, Observable, skip } from "rxjs";
import { DEFAULT_LOOKUP_RELAYS } from "../const";
import { DATA_PATH } from "../env";

// Ensure the data path exists
fs.mkdir(DATA_PATH, { recursive: true });

export type AppConfig = {
  /** The hex pubkey of the user */
  account?: SerializedAccount<any, any>;
  /** An array of relays to use when looking up profiles and mailboxes */
  lookupRelays: string[];

  /** The default relays to use for the app */
  extraRelays: string[];
};

const config$ = new BehaviorSubject<AppConfig>({
  extraRelays: [],
  lookupRelays: DEFAULT_LOOKUP_RELAYS,
  account: undefined,
});

const CONFIG_PATH = `${DATA_PATH}/config.json`;

let loaded = false;

// Read config file if set from env
if (await fs.exists(CONFIG_PATH)) {
  const parsed = JSON.parse(await fs.readFile(CONFIG_PATH, "utf-8"));

  // Migrate old directMessageNotifications field to new messages structure
  if (parsed.directMessageNotifications !== undefined && !parsed.messages) {
    parsed.messages = {
      enabled: parsed.directMessageNotifications,
      sendContent: parsed.directMessageNotifications, // Default to same value
      whitelists: [],
      blacklists: [],
    };
    delete parsed.directMessageNotifications;
  }

  config$.next({ ...config$.value, ...parsed });
  loaded = true;
}

// Save config when it changes
config$.pipe(skip(1)).subscribe((config) => {
  fs.writeFile(CONFIG_PATH, JSON.stringify(config, null, 2));
});

// If no config file, create one
if (!loaded)
  await fs.writeFile(CONFIG_PATH, JSON.stringify(config$.getValue(), null, 2));

/** Create an observable that gets a config value */
export function configValue<K extends keyof AppConfig>(
  key: K,
): Observable<AppConfig[K]> {
  return config$.pipe(map((c) => c[key]));
}

/** Sets a config value */
export function updateConfig(update: Partial<AppConfig>) {
  config$.next({ ...config$.value, ...update });
}

export function getConfig() {
  return config$.getValue();
}

export default config$;
