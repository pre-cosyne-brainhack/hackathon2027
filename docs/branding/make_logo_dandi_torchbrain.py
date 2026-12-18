"""Draws the DANDI and torch_brain edition of the logo: the organization logo inside the torch_brain flame, wearing the DANDI hat.

The organization logo itself is drawn in the organization site's repository; this reads its light and dark SVGs,
from that repository's main branch by default, or from a local checkout's branding/ folder given as the one argument.

Usage: python make_logo_dandi_torchbrain.py [path/to/pre-cosyne-brainhack.github.io/branding]    (needs pyyaml)
"""

import sys
import urllib.request
from pathlib import Path

import yaml

HERE = Path(__file__).parent
ASSETS = HERE.parent.parent / "src" / "assets"
GEOMETRY = yaml.safe_load((HERE / "geometry.yaml").read_text())
FLAME = GEOMETRY["flame"]
HAT = GEOMETRY["hat"]
ORGANIZATION_LOGOS = "https://raw.githubusercontent.com/pre-cosyne-brainhack/pre-cosyne-brainhack.github.io/main/branding"


def n(value):
    """A coordinate, trimmed to two decimals."""
    return f"{value:.2f}".rstrip("0").rstrip(".")


def brain(name, source):
    """The organization logo's drawing: the inside of its SVG, after the title."""
    if source.startswith("https://"):
        with urllib.request.urlopen(f"{source}/{name}") as response:
            text = response.read().decode()
    else:
        text = (Path(source) / name).read_text()
    return text.split("</title>", 1)[1].rsplit("</svg>", 1)[0]

# Where the brain sits in the flame, and the hat on the brain (position, tilt in degrees, scale).
BRAIN_AT = (21.0, 21.0, 0.67)
HAT_AT = (41.5, 27.5, -28, 0.023)


def flame():
    """The flame's outline as a closed, smoothed curve (a Catmull-Rom spline through FLAME)."""
    count = len(FLAME)
    data = f"M{n(FLAME[0][0])} {n(FLAME[0][1])}"
    for i in range(count):
        p0, p1, p2, p3 = (FLAME[(i + k - 1) % count] for k in range(4))
        c1 = [p1[axis] + (p2[axis] - p0[axis]) / 6 for axis in (0, 1)]
        c2 = [p2[axis] - (p3[axis] - p1[axis]) / 6 for axis in (0, 1)]
        data += f"C{n(c1[0])} {n(c1[1])} {n(c2[0])} {n(c2[1])} {n(p2[0])} {n(p2[1])}"
    gradient = (
        '<defs><radialGradient id="flame" gradientUnits="userSpaceOnUse" cx="48" cy="62" r="56">'
        '<stop offset="0" stop-color="#FBB04C"/><stop offset="0.55" stop-color="#F47B38"/>'
        '<stop offset="1" stop-color="#EE3A2A"/></radialGradient></defs>'
    )
    return f'{gradient}<path d="{data}Z" fill="url(#flame)" transform="translate(1.7 0)"/>'


def hat(halo):
    """The DANDI hat, with a halo so it stays clear of the brain's outline."""
    x, y, tilt, scale = HAT_AT
    brim, top = (" ".join(f'{k}="{v}"' for k, v in HAT[part].items()) for part in ("brim", "top"))
    shapes = f'<ellipse {brim}/><path d="{HAT["band"]}"/><ellipse {top}/>'
    body = (
        f'<ellipse {brim} fill="#000000"/>'
        f'<path d="{HAT["band"]}" fill="#FFFFFF"/><path d="{HAT["crown"]}" fill="#000000"/>'
        f'<ellipse {top} fill="#000000"/>'
    )
    return (
        f'<g transform="translate({x} {y}) rotate({tilt}) scale({scale}) translate(-368 -452)">'
        f'<g fill="{halo}" stroke="{halo}" stroke-width="48" stroke-linejoin="round">{shapes}</g>{body}</g>'
    )


def edition(drawing, halo):
    x, y, scale = BRAIN_AT
    return flame() + f'<g transform="translate({x} {y}) scale({scale})">{drawing}</g>' + hat(halo)


def svg(inner):
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 104 104" role="img">'
        f"<title>Pre-COSYNE Brainhack with DANDI and torch_brain</title>{inner}</svg>\n"
    )


def main():
    source = sys.argv[1] if len(sys.argv) > 1 else ORGANIZATION_LOGOS
    (ASSETS / "logo.svg").write_text(svg(edition(brain("logo.svg", source), "#F4F0E6")))
    (ASSETS / "logo-dark.svg").write_text(svg(edition(brain("logo-dark.svg", source), "#EAF0F8")))


if __name__ == "__main__":
    main()
