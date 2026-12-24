# Hand Lab · 2.3.3

A desktop Chrome and Edge extension for reviewing Flesh and Blood practice games on Talishar. Compare turns, inspect visible cards, import FaBrary decks and try matchup-specific sideboard ideas. New installs start with an empty deck library.

**Recording starts enabled.** Read [Privacy](PRIVACY.md) and [Permissions](PERMISSIONS.md) before installation. This is an unofficial, unpacked test build. It has no independent security certification. Only use it where permitted. Keep live coaching for agreed practice with your opponent's consent. Avoid it in public queues and competitive play.

## Install on Windows

1. Download the attached **Hand-Lab-2.3.3-Legality.zip** from the v2.3.3 release if available. Verify the file as described below. Alternatively use **Code → Download ZIP** for the repository.
2. Extract into a permanent folder. The release has `manifest.json` at its root. The repository has it inside `extension`.
3. Open `chrome://extensions` or `edge://extensions`. Turn on **Developer mode** and select **Load unpacked**.
4. Choose the folder containing `manifest.json`. Check the requested site access before accepting. Keep that folder in place.
5. Pin Hand Lab, refresh Talishar and open Hand Lab. Use **Settings → Pause** before playing if you want to stop recording. Open `START-HERE.html` inside the extension folder for the illustrated guide.

For updates, finish active games and export important reviews first. Keep the same browser profile and installed folder path. Back up the folder, replace its contents with the verified new release, then click **Reload** and refresh Talishar. Removing an extension can erase local history. Exports are for reference and do not guarantee restoration.

## Verify the download

In PowerShell, from the download folder, run

```powershell
Get-FileHash .\Hand-Lab-2.3.3-Legality.zip -Algorithm SHA256
```

Compare every digit with [SHA256SUMS.txt](SHA256SUMS.txt) and, ideally, a fingerprint obtained independently from the maintainer. Stop if they differ. GitHub's automatic source archives have different hashes. A match establishes file identity only. It cannot certify safe behavior or authenticate whoever supplied both files.

## Review and test

All runtime source is in [extension](extension/). No compilation, package installation or server is required. With Node.js 20+ installed, run these from the repository root.

```sh
node extension/test/check.cjs
node tools/read-data.cjs pummel_red
```

The first runs offline fixtures. The second prints a readable entry from the large generated data tables. Inspect scripts before running them. For a byte comparison with the official project ZIP, put the original release asset beside this README and run with Python 3.9+.

```sh
python tools/verify.py Hand-Lab-2.3.3-Legality.zip
```

| Start here | What to inspect |
| --- | --- |
| [Manifest](extension/manifest.json) | Browser access and script entry points |
| [Wire](extension/wire.js) and [bridge](extension/bridge.js) | Talishar observation, filtering and message delivery |
| [Background worker](extension/background.js) and [tracker](extension/track.js) | Storage, tab handling and match reconstruction |
| [FaBrary reader](extension/fabrary.js) and [deck library](extension/library.js) | Import flow and deck controls |
| [Review](extension/review.js) and [gallery](extension/gallery.js) | Display, exports and image requests |
| [Analysis](extension/analysis.js) and [modules](extension/lib/) | Estimates, rules, equipment, matchups and data |

The gallery can miss fast plays and older reactions. On-hit flags indicate possibilities. Coaching is heuristic and format data is a snapshot. Check current rules and legality yourself.

[Version history](CHANGELOG.md) · [Report a security issue privately](SECURITY.md) · [Data sources and credits](THIRD_PARTY.md) · [Detailed guide](extension/README.txt)

## Hero eligibility · 24 December 2026

The matchup guide uses bundled format data. Select a preview format if none was detected. Show all heroes includes benched, retired, special and upcoming entries. A recorded opponent remains available in the original format. Preview changes do not edit game history. The Living Legend format is separate from retirement in Classic Constructed.

This is an offline reference, with CC and Silver Age as the primary formats. Blitz and Commoner use older bundled flags, with incomplete coverage. Recheck the latest event rules, especially after a season change. No automatic updates or complete deck validation.
