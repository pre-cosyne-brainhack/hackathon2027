# Branding

The Pre-COSYNE Brainhack organization logo, and the scripts that draw it.

| File                             | What it is                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------- |
| `logo.svg`                       | The logo, for light backgrounds.                                                |
| `logo-dark.svg`                  | The logo, for dark backgrounds.                                                 |
| `logo-mono.svg`                  | The logo in navy alone, for print and stickers.                                 |
| `logo-small.svg`                 | Heavier lines and larger tiles, for avatars and favicons at 40 px and under.    |
| `logo-avatar.png`                | `logo.svg` on a cream square, 1024 px, for the GitHub organization.             |
| `logo-dandi-torchbrain.svg`      | The 2027 edition: the logo inside the torch_brain flame, wearing the DANDI hat. |
| `logo-dandi-torchbrain-dark.svg` | The same, for dark backgrounds.                                                 |

## Artistic statement

COSYNE alternates between Lisbon and Montreal.
So our logo reflects the spirit of both cities:
Lisbon's, in 2026, covered it in blue tile.
That was a nod to the azulejo, the painted, glazed tile that has dressed Lisbon's churches, palaces and house fronts for five centuries, most famously in cobalt blue on white.
Montréal's, in 2025, wrote the brain in binary: 0s and 1s tucked between the folds, and a few red squares where something stands out - the original design of the 2025 hackathon logo.
It was a nod to the city's place in machine learning: Montréal is home to Mila, the institute Yoshua Bengio founded and one of the largest academic deep-learning labs in the world.
For 2027 the event is co-organized by the Center for Open Neuroscience (CON) and torch_brain.
CON leads the DANDI project, whose hat is recognizable; likewise, the unique aspect of the torch_brain logo is the background aflame.

## What the logo says

The right hemisphere is the 2025 (Montréal) logo's: its folds, its 0s and 1s, and its red squares.
The left hemisphere mirrors those folds and swaps the digits for blue tilework, after the 2026 (Lisbon) logo.
Its tiles answer the right side's content: a diamond for 1, a ring for 0, and a gold hollow diamond opposite each red square.

## Redrawing it

```bash
pip install shapely
python docs/branding/make_logo.py
python docs/branding/make_logo_dandi_torchbrain.py
```

`geometry.py` holds the numbers both scripts draw from: the fold centerlines and the digits' positions, the flame's outline and the hat's shapes.
`make_logo.py` draws the organization logo in its four versions, and `make_logo_dandi_torchbrain.py` draws the 2027 edition around it.
The colors, and how far a motif may shrink to fit a cut tile, are constants at the top of `make_logo.py`; the line weights and tile size are the arguments of its `brain()`.
`logo-avatar.png` is rendered from `logo.svg` by hand; redo it after changing the logo.

## Credits

The hat is the [DANDI](https://dandiarchive.org) logo's and the flame is the [torch_brain](https://github.com/neuro-galaxy/torch_brain) logo's: see [`docs/licenses.md`](../licenses.md).
