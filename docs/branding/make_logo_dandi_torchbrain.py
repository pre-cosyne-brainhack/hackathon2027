"""Draws the DANDI and torch_brain edition of the logo: the organization logo inside the torch_brain flame, wearing the DANDI hat.

Usage: python make_logo_dandi_torchbrain.py    (needs shapely)
"""

from pathlib import Path

from geometry import FLAME, HAT_BAND, HAT_BRIM, HAT_CROWN, HAT_TOP
from make_logo import DARK, LIGHT, brain, n

HERE = Path(__file__).parent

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
    shapes = (
        f'<ellipse cx="{HAT_BRIM[0]}" cy="{HAT_BRIM[1]}" rx="{HAT_BRIM[2]}" ry="{HAT_BRIM[3]}"/>'
        f'<path d="{HAT_BAND}"/>'
        f'<ellipse cx="{HAT_TOP[0]}" cy="{HAT_TOP[1]}" rx="{HAT_TOP[2]}" ry="{HAT_TOP[3]}"/>'
    )
    body = (
        f'<ellipse cx="{HAT_BRIM[0]}" cy="{HAT_BRIM[1]}" rx="{HAT_BRIM[2]}" ry="{HAT_BRIM[3]}" fill="#000000"/>'
        f'<path d="{HAT_BAND}" fill="#FFFFFF"/><path d="{HAT_CROWN}" fill="#000000"/>'
        f'<ellipse cx="{HAT_TOP[0]}" cy="{HAT_TOP[1]}" rx="{HAT_TOP[2]}" ry="{HAT_TOP[3]}" fill="#000000"/>'
    )
    return (
        f'<g transform="translate({x} {y}) rotate({tilt}) scale({scale}) translate(-368 -452)">'
        f'<g fill="{halo}" stroke="{halo}" stroke-width="48" stroke-linejoin="round">{shapes}</g>{body}</g>'
    )


def edition(theme, halo):
    x, y, scale = BRAIN_AT
    return flame() + f'<g transform="translate({x} {y}) scale({scale})">{brain(theme)}</g>' + hat(halo)


def svg(inner):
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 104 104" role="img">'
        f"<title>Pre-COSYNE Brainhack with DANDI and torch_brain</title>{inner}</svg>\n"
    )


def main():
    (HERE / "logo-dandi-torchbrain.svg").write_text(svg(edition(LIGHT, "#F4F0E6")))
    (HERE / "logo-dandi-torchbrain-dark.svg").write_text(svg(edition(DARK, "#EAF0F8")))


if __name__ == "__main__":
    main()
