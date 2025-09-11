import {
  defined,
  mapEventsToStore,
  mapEventsToTimeline,
} from "applesauce-core";
import { mergeRelaySets } from "applesauce-core/helpers";
import { kinds } from "nostr-tools";
import {
  BehaviorSubject,
  combineLatest,
  debounceTime,
  lastValueFrom,
  of,
  skip,
  switchMap,
  tap,
} from "rxjs";

import { NostrConnectAccount } from "applesauce-accounts/accounts";
import { shareAndHold } from "../helpers/operators";
import { configValue } from "./config";
import { eventStore, extraRelays$, lookupRelays$, pool } from "./nostr";

/** An observable of the users signer */
export const account$ = new BehaviorSubject<NostrConnectAccount<any> | null>(
  null,
);

// Update the account when the signer changes
configValue("account")
  .pipe()
  .subscribe((signer) => {
    if (!signer) return;
    if (signer.id === account$.value?.id) return;

    console.log("Restoring signer", { pubkey: signer.pubkey });

    // Only support nostr-connect
    switch (signer.type) {
      case "nostr-connect":
        account$.next(NostrConnectAccount.fromJSON(signer));
        break;
      default:
        console.log("Unsupported signer type", { type: signer.type });
    }
  });

/** The users inbox and outbox relays */
export const mailboxes$ = combineLatest([
  account$.pipe(defined()),
  lookupRelays$,
]).pipe(
  defined(),
  switchMap(([account, relays]) => {
    console.log("Getting mailboxes", { pubkey: account.pubkey, relays });

    return eventStore.mailboxes({ pubkey: account.pubkey, relays });
  }),
  tap((mailboxes) =>
    console.log(
      `Found ${mailboxes?.inboxes.length} inboxes and ${mailboxes?.outboxes.length} outboxes`,
    ),
  ),
  shareAndHold(),
);

/** An observable that returns the users contacts */
export const contacts$ = combineLatest([
  account$.pipe(defined()),
  mailboxes$,
  lookupRelays$,
]).pipe(
  switchMap(([account, mailboxes, lookupRelays]) => {
    const relays = mergeRelaySets(mailboxes?.outboxes, lookupRelays);
    console.log("Getting contacts", {
      pubkey: account.pubkey,
      relays,
    });

    return eventStore.contacts({
      pubkey: account.pubkey,
      relays,
    });
  }),
  tap((contacts) => console.log(`Found ${contacts.length} contacts`)),
  shareAndHold(),
);

// Get articles from user's contacts
export const articles$ = combineLatest([
  contacts$.pipe(defined()),
  extraRelays$,
]).pipe(
  switchMap(([contacts, extraRelays]) => {
    const pubkeys = contacts.map((c) => c.pubkey);
    if (pubkeys.length === 0) return of([]);

    return lastValueFrom(
      pool
        .request(extraRelays, {
          kinds: [kinds.LongFormArticle],
          authors: pubkeys,
        })
        .pipe(mapEventsToStore(eventStore), mapEventsToTimeline()),
    );
  }),
  tap((articles) => {
    console.log(`Found ${articles.length} articles`);
  }),
  shareAndHold(),
);
