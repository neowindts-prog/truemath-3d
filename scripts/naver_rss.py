"""네이버 블로그 RSS → 홈페이지 '학원 소식' 자동 반영 (GitHub Actions에서 실행)
- news.json 갱신 (화면 카드용)
- index.html의 <!--NEWS-->...<!--/NEWS--> 사이 정적 HTML 갱신 (검색·AI 로봇용)
"""
import html, json, re, sys, urllib.request, xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

BLOG = "truemathplus"
RSS = f"https://rss.blog.naver.com/{BLOG}.xml"
N = 8

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (homepage rss sync)"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()

def clean(s, n=110):
    s = re.sub(r"<[^>]+>", " ", s or "")
    s = html.unescape(s)
    s = re.sub(r"\s+", " ", s).strip()
    return (s[:n].rstrip() + "…") if len(s) > n else s

def parse(xml_bytes):
    root = ET.fromstring(xml_bytes)
    out = []
    for it in root.iter("item"):
        g = lambda k: (it.findtext(k) or "").strip()
        desc = g("description")
        m = re.search(r'<img[^>]+src="([^"]+)"', html.unescape(desc))
        link = re.sub(r"\?fromRss.*$", "", g("link"))
        try:
            d = parsedate_to_datetime(g("pubDate")).strftime("%Y-%m-%d")
        except Exception:
            d = ""
        out.append({"t": html.unescape(g("title")), "link": link, "date": d,
                    "cat": html.unescape(g("category")), "desc": clean(desc),
                    "img": m.group(1) if m else ""})
        if len(out) >= N:
            break
    return out

def static_html(items):
    e = lambda s: html.escape(s, quote=True)
    return "".join(
        f'<a class="card" href="{e(i["link"])}" target="_blank" rel="noopener" style="text-decoration:none">'
        f'<div class="bd"><p class="k">{e(i["cat"] or "블로그")} · {e(i["date"])}</p><h3>{e(i["t"])}</h3>'
        f'<p class="small" style="margin:8px 0 0">{e(i["desc"])}</p></div></a>' for i in items)

def main():
    src = sys.argv[1] if len(sys.argv) > 1 else None
    data = open(src, "rb").read() if src else fetch(RSS)
    items = parse(data)
    if not items:
        print("RSS에 글이 없음 → 변경 안 함"); return
    json.dump({"source": f"https://blog.naver.com/{BLOG}", "items": items},
              open("news.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    h = open("index.html", encoding="utf-8").read()
    h2 = re.sub(r"<!--NEWS-->[\s\S]*?<!--/NEWS-->", "<!--NEWS-->" + static_html(items) + "<!--/NEWS-->", h)
    open("index.html", "w", encoding="utf-8").write(h2)
    print(f"{len(items)}개 글 반영: {items[0]['date']} {items[0]['t']}")

main()
