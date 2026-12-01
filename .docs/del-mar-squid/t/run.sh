#!/bin/sh
# usage: t/run.sh test|phone [width]
W=/home/claude/work/squid2
google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars --window-size=${2:-1280},1000 --virtual-time-budget=${BUDGET:-15000} --allow-file-access-from-files --dump-dom file://$W/out/$1.html 2>/dev/null | python3 -c "
import sys,re,html,json
s=sys.stdin.read();m=re.findall(r'<pre id=\"report\">(.*?)</pre>',s,re.S)
print(html.unescape(m[-1]) if m else 'NO REPORT')"
