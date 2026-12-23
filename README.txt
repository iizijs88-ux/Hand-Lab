HAND LAB 2.3.3
Chrome and Edge on PC | Unofficial local Talishar companion

Open START-HERE.html for the illustrated guide. No build step or external
packages are required. The extension ships with an empty deck library. The
card catalogue and rules for selected hero interactions remain available
to everyone. No personal deck ID, starting list, account or game history is
bundled. Screenshots in the guide use short simulated positions.

INSTALLATION
Extract the ZIP to its own permanent folder. Disable the previous Hand Lab
extension to avoid two copies processing the same game. In chrome://extensions
or edge://extensions enable Developer mode, select Load unpacked and select
the folder that contains manifest.json. Confirm version 2.3.3. Approve access
to Talishar and FaBrary, then refresh your open Talishar tabs.

A separate unpacked folder normally has its own local storage. To preserve
history when upgrading an existing unpacked installation, first keep a
backup of its folder, replace matching files in the original path, reload
the extension and refresh Talishar. Old example files in that folder are
ignored. Removing the old extension can erase its local game history. The
Export JSON option on a match saves a readable copy for reference. Import
CSV reads Talishar stats and cannot reconstruct hands or restore JSON.

MY DECKS
* Play as usual. Hand Lab collects your own list from the Talishar lobby,
  accepted sideboarding and personal match results. LIST means a lobby list
  was seen. REC means match capture is active. The check mark means that a
  result was saved. Leave the final screen open until takebacks settle.
* Select Add deck. Paste a FaBrary link, open the requested page and wait
  for Cards view to render. Switch back to Hand Lab to check the totals.
  A private deck needs an authorized session in that browser. If the site
  layout, grouping, permissions or a lazy image prevents import, paste
  the text export. A failed page read keeps existing counts intact.
* Text exports can include Name, Hero and Format headers, Arena, Deck and
  Inventory sections, and lines such as "3x Wounding Blow (red)". Include
  colors for cards with multiple pitch values. Inspect any unmatched lines.
  A partial list needs confirmation and cannot replace a complete list.
* Select Talishar favorites, then Open Talishar. This is a one-time import
  from the saved decks page. If signed out, log in on Talishar directly,
  return to My decks and repeat. No password goes into Hand Lab. The
  normal favorites response supplies names, hero IDs, formats and links,
  without the list of cards. Choose Import cards from FaBrary per linked
  deck, paste an export or play the list to populate the counts.
* Importing favorites again updates matching entries and keeps local decks
  that were removed from the account. It never writes to the account.
  Entries with the same FaBrary ID share one record. Other providers can
  supply a name and hero. Paste a list for entries without FaBrary IDs.
  Unlinked games can be stored separately. There is no background polling.
* Search by title, hero or format. Main deck, Equipment and Inventory have
  independent counts and filters. Pitch totals, cost distribution, average
  printed block, 3+ block, 6+ power and Blood Debt use main-deck copies.
  Non-blocking cards contribute zero to average block. Unknown cards are
  excluded from that average. Percentages are rounded independently.
* Manually imported lists are kept separate from sideboard changes in
  games. When the lobby is missed, a saved list may supply an estimate
  only for a matching FaBrary ID and hero. This never equips gear from the
  saved list. A fresh lobby or result is preferred. Check the source label.
  A deck added by play may reflect the latest submitted or post-board list.

SURVIVAL AND COACHING
Comparable blocks favor Battleworn. Dead Threads is reserved unless every
other evaluated block risks lethal damage or projected end-step life loss.
* Declare the proposed action first. The next pitch steps pay for that
  specific declaration. When Talishar asks for payment, the live coach
  shows available options for the current cost. Recorded play preserves
  the order in which the site reported events.
* Live coaching is optional per match. Use it for AI practice or agreed
  private testing where allowed. Avoid public queues and tournaments. This
  extension never clicks a card or submits an action. Match recording and
  the optional pop-out operate in the same profile.
* During a block decision, Hand Lab checks life after the remaining attack
  and again after projected Blood Debt on your next end phase. Both must be
  positive for a recommendation. Already declared defense is subtracted
  before the search. Stop totals may include reported prevention. Check
  that prevention and each suggested reaction are still available.
* A current immunity flag is not carried through the opponent's turn.
  During defense the calculation reserves for known debt even if a future
  attack could remove it. On your turn it can account for an observed
  immunity, supported plays from banish and guaranteed Levia 6+ banishes.
  It uses a conservative allowance for supported random graveyard banishes.
  Check the count after every new effect. Blood Debt resolves before the
  normal arsenal placement, so that prompt uses the updated life total.
* Carrion Husk can add to the reserve. Levia, Redeemed and Blasmophet,
  Levia Consumed have different Blood Debt handling. The deck depletion
  risk of Blasmophet is not simulated. Hexagore's attack trigger is a
  separate risk. A projected positive self-damage swing is excluded.
* If all explored lines are lethal, the comparison shows a shortfall and
  withholds an attack sequence. This is not a proof of defeat. Check
  prevention, reactions, life gain, transformations and other abilities.
  One attack at a time is evaluated. Later attacks, on-hits, unmodelled
  damage, hidden cards and opponent reactions can invalidate a line.
* The engine accepts any hero. It uses 5,486 card entries, 9,402 printing
  aliases and card facts supplied by the lobby. The equipment guide indexes
  618 equipment entries and 133 other weapons. Printed values and keyword
  tags do not establish that every ability or combination is simulated.
  Supported interactions include selected weapon costs, armor counters,
  Crown of Providence exchanges, common pumps, reactions and arsenal choices.
  Some heroes and combinations have deeper modeling than others.
* Missing fields, unusual targeting, multiplayer, special format rules,
  unusual attack restrictions, recent releases, random choices and browser
  or site updates can lead to incorrect or missing suggestions. Confirm the
  board and legality in Talishar. A larger attack estimate alone cannot
  establish a mistake or an optimal play.

MATCHUP GUIDE
Hero eligibility snapshot · 24 December 2026. Choose Preview format if the
game format is missing. Show all heroes reveals excluded versions. Recorded
opponents stay accessible even when unavailable in current events. This
offline snapshot cannot check future rulings or validate an entire deck.
Likely style estimates a plan from the hero or class. Switch the dropdown to
compare definitions, tells and disruption tips. This preview resets on hero
change and leaves saved games and sideboard recommendations unchanged.
Open My decks, select a deck and choose Matchup guide to practice against
any listed hero. In the lobby, open Live coach after LIST appears. The
guide uses the opposing hero revealed by Talishar. If hidden or unavailable,
select a hero manually. During an agreed practice game the guide appears
after enabling coaching. Saved match reviews also include the guide.

The guide describes a likely strategy and counterplay. Hero guide indicates
a specific hero or family. Class guide and General guide signal fallbacks.
Previewing another opponent never changes your game record. The matchup
history uses the same hero, FaBrary deck ID and opposing hero across saved
games. The current review is excluded. No opposing list is read by this
feature. The guide uses the selected snapshot, so reopen it after a swap.

Named swaps use the captured or imported inventory only. A possible cut is
a comparison with a duplicate of the same pitch, not a command to remove
an essential card. Check the actual card text, current format restrictions,
deck count and matchup before committing a change. Advice is local and
does not use a live tournament database.

MATCH REVIEW
Changes to test includes bundled rules text when available. Choose Show card
image to request a reference scan. Compare expands the outgoing card.
The planner keeps Restless allies in hand for discard effects.
Open Card gallery to see distinct visible cards by player and pitch. Choose
a reaction filter or On-hit watch, then select a card for its reference
image, rules and turn links. An on-hit warning may be conditional or
granted by another card. It does not prove that damage or an effect resolved.
Public last-play and combat snapshots may miss short-lived or repeated plays.
Combat cards can include blocks. Older reviews have less detail. Match stats
can identify your played cards without a turn. Pitching alone is excluded.

Opening the gallery requests card images from Legend Story Studios via
legendstory-production-s3-public.s3.amazonaws.com. The image host receives
the requested printing paths and ordinary network information including
your IP address. No game ID, deck ID or referrer is sent in those requests.
Bundled English rules text from The FaB Cube remains available offline for
covered cards. Images may show a different printing or older wording.

Changes to test separates match inventory from future sideboard and gear
ideas. Review a highlighted turn to compare the tradeoff. My decks shows
ideas suggested at least twice in the last 12 completed games matching
the linked deck ID, hero and supported format. Different revisions of a
list can share an ID. Counts describe suggestions, not win rates.

Open Changes to test for equipment and card experiments. The ranking uses
visible attacks, incoming power, Blood Debt, damage, matchup, pitch mix and
the observed equipment and inventory when available. It favors relevant
inventory options. It omits known active copies and checks recorded slots.
A named comparison can flag a weaker blocker with the same pitch that was
used in another way. Try one substitution over several games.

A bundled snapshot filters known CC, Silver Age, Commoner, Blitz and Living
Legend card candidates. Draft, sealed and precon suggestions are limited
to observed inventory. Other formats may lack a filter. The extension
cannot verify current legality, all specializations, registration, ownership
or card availability. A suggestion is an experiment. No deck is modified.

LOCAL DATA
Storage permission is used for local settings, decks, matches and temporary
session data. The browser injects scripts on Talishar and on FaBrary deck
pages. The Talishar reader projects supported game updates, lobby submissions
and your own end stats. The favorites importer accepts a response only from
the requested top-level tab and path for up to ten minutes. The FaBrary
reader checks the exact requested tab and deck ID before reading headings
and rendered card images. Only normalized deck IDs are used for links.

No remote analysis server, custom authentication, telemetry, account tokens,
chat, opponent hand or full game logs are stored by Hand Lab. Deck titles
and card names can be personal. Exported reviews include game details and
deck IDs. Storage is local to the browser profile. Closing a game tab
removes its temporary recording. Pausing discards unfinished games. Reload
Talishar after resuming. Saved history is bounded by 60 games and a size
budget. The deck collection is separate. Remove a deck in My decks or use
Settings → Erase local data to clear local decks, recordings and history.

VERIFICATION
Optional offline regression suite with Node 20 or later
    node test/check.cjs
The included tests cover card projection, list matching, pitch counts,
combat, damage, debt, equipment and matchup suggestions. Common scenarios
across the hero catalogue are smoke tests. They do not prove complete
rules support. Browser checks used headless Chromium with simulated
extension messaging, storage, Talishar games and account responses and a
FaBrary page fixture. A signed-in game and a native installation in desktop
Chrome or Edge have not been verified. See START-HERE.html for first use.

Additional matchup references
https://cdn.fabtcg.com/uploads/2026/10/EN_OBK_sales-sheet-2.pdf
https://fabrary.net/cards/viserai-the-forsaken
https://fabrary.net/cards/viserai-usurper
https://www.optfall.com/spoilers/mpb/002/babaza-bloodbeat-heartfather/
https://www.optfall.com/spoilers/mpb/004/zuul-clubcaste/
Some entries use preview information. Check the final text before play.

REFERENCE DATA AND DOCUMENTATION
https://github.com/Talishar/Talishar-FE/tree/3034596bad5981cd59ca2a3ed7e2ccd90d1bd8f5
https://github.com/Talishar/Talishar/tree/6a35e7348273f118da189d7b6b6af955c8052794
Printed card facts were derived from the public Talishar generated card
tables referenced above and The FaB Cube's Flesh and Blood Cards data.
https://github.com/the-fab-cube/flesh-and-blood-cards
https://github.com/the-fab-cube/flesh-and-blood-cards/blob/develop/json/english/card.json

Card rulings
https://rules.fabtcg.com/en/cr/04-game-structure/
https://judge.fabtcg.com/cards/detail/2204/
https://judge.fabtcg.com/cards/detail/1681/
https://judge.fabtcg.com/cards/detail/498/
https://rules.fabtcg.com/en/cr/08-keywords/
https://legacy.fabtcg.com/en/learn-to-play/quickstart-rules/
https://legacy.fabtcg.com/en/resources/rules-and-policy-center/release-notes/tales-aria-release-notes/
https://legacy.fabtcg.com/en/resources/rules-and-policy-center/release-notes/monarch/
https://legacy.fabtcg.com/en/resources/rules-and-policy-center/release-notes/welcome-rathe/
https://judge.fabtcg.com/cards/detail/3119/

Installation and use
https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world
https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading
https://talishar.net/terms-of-service

Unofficial personal practice tool. Use only where permitted. Talishar
restricts unauthorized automated access and expects fair play. Avoid live
assistance in competitive events or public queues. No endorsement by
Talishar, FaBrary or Legend Story Studios is implied. Card art and game
content belong to Legend Story Studios and the respective rights holders.
