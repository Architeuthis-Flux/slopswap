#!/bin/sh
# Rebuild the working tree for the squid outlook from this folder, so the page can be built, checked and tested again.
#   sh .docs/del-mar-squid/restore.sh            -> /home/claude/work   (what the scripts and tests expect)
#   SQUID_WORK=/somewhere sh .../restore.sh      -> build.py follows SQUID_WORK; the tests and the night scripts do not
# Then:  cd $W/squid2 && python3 build.py && node check_model.mjs out/index.html
set -e
D="$(cd "$(dirname "$0")" && pwd)"; S="$D/../../del-mar-squid"; W="${SQUID_WORK:-/home/claude/work}"
mkdir -p "$W/squid2/views" "$W/squid2/t" "$W/squid2/out" "$W/long" "$W/night" "$W/scripts" "$W/sdm" "$W/dl2" "$W/data" "$W/out_v1"
cp "$D"/ui.js "$D"/ask.js "$D"/model.js "$D"/index.src.html "$D"/build.py "$D"/check_model.mjs "$D"/view_kit.js "$D"/view_kit.css "$W/squid2/"
cp "$D"/views/* "$W/squid2/views/"; cp "$D"/t/* "$W/squid2/t/"; chmod +x "$W/squid2/t/run.sh"
cp "$S"/sst.js "$S"/sdm.js "$W/squid2/"                       # the two map files the page fetches on demand
cp "$D"/long/* "$D"/page_data.json "$D"/extra.json "$D"/state_public_2005_2021.json "$W/long/"
cp "$D"/v1/* "$W/out_v1/"; cp "$D"/night/* "$W/night/"; cp "$D"/sdm/* "$W/sdm/"
cp "$D"/scripts/* "$W/scripts/"
cp "$D"/dl2/* "$W/dl2/"; cp "$D"/data/* "$W/data/"
echo "restored to $W"
