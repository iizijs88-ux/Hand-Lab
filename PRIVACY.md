# Hand Lab privacy policy

Applies to version 2.3.3 distributed from this repository.

## What happens during use

Recording is enabled by default. Talishar page scripts observe supported requests and responses, including lobby and sideboard submissions. The reader may encounter account or session information while parsing page traffic. It projects selected game fields for storage. It does not intentionally save passwords, authorization keys, chat, the opponent's hidden hand or complete HTTP traffic.

Saved fields can include game and deck identifiers, seat, hero names, times, results, your hand and other zones, equipment, deck and inventory, visible opponent plays, turns, damage and statistics. These support reviews, coaching and deck suggestions. Imported lists may include personal titles and private deck IDs. A FaBrary import reads rendered deck information. Optional favorites import uses your current Talishar session. No separate Hand Lab login is required.

## Storage and recipients

- Active positions and pending imports use extension session storage. Closing the game tab clears its temporary state. Pausing discards unfinished recordings.
- Completed reviews and saved decks stay in the local browser profile. History keeps at most 60 matches and drops older entries when the history exceeds its byte budget. Decks have a separate size limit and remain until removed. The extension stores recording preferences locally.
- This build has no developer analytics or remote match-analysis service. The maintainer receives no automatic copy of your games. Talishar and FaBrary handle normal site traffic under their own policies, including when you open imports.
- Opening the card gallery or expanding a suggested card image requests printing images from `legendstory-production-s3-public.s3.amazonaws.com`. This reveals requested printing paths, IP address and normal request metadata to the image service. Images use a no-referrer policy. Leave the gallery and suggestion images closed to avoid these requests.
- JSON exports and files shared with others can disclose game details and deck IDs. Redact personal information before sending reports. Anyone with access to your browser profile or exported files may be able to read them.

## Controls

Use **Settings → Pause** to stop saving matches. Page scripts remain installed. Disable the extension and refresh open tabs to stop page observation. Use the match menu to delete a review, **My decks** to remove individual decks, or **Settings → Erase local data** to clear decks, reviews and active positions. This leaves exported files and source websites unchanged. Delete exports separately.

For sensitive concerns, use the [private reporting process](SECURITY.md). Review this policy again when updating.
