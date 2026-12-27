#!/usr/bin/env python3
"""EPG_OFFICIAL_V482 refresh: scrape OFFICIAL programme guides only
(Al Jazeera English aljazeera.com/schedule, ABC News Australia
abc.net.au guide) into data/epg.json. No aggregators, no invented
programmes. Run daily server-side (GitHub workflow step:
python3 scripts/epg_refresh.py && git add data/epg.json).
App auto-hides EPG when fetchedAt is >36h old."""
import json,re,html,urllib.request,datetime,os
def fetch(u):
    req=urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"})
    return urllib.request.urlopen(req,timeout=30).read().decode("utf-8","ignore")
def main():
    today=datetime.datetime.now(datetime.timezone.utc).date()
    # Al Jazeera sections are weekday-named, times UTC (verified active row)
    aj=fetch("https://www.aljazeera.com/schedule/"); ajp=[]
    days=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"]
    for i in range(7):
        d=today+datetime.timedelta(days=i); name=days[d.weekday()]
        m=re.search(r'id="%s-schedule.*?</table>'%name,aj,re.S)
        if not m: continue
        for t,n in re.findall(r'schedule__row__timeslot">(\d\d:\d\d)</td><td class="schedule__row__showname">([^<]+)</td>',m.group(0)):
            dt=datetime.datetime.combine(d,datetime.time(int(t[:2]),int(t[3:])),tzinfo=datetime.timezone.utc)
            ajp.append({"start":dt.isoformat().replace("+00:00","Z"),"title":html.unescape(n).strip()})
    abc=fetch("https://www.abc.net.au/tv/guide/abcnews24-7day-guide.htm"); abcp=[]
    for dm,body in re.findall(r'<h5>(?:\w+), (\w+) (\d+)</h5>(.*?)(?=<div class="day">|</div>\s*</div>)',abc,re.S):
        for t,n in re.findall(r'<td class="tv-time">\s*(\d+:\d+ [ap]m)</td>\s*<td>([^<]+)</td>',body):
            tt=datetime.datetime.strptime(t.strip(),"%I:%M %p")
            month=datetime.datetime.strptime(dm[0],"%B").month
            year=today.year+(1 if month<today.month else 0)
            dt=datetime.datetime(year,month,int(dm[1]),tt.hour,tt.minute,tzinfo=datetime.timezone(datetime.timedelta(hours=11)))
            abcp.append({"start":dt.astimezone(datetime.timezone.utc).isoformat().replace("+00:00","Z"),"title":html.unescape(n).strip()})
    if len(ajp)<5 and len(abcp)<5: raise SystemExit("EPG parse failed, keeping old file")
    epg={"fetchedAt":datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=6))).isoformat(),
     "note":"Official sources only. Al Jazeera English + ABC News Australia; other channels have no official free guide, none invented.",
     "channels":{"Al Jazeera English":{"source":"https://www.aljazeera.com/schedule/","programmes":ajp},
                 "ABC News Australia":{"source":"https://www.abc.net.au/tv/guide/abcnews24-7day-guide.htm","programmes":abcp}}}
    out=os.path.join(os.path.dirname(__file__),"..","data","epg.json")
    json.dump(epg,open(out,"w"),ensure_ascii=False,separators=(",",":"))
    print("epg aj",len(ajp),"abc",len(abcp))
if __name__=="__main__": main()
