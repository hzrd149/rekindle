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

import { mergeRelaySets } from "applesauce-core/helpers";
import { LOCAL_RELAY } from "../env";
import config$ from "./config";

export const eventStore = new EventStore();
export const pool = new RelayPool();

// Setup bunker signers
NostrConnectSigner.subscriptionMethod = pool.subscription.bind(pool);
NostrConnectSigner.publishMethod = pool.publish.bind(pool);

export const extraRelays$ = config$.pipe(
  map((c) =>
    mergeRelaySets(c.extraRelays, LOCAL_RELAY ? [LOCAL_RELAY] : undefined),
  ),
);
export const lookupRelays$ = config$.pipe(
  map((c) =>
    mergeRelaySets(c.lookupRelays, LOCAL_RELAY ? [LOCAL_RELAY] : undefined),
  ),
);

export const addressLoader = createAddressLoader(pool, {
  lookupRelays: lookupRelays$,
  extraRelays: extraRelays$,
});
export const eventLoader = createEventLoader(pool, {
  extraRelays: extraRelays$,
});

export const listsLoader = createUserListsLoader(pool, {
  eventStore,
  kinds: [kinds.CommunitiesList, kinds.Followsets],
  extraRelays: extraRelays$,
});

// Setup loaders on event store
eventStore.replaceableLoader = addressLoader;
eventStore.addressableLoader = addressLoader;
eventStore.eventLoader = eventLoader;
