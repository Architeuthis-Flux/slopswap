"""Market squid by port area, 2005-2021, as the state shows it in public: CDFW's Marine Fisheries Data Explorer,
"Pounds and Value of Landings of Commercial Fish into California by Area", read 1 December 2026. Pounds.
None is a cell the state withholds ("Confidential": too few dealers to show). Nothing withheld there is filled in from anywhere else.
The count of landing records a year is not in the public explorer; it is from the state's final tables for those years, used with leave.
Writes long/state_public_2005_2021.json."""
import json
W = "/home/claude/work"; C = None
K = ["EU", "FB", "BB", "SF", "MON", "MB", "SB", "LA", "SD", "total"]
PUB = {
 2005: [0, 0, C, C, 4224691, C, 54206384, 70207733, 0, 128728293],
 2006: [0, C, 0, C, 1135153, 0, 25426836, 81806330, 2997, 108375516],
 2007: [0, 0, 0, C, 18907, C, 79560211, 29453239, C, 109069263],
 2008: [0, 0, 0, C, C, 0, 44714828, 39137349, C, 83996824],
 2009: [0, C, 0, C, 2287236, 338537, 137184375, 65132526, C, 205263558],
 2010: [0, C, 0, C, 42914950, 259, 126002976, 118063974, C, 288463131],
 2011: [0, 0, 0, C, 30589815, 181008, 123379464, 112626415, C, 268189643],
 2012: [0, 0, 0, 17749345, 19425126, 2125175, 63583202, 112577326, 3735, 215463909],
 2013: [0, C, C, 15918940, 30298982, 4265649, 99744318, 79962664, 1249, 230191869],
 2014: [4794649, 0, C, 22935855, 91444453, 4322495, 71166838, 34405183, 0, C],
 2015: [0, C, C, 12647855, 29809322, 1260413, 34286188, 1920305, 0, 81143758],
 2016: [0, 0, 0, 12172718, 15360220, 1412659, 34122633, 18704992, 0, 81773222],
 2017: [0, 0, 0, 4234652, 14689455, 2296956, 87676632, 28816361, C, C],
 2018: [0, 0, 0, 3057697, 27369299, 178866, 27691701, 14902426, C, C],
 2019: [514532, 0, 0, 446050, 5067183, C, 9110533, 11980598, C, 27198474],
 2020: [0, C, 535060, 5678752, 26570353, 192341, 4937370, 7056485, 0, C],
 2021: [0, C, 0, 6286167, 41261656, C, 35205581, 16687472, C, 99515765],
}
# landing records a year for market squid (statewide), from the state's final tables
RECORDS = {2005: 2954, 2006: 2111, 2007: 2388, 2008: 2102, 2009: 4160, 2010: 4336, 2011: 4730, 2012: 4312, 2013: 3458, 2014: 3711, 2015: 1497,
           2016: 2513, 2017: 3705, 2018: 2237, 2019: 1331, 2020: 2236, 2021: 3294}
out = {"source": "CDFW Marine Fisheries Data Explorer, pounds and value of landings into California by area, read 1 December 2026; null is a cell the state withholds",
       "records_source": "count of market squid landing records a year, statewide, from the state's final landing tables for 2005-2021",
       "years": {y: {"lb": dict(zip(K[:9], v[:9])), "total_lb": v[9], "records": RECORDS[y]} for y, v in PUB.items()}}
json.dump(out, open(f"{W}/long/state_public_2005_2021.json", "w"), separators=(",", ":"))
print("written:", len(PUB), "years;", sum(1 for v in PUB.values() for c in v[:9] if c is None), "cells withheld by the state")
