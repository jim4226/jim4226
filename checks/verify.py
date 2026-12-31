"""Offline integrity checks for the gallery. Python 3.11, no packages."""
import base64
import csv
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
SLUGS = ("h1", "weight-hive", "biomech-teleop", "bench",
         "humanvector", "atlas", "workspace-brain", "csis")


def require(condition, why):
    if not condition:
        raise ValueError(str(why))


def resource(page, value):
    link = urlsplit(value)
    if link.scheme or link.netloc:
        require(link.scheme in {"https", "mailto", "data"}, value)
        return
    if not link.path:
        return
    require(not link.path.startswith("/"), (page, value, "root-relative path"))
    dest = (page.parent / unquote(link.path)).resolve()
    require(dest.is_relative_to(ROOT) and dest.exists(), (page.name, value))


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = set()
        self.hashes = set()
        self.slugs = []
        self.nav = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            require(a["id"] not in self.ids, (self.path, "duplicate id", a["id"]))
            self.ids.add(a["id"])
        if "data-slug" in a:
            self.slugs.append(a["data-slug"])
        if tag == "lab-nav":
            self.nav += 1
        for attr in ("href", "src", "poster"):
            if attr in a:
                value = a[attr]
                resource(self.path, value)
                if value.startswith("#") and len(value) > 1 and tag == "a":
                    self.hashes.add(value[1:])


def generated(path):
    payload = (DOCS/path).read_text("utf8").split("\n", 1)[1]
    return json.loads(payload.split("=", 1)[1].strip().removesuffix(";"))


def data():
    poses = generated("h1/poses.js")
    with (ROOT/"research/h1/completion.csv").open(encoding="utf8", newline="") as f:
        expected = [[int(x["walker"]), float(x["one"]), float(x["many"])]
                    for x in csv.DictReader(f)]
    require(poses["scores"] == expected and len(expected) == 12, "H1 score mismatch")
    require(len(poses["clips"]) == 3 and all(c["frames"] for c in poses["clips"]), "H1 frames")
    atlas = generated("atlas/scan.js")
    require(len(atlas["groups"]) == 36 and len(atlas["labels"]) == 115, "anatomy groups")
    require(all(group in atlas["groups"] and n > 0 for _,group,n in atlas["labels"]), "CT labels")
    points = sum(n for _,_,n in atlas["labels"])
    require(len(base64.b64decode(atlas["points"],validate=True)) == points * 6, "CT point data")
    print(f"Data verified for 12 walkers, three reference motions and {points:,} surface points.")


def pages():
    for slug in ("",) + SLUGS:
        path = DOCS / slug / "index.html"
        page = Page(path)
        page.feed(path.read_text("utf8"))
        page.close()
        require(not page.hashes-page.ids, (path, page.hashes-page.ids))
        if not slug:
            require(tuple(page.slugs) == SLUGS, "Homepage project order")
            continue
        require(page.nav == 1, (slug, "navigation missing"))
        mp4 = (DOCS / "posters" / (slug+".mp4")).read_bytes()
        poster = (DOCS / "posters" / (slug+".webp")).read_bytes()
        require(mp4[4:8] == b"ftyp" and b"moov" in mp4, (slug, "video"))
        require(poster[8:12] == b"WEBP", (slug, "poster"))
    for css in DOCS.rglob("*.css"):
        for val in re.findall(r"url\(([^)]+)\)",css.read_text("utf8")):
            resource(css,val.strip("\"' "))
    for page in ROOT.rglob("*.md"):
        if "node_modules" in page.parts:
            continue
        for dest in re.findall(r"\]\(([^ )]+)\)",page.read_text("utf8")):
            resource(page,dest)
    print("Index, eight exhibits, media files and local links verified.")


if __name__ == "__main__":
    pages()
    data()
