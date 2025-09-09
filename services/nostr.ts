import { EventStore } from "applesauce-core";
import {
  createAddressLoader,
  createEventLoader,
  createUserListsLoader,
} from "applesauce-loaders/loaders";
import { RelayPool } from "applesauce-relay";
import { NostrConnectSigner } from "applesauce-signers";
import { kinds } from "nostr-tools";
import { map } from "rxjs";

import config$ from "./config";

export const eventStore = new EventStore();
export const pool = new RelayPool();

// Setup bunker signers
NostrConnectSigner.subscriptionMethod = pool.subscription.bind(pool);
NostrConnectSigner.publishMethod = pool.publish.bind(pool);

const lookupRelays = config$.pipe(map((c) => c.lookupRelays));
export const addressLoader = createAddressLoader(pool, { lookupRelays });
export const eventLoader = createEventLoader(pool);

export const listsLoader = createUserListsLoader(pool, {
  eventStore,
  kinds: [kinds.CommunitiesList, kinds.Followsets],
});

// Setup loaders on event store
eventStore.replaceableLoader = addressLoader;
eventStore.addressableLoader = addressLoader;
eventStore.eventLoader = eventLoader;
