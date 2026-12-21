"""네이버 블로그 공개 방문자 정보(오늘·전체 방문자, 이웃 수)를 매시간 읽어 stats/blog_visitors.csv에 하루 1줄로 쌓음 (원장 승인 12/21)
주간 방문자 = 이번 주 마지막 날 전체 방문자 - 지난주 마지막 날 전체 방문자"""
import csv, json, os, re, urllib.request
from datetime import datetime, timedelta, timezone

BLOG = "truemathplus"
OUT = "stats/blog_visitors.csv"
KST = timezone(timedelta(hours=9))

def get(url, ref):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)", "Referer": ref, "Accept": "application/json, text/plain, */*"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.status, r.read().decode("utf-8", "replace")

info, t = {}, ""
try:
    st, t = get(f"https://m.blog.naver.com/rego/BlogInfo.naver?blogId={BLOG}", f"https://m.blog.naver.com/{BLOG}")
    r = json.loads(t[t.find("{"):]).get("result", {})
    info = {"today": r.get("dayVisitorCount"), "total": r.get("totalVisitorCount"), "neighbors": r.get("subscriberCount")}
    print("BlogInfo", st, info)
except Exception as e:
    print("BlogInfo 실패:", e, t[:300])

if info.get("today") is None:
    raise SystemExit("방문자 수를 못 읽음")
today = datetime.now(KST).strftime("%Y-%m-%d")
rows = {}
if os.path.exists(OUT):
    with open(OUT, encoding="utf-8") as f:
        rows = {r["date"]: r for r in csv.DictReader(f)}
rows[today] = {"date": today, "today": info.get("today", ""), "total": info.get("total", ""), "neighbors": info.get("neighbors", "")}
os.makedirs("stats", exist_ok=True)
with open(OUT, "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["date", "today", "total", "neighbors"]); w.writeheader()
    for d in sorted(rows): w.writerow(rows[d])
print("저장:", rows[today])
