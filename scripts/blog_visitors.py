"""네이버 블로그 공개 방문자 수(위젯과 같은 값)를 매일 모아 stats/blog_visitors.csv에 쌓음"""
import csv, os, re, urllib.request

BLOG = "truemathplus"
URLS = [f"https://blog.naver.com/NVisitorgp4Ajax.naver?blogId={BLOG}",
        f"https://blog.naver.com/NVisitorgp4Ajax.nhn?blogId={BLOG}"]
OUT = "stats/blog_visitors.csv"

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Referer": f"https://blog.naver.com/{BLOG}"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")

rows = {}
for u in URLS:
    try:
        t = get(u)
    except Exception as e:
        print("실패", u, e); continue
    for d, c in re.findall(r'id="(\d{8})"\s+cnt="(\d+)"', t):
        rows[d] = int(c)
    if rows: break
    print("형식 확인 필요:", t[:300])

if not rows:
    raise SystemExit("방문자 수를 못 읽음")
old = {}
if os.path.exists(OUT):
    with open(OUT, encoding="utf-8") as f:
        old = {r["date"]: int(r["visitors"]) for r in csv.DictReader(f)}
old.update(rows)  # 최근 값으로 덮어씀(오늘 값은 계속 늘어남)
os.makedirs("stats", exist_ok=True)
with open(OUT, "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f); w.writerow(["date", "visitors"])
    for d in sorted(old): w.writerow([d, old[d]])
print("저장:", sorted(rows.items())[-5:])
