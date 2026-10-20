"""Sync hook clips from the shared Google Drive folder into the library.

Usage: python drive_sync.py <folder url or id> <library dir>

The Drive folder has subfolders format1 (satisfying), format2 (Zach D-style stories)
and format3 (random clips, or a .docx / .txt listing Drive video links). Files land in
<library>/satisfying, <library>/stories and <library>/random with slug names; files
already there are skipped. gdown lists at most 50 files per folder.
"""

import os
import re
import sys
import zipfile

import gdown

VIDEO_EXT = {".mp4", ".mov", ".m4v", ".webm", ".mkv"}
TARGETS = {"format1": "satisfying", "format2": "stories", "format3": "random"}


def slug(name):
    base = os.path.splitext(name)[0]
    base = re.sub(r"vidssave\.com|snapgram\.io_|\b\d{3,4}p\b", "", base, flags=re.I)
    base = re.sub(r"[^a-z0-9]+", "-", base.lower()).strip("-")
    return base or "clip"


def doc_links(path):
    """Drive file ids listed in a .docx or .txt file."""
    if path.endswith(".docx"):
        with zipfile.ZipFile(path) as z:
            text = z.read("word/document.xml").decode("utf8", "ignore")
    else:
        text = open(path, encoding="utf8", errors="ignore").read()
    return list(dict.fromkeys(re.findall(r"drive\.google\.com/file/d/([\w-]{20,})", text)))


def main():
    folder, library = sys.argv[1], sys.argv[2]
    kwargs = {"url": folder} if folder.startswith("http") else {"id": folder}
    files = gdown.download_folder(**kwargs, skip_download=True, quiet=True) or []
    new = 0
    for f in files:
        parts = re.split(r"[\\/]", f.path)
        sub = TARGETS.get(parts[0].lower()) if len(parts) > 1 else None
        if not sub:
            continue
        dest = os.path.join(library, sub)
        os.makedirs(dest, exist_ok=True)
        name = parts[-1]
        ext = os.path.splitext(name)[1].lower()
        if ext in VIDEO_EXT:
            out = os.path.join(dest, slug(name) + ext)
            if not os.path.exists(out):
                gdown.download(id=f.id, output=out, quiet=True)
                new += 1
        elif ext in {".docx", ".txt"}:
            listing = os.path.join(dest, "_links" + ext)
            gdown.download(id=f.id, output=listing, quiet=True)
            links = doc_links(listing)
            print(f"{name}: {len(links)} Drive links", file=sys.stderr)
            for link_id in links:
                if any(n.startswith(f"drive-{link_id[:10]}") for n in os.listdir(dest)):
                    continue
                try:
                    got = gdown.download(id=link_id, output=os.path.join(dest, ""), quiet=True)
                except Exception as e:  # keep going; one bad link shouldn't stop the sync
                    got = None
                    print(f"link {link_id}: {e}", file=sys.stderr)
                if got:
                    ext2 = os.path.splitext(got)[1].lower() or ".mp4"
                    os.replace(got, os.path.join(dest, f"drive-{link_id[:10]}-{slug(os.path.basename(got))}{ext2}"))
                    new += 1
                else:
                    print(f"link {link_id}: download failed (is it shared as 'Anyone with the link'?)", file=sys.stderr)
    print(f"{len(files)} entries in Drive folder, {new} new clips", file=sys.stderr)


if __name__ == "__main__":
    main()
