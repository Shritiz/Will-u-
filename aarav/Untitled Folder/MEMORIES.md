# Memory gallery

From page four, reveal the promises, open the toast, and select **Turn the page**. Touch the lantern’s heart to reveal the next memory. A photo stays still; an MP4 plays muted and inline during its spotlight. When the timed reveal ends, the card keeps a frozen frame instead of continuing to play. The reveal does not wait for the full clip. On narrow screens or with larger collections, swipe the memory strip or use the arrow keys while it has focus.

## Add photos and videos locally

Put JPG, JPEG, PNG, WebP, AVIF, or MP4 files in `img/` (`IMG/` is also supported). From the project directory, run:

```sh
python3 -I generate-memories.py
```

The generator writes `memories-manifest.js`, a list of relative paths rather than a copy of the media. Nothing is uploaded. The gallery uses this list; it cannot discover new files by itself. If the manifest is missing, generate it locally and reload page four. Run the same command after adding, renaming, or removing media.

## Optional settings

Add a `memories` object to `recipient.json` if you want to override the defaults:

- `mode`: `"manual"` (default) or `"automatic"`.
- `order`, `exclude`: arrays of project-relative paths, such as `"img/example.mp4"`. Ordered entries come first, followed by the remaining memories in filename order.
- `captions`: an object mapping those same paths to caption strings.
- `minimumCardSize`: smallest desktop layout size target in pixels before switching to a scroll strip (default `126`).
- `timing`: optional millisecond values for `glow`, `enter`, `spotlight`, `settle`, `restore`, `finish`, and automatic-playback `interval`. Set `spotlight` to change how long each memory stays on display before settling.
- `drift`: an object mapping paths to optional per-card `x` and `y` offsets in pixels, `rotation` in degrees, and `duration` and `phase` in seconds.

The manifest also works when opening the HTML directly. To load optional settings from JSON, use the local HTTP preview.
