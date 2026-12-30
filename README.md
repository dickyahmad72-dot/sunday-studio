# Sunday Studio 2.0

Plan a short video one scene at a time. Sunday Studio is an offline dashboard in Bahasa Indonesia for independent creators working on Reels and Shorts. Keep shot prompts, clip progress, narration and subtitle timing together, then export the production files as a ZIP.

**[Panduan Bahasa Indonesia](MULAI.md)** · [Sample storyboard](episodes/01-the-sunday-call/paket/01-Storyboard.md) · [Sample SRT](episodes/01-the-sunday-call/paket/04-Subtitle-EN.srt) · [Contributing](CONTRIBUTING.md)

## Try it in Chrome

1. Download the repository ZIP and extract the whole folder. Open `index.html` in Chrome. No package installation, server or API key is required.
2. Open **The Sunday Call → Buka editor**. Choose scene **03 Dua detik** and inspect **Prompt Flow**.
3. In **Ekspor**, preview the SRT. Move a scene in **Scene** and preview it again. Each cue is timed relative to its scene, so moving the scene updates its position in the exported subtitles.
4. Download the ZIP to get the storyboard, visual prompts, voiceover script, SRT, caption, reference notes and episode JSON. Check the timing against the final recording.

The dashboard prepares materials for editing. Rendering the clips and publishing to social platforms are separate steps.

## Three examples

| Episode | Duration | Try this |
| --- | ---: | --- |
| [The Sunday Call](episodes/01-the-sunday-call/episode.json) | 28 s | Compare six scenes with the exported production pack. |
| [One More Bowl](episodes/02-one-more-bowl/episode.json) | 24 s | Duplicate the episode and edit the copy. |
| [The Second Umbrella](episodes/03-the-second-umbrella/episode.json) | 24 s | Open the unfinished draft and inspect the export warnings. |

## Keep your work

Edits live in the current browser profile. Episode metadata uses localStorage and media uses IndexedDB. Keep the folder in the same location and use one tab. Before moving the app or clearing browser data, use **Episode → Cadangkan** for JSON and **Aset → ZIP unggahan** for media. The JSON backup omits uploaded files. Keep the originals so you can link them again.

## Optional tools

The [Antigravity skill](.agents/skills/sunday-reels/SKILL.md) works with episode JSON on disk. Browser edits reach disk only when you export them. See the [format guide](.agents/skills/sunday-reels/references/format.md) for the schema. Run the following from the project root with Python 3.8 or newer.

```sh
python3 .agents/skills/sunday-reels/scripts/export.py episodes/01-the-sunday-call/episode.json
python3 .agents/skills/sunday-reels/scripts/refresh.py
```

The first command creates a new production pack. The second rebuilds `ui/from-agent.js` from all local episode folders. Reload the dashboard and use **Dari Antigravity → Impor** to import a copy. Review this generated file before any commit because it can contain private scripts.

## License and credits

Original software by SafaMarwah Production is available under [MIT](LICENSE). The sample scripts and illustrations are [reserved creative material](CONTENT-RIGHTS.md), including copies in the JavaScript data files. Bundled [JSZip](ui/lib/JSZip-LICENSE.md) and [Lucide](ui/lib/Lucide-LICENSE) retain their own licenses.
