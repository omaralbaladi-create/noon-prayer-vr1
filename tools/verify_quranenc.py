"""Fetch the Arabic Quran text and version list from QuranEnc and compare with assets/data/quran."""
import json, sys, time, unicodedata, urllib.request, pathlib

BASE = "https://quranenc.com/api/v1"
OUT = pathlib.Path("quranenc-out"); (OUT / "quran").mkdir(parents=True, exist_ok=True)

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "NoorPrayer-verify/1.0"})
    for i in range(4):
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                return json.loads(r.read().decode("utf-8"))
        except Exception as e:
            print("retry", url, e); time.sleep(2 + i * 2)
    raise SystemExit("failed: " + url)

lst = get(f"{BASE}/translations/list")
(OUT / "translations-list.json").write_text(json.dumps(lst, ensure_ascii=False, indent=1), encoding="utf-8")
items = lst.get("translations", [])
print("translations:", len(items))
for t in items:
    if t.get("language_iso_code") == "ar" or "arabic" in t.get("key", ""):
        print("ARABIC-ish:", t.get("key"), t.get("version"), t.get("last_update"), (t.get("title") or "")[:60])
print("LANGS:", sorted({t.get("language_iso_code") for t in items}))
for t in items:
    if t.get("language_iso_code") in ("ar", "ara", "arabic") or "moyassar" in t.get("key", "") or "quran" in t.get("key", "").lower():
        print("AR-LIKE:", t.get("key"), t.get("version"), t.get("last_update"), t.get("language_iso_code"))
ref = next((t for t in items if t.get("key") == "english_saheeh"), None)
print("english_saheeh:", ref and (ref.get("version"), ref.get("last_update")))

exact = nfc_only = diff = 0
problems = []
mine_dir = pathlib.Path("assets/data/quran")
for n in range(1, 115):
    res = get(f"{BASE}/translation/sura/english_saheeh/{n}")["result"]
    theirs = [r["arabic_text"] for r in sorted(res, key=lambda r: int(r["aya"]))]
    (OUT / "quran" / f"{n}.json").write_text(json.dumps(theirs, ensure_ascii=False), encoding="utf-8")
    mine = json.loads((mine_dir / f"{n}.json").read_text(encoding="utf-8"))
    if len(mine) != len(theirs):
        problems.append((n, 0, "COUNT", len(mine), len(theirs))); continue
    for i, (a, b) in enumerate(zip(mine, theirs), 1):
        if a == b: exact += 1
        elif unicodedata.normalize("NFC", a) == unicodedata.normalize("NFC", b) or sorted(a) == sorted(b) and len(a) == len(b):
            nfc_only += 1
        else:
            diff += 1
            if len(problems) < 40: problems.append((n, i, a, b))
print(f"verses identical: {exact}; only mark-order differences: {nfc_only}; different: {diff}")
for p in problems: print("DIFF", p)
