"""Ambil tajuk berita CPNS dari Google News RSS, tulis berita.json (judul, sumber, tanggal, tautan)."""
import json, re, urllib.request, xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from datetime import datetime, timezone
import os, sys

URL = "https://news.google.com/rss/search?q=CPNS+OR+%22seleksi+CASN%22+OR+SSCASN+when:14d&hl=id&gl=ID&ceid=ID:id"
req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 (pusatcpns berita bot)"})
data = open(sys.argv[1], "rb").read() if len(sys.argv) > 1 else urllib.request.urlopen(req, timeout=30).read()
root = ET.fromstring(data)
OK = ("kompas", "detik", "cnn indonesia", "cnbc indonesia", "tempo", "antara", "liputan6", "tribun", "okezone",
      "kumparan", "idn times", "bisnis.com", "republika", "kontan", "media indonesia", "suara.com", "jpnn",
      "sindonews", "metrotv", "bkn", "menpan", "katadata", "beritasatu", "inews", "viva", "medcom")
items, seen = [], set()
for it in root.iter("item"):
    title = (it.findtext("title") or "").strip()
    src = (it.findtext("source") or "").strip()
    if src and title.endswith(" - " + src):
        title = title[: -len(" - " + src)]
    if not any(k in src.lower() for k in OK):
        continue
    key = title.lower()[:60]
    # Tajuk campuran seperti "[POPULER TREN] ... | ..." atau yang tidak menyebut CPNS membingungkan di pita beranda.
    if title.startswith("[") or not re.search(r"cpns|casn|\basn\b|pppk|sscasn|\bskd\b|\bskb\b", title, re.I):
        continue
    if not title or key in seen:
        continue
    seen.add(key)
    try:
        d = parsedate_to_datetime(it.findtext("pubDate")).isoformat()
    except Exception:
        d = ""
    items.append({"judul": title, "sumber": src, "tanggal": d, "tautan": it.findtext("link")})
items.sort(key=lambda x: x["tanggal"], reverse=True)
items = items[:8]
if items:
    with open("berita.json", "w", encoding="utf-8") as f:
        json.dump({"diperbarui": datetime.now(timezone.utc).isoformat(), "berita": items}, f, ensure_ascii=False, indent=1)
print(len(items), "berita")
