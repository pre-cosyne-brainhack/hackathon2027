# Branding

The 2027 edition of the Pre-COSYNE Brainhack logo, and the script that draws it.
The organization logo it is built on, its artistic statement and the script that draws it live in the organization site's repository, under [`branding/`](https://github.com/pre-cosyne-brainhack/pre-cosyne-brainhack.github.io/tree/main/branding).

The script writes the two versions straight into the site's assets, where every page's header and favicon use them:

| File                       | What it is                                                                                   |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| `src/assets/logo.svg`      | The 2027 edition: the organization logo inside the torch_brain flame, wearing the DANDI hat. |
| `src/assets/logo-dark.svg` | The same, for dark backgrounds.                                                              |

## Artistic statement

For 2027 the event is co-organized by the Center for Open Neuroscience (CON) and torch_brain.
CON leads the DANDI project, whose hat is recognizable; likewise, the unique aspect of the torch_brain logo is the background aflame.

## Redrawing it

```bash
pip install pyyaml
python docs/branding/make_logo_dandi_torchbrain.py
```

The script reads the organization logo's `logo.svg` and `logo-dark.svg` from the organization site's main branch.
To draw from a local checkout instead (say, to try a change to the organization logo before it merges), pass its `branding/` folder: `python docs/branding/make_logo_dandi_torchbrain.py ../pre-cosyne-brainhack.github.io/branding`.
`geometry.yaml` holds the flame's outline and the hat's shapes.

## Credits

The hat is the [DANDI](https://dandiarchive.org) logo's and the flame is the [torch_brain](https://github.com/neuro-galaxy/torch_brain) logo's: see [`docs/licenses.md`](../licenses.md).
