# AI-Collector

A workspace for collecting and organizing artificial intelligence tools for
marketing, writing and creative work.

## What works now

**Caption Writer** (Writing Studio):

- Topic or product, platform (Facebook, Instagram, LinkedIn) and tone
  (professional, friendly, persuasive, luxury).
- Captions in Egyptian Arabic, Modern Standard Arabic or English.
- The page itself in English or Arabic.
- Three captions per request, each with a Copy button.

The captions are **ready-made samples, not AI writing**. No paid service is
connected, so it costs nothing to use. Check that any claim in a caption is true
before you post it.

## What you need

[Node.js](https://nodejs.org) (built and tested with version 26). There are no
packages to install.

## Start the app

Open a terminal in the AI-Collector folder.

Start it:

```powershell
node server.js
```

Then open <http://127.0.0.1:3000> in your browser. The menu leads to each module;
those marked "Coming soon" are not built yet.

- Keep the PowerShell window open while you use the app.
- To stop it, click that window and press **Ctrl+C**.
- Only your own computer can open the app.

If it says port 3000 is already in use, the app may already be running: try the
address first. To use another port:

```powershell
$env:PORT=3001; node server.js
```

## Run the checks

```powershell
node --test
```

Near the end, `fail 0` means everything passed. Run this after changing any file.

## Meta Ads Intelligence

Reads a report you export from Ads Manager and suggests **Keep, Fix, Stop or
Wait** for each ad. The page has step-by-step instructions under "How to use this
page". To practise, choose `samples/ads-report-sample.csv`.

- The file is read in your browser. It is not saved or sent anywhere.
- Set Ads Manager to English before exporting, so the column names are recognised.
- Required columns: Campaign name, Results, Amount spent, Impressions.
- Targets are not saved: they are cleared when you leave or refresh the page.
- The rule limits are in `src/modules/ads/rules.js`.
- Suggestions are rules of thumb. They do not show whether an ad is getting better
  or worse over time.

### Approval rule (permanent)

Never publish, activate, change, pause or spend any advertising budget without
the owner's explicit approval for that exact action. The full rule is in
`CLAUDE.md`. The app has no connection to Meta, so it cannot do any of these.

## Audience Research: project brief

Describe one business and one campaign. Every brief starts empty.

- **Check my brief** shows what you wrote and what is missing.
- **Save to a file** is the only way a brief is kept. Choose the folder
  `data\projects\your-project`, which Git ignores. Some browsers put the file in
  Downloads instead.
- **Open a saved brief** brings back the file you choose.
- **New empty brief** clears the page. Refreshing the page does too.
- Never type customers' names or phone numbers.

Only the date and time are used in the suggested file name. To delete a
project, delete its file or folder: the app keeps no other copy.

## Research engine (not switched on)

The agents and their methods are in `docs/foundation/`, and the code that runs
them is in `engine/`. **Live AI calls are locked** until security tests pass.

Try it with a made-up brief. Neither command calls any AI.

To see which agents would run, with estimated tokens, time and cost:

```powershell
node engine/cli.mjs preview engine/synthetic/brief-a.json pilot
```

To rehearse a run with invented answers, including the approvals:

```powershell
node engine/cli.mjs rehearse engine/synthetic/brief-a.json pilot
```

It asks you to type `approve`. Use `pilot`, `standard`, `full`, or agent names
separated by commas. Change a limit by adding, for example,
`--max-searches 4 --max-cost 1 --model haiku`. The other limits are
`--max-calls`, `--max-minutes` and `--max-tokens`. Web page reading is switched
off, and agents have no web tools. Only the fixed lines in `engine/queries.mjs`
can be searched, and the approval lists them. A brief of your own gets no searches.

## Change the wording

| To change | Edit |
| --- | --- |
| Sample captions and their endings | `src/modules/copy/sample-captions.js` |
| Words on the page (English and Arabic) | `src/shared/i18n.js` |
| Colours and spacing | `src/shared/styles.css` |

In captions, keep `{topic}` where the product name should appear. After saving,
refresh the browser.

## Folders

| Item | What it holds |
| --- | --- |
| `server.js` | The small web server |
| `engine/` | The research engine; the web server cannot serve it |
| `src/index.html` | The home page |
| `src/shared/` | Header, menu, languages and styles used by every page |
| `src/modules/` | One folder per module (the Caption Writer is in `copy/`) |
| `data/` | Your private files, which Git ignores |
| `tests/` | The automatic checks |
| `CLAUDE.md` | Project instructions |

## License

No license has been chosen yet.
