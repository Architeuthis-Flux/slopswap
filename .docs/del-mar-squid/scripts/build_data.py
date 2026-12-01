"""Assemble all source series into tidy CSVs. Raw values transcribed from the sources named in each block."""
import sys, io, pandas as pd, numpy as np
D = sys.argv[1]
ST = 1.1023113  # short tons per metric ton
LB_PER_MT = 2204.6226

# ---- ONI (NOAA CPC oni.ascii.txt), DJF / NDJ / JJA
djf = dict(zip(range(1950,2027), [-1.32,-0.66,0.52,0.25,0.41,-0.50,-1.17,-0.27,1.69,0.60,0.02,0.00,-0.16,-0.33,0.95,-0.51,1.24,-0.46,-0.62,0.98,0.46,-1.29,-0.57,1.55,-1.87,-0.56,-1.49,0.71,0.71,0.19,0.62,-0.27,-0.05,2.14,-0.63,-1.01,-0.40,1.18,0.63,-1.64,0.18,0.35,1.54,0.13,0.07,0.88,-0.88,-0.41,2.22,-1.51,-1.47,-0.76,-0.15,0.90,0.34,0.62,-0.86,0.62,-1.76,-0.89,1.47,-1.29,-0.71,-0.24,-0.24,0.73,2.50,-0.08,-0.71,0.99,0.71,-0.99,-0.76,-0.55,1.84,-0.46,-0.39]))
jja = dict(zip(range(1950,2027), [-0.62,0.71,-0.45,0.63,-0.67,-0.72,-0.55,0.96,0.43,-0.19,0.01,0.08,0.00,0.76,-0.67,1.10,0.25,-0.02,0.44,0.37,-0.55,-0.68,1.00,-0.99,-0.46,-1.08,0.23,0.39,-0.37,0.09,0.18,-0.28,0.78,0.25,-0.39,-0.44,0.24,1.30,-1.30,-0.37,0.26,0.77,0.35,0.28,0.30,-0.30,-0.22,1.48,-0.63,-0.90,-0.48,-0.05,0.57,0.09,0.39,-0.04,0.12,-0.49,-0.33,0.50,-0.98,-0.37,0.28,-0.45,0.07,1.44,-0.19,0.14,0.20,0.38,-0.29,-0.35,-0.70,1.00,0.06,-0.11,1.80]))
assert len(djf)==77 and len(jja)==77

# ---- ERSSTv5 Nino monthly anomalies (CPC ersst5.nino.mth.91-20.ascii): rows YR MON N1+2 N3 N3.4 for Dec/Jan/Feb
raw = open(f"{D}/nino_djf_raw.txt").read()
n = pd.read_csv(io.StringIO(raw), sep=r"\s+", names=["yr","mon","n12","n3","n34"])
n["wy"] = np.where(n.mon==12, n.yr+1, n.yr)       # winter labelled by Jan/Feb year
cnt = n.groupby("wy").size()
w = n.groupby("wy")[["n12","n3","n34"]].mean()
w = w[cnt==3]
enso = pd.DataFrame({"year":list(djf)}).set_index("year")
enso["oni_djf"]=pd.Series(djf); enso["oni_jja"]=pd.Series(jja)
enso = enso.join(w.rename(columns={"n12":"n12_djf","n3":"n3_djf","n34":"n34_djf"}))
enso.round(3).to_csv(f"{D}/enso_winter.csv")

# ---- California calendar-year landings (mt): SWFSC 1928-1980, PacFIN 1981-2024, CDFW 2025
sw = pd.read_csv(f"{D}/swfsc_annual_port_mt.csv").set_index("year")["total"]
pf = pd.read_csv(f"{D}/pacfin_annual_state_mt.csv").set_index("year")
ca = pd.concat([sw.loc[:1980], pf["California"].loc[1981:2024]])
ca.loc[2025] = 174231738/LB_PER_MT
src = pd.Series(np.where(ca.index<=1980,"SWFSC/CDFW Fish Bulletin monthly landings", np.where(ca.index<=2024,"PacFIN","CDFW 2025 By the Numbers")), index=ca.index)
cadf = pd.DataFrame({"mt":ca.round(1),"short_tons":(ca*ST).round(0),"source":src}); cadf.index.name="year"
cadf.to_csv(f"{D}/ca_annual.csv")

# ---- Oregon calendar-year landings: PacFIN 1981-2015 (mt), ODFW 2016-2025 (lb)
orr = pf["Oregon"].loc[1981:2015].fillna(0.0)
odfw = dict(zip(range(2016,2026),[2778302,80,7046339,5248216,10297283,7837853,5521326,6,407355,1298403]))
for y,lb in odfw.items(): orr.loc[y]=lb/LB_PER_MT
ordf = pd.DataFrame({"mt":orr.round(1),"short_tons":(orr*ST).round(0),"source":np.where(orr.index<=2015,"PacFIN","ODFW landing statistics")}); ordf.index.name="year"
ordf.to_csv(f"{D}/or_annual.csv")

# ---- CDFW MSFMP Amendment 1 (Aug 2025) Table 2-2: season landings, short tons, north / south of Pt Conception
t22 = """1927-28 1567 4
1928-29 686 44
1929-30 2303 16
1930-31 5494 16
1931-32 792 71
1932-33 2072 28
1933-34 430 4
1934-35 736 19
1935-36 329 19
1936-37 451 17
1937-38 245 61
1938-39 754 11
1939-40 522 53
1940-41 818 86
1941-42 694 47
1942-43 406 34
1943-44 4529 18
1944-45 5435 38
1945-46 7586 27
1946-47 19777 18
1947-48 8728 64
1948-49 7599 59
1949-50 3087 2
1950-51 2997 2
1951-52 5844 374
1952-53 1746 2649
1953-54 2076 391
1954-55 3772 77
1955-56 6714 119
1956-57 9828 478
1957-58 5496 1753
1958-59 1902 2848
1959-60 7140 94
1960-61 1103 996
1961-62 1987 4075
1962-63 2886 2028
1963-64 3174 1641
1964-65 4551 5223
1965-66 4439 4508
1966-67 5597 4211
1967-68 5617 6088
1968-69 7289 2668
1969-70 5780 6186
1970-71 4314 8861
1971-72 8328 4475
1972-73 6124 5057
1973-74 621 7696
1974-75 7248 5302
1975-76 2495 10563
1976-77 2511 6587
1977-78 2235 12050
1978-79 10343 8680
1979-80 14169 7213
1980-81 7860 12087
1981-82 14132 11700
1982-83 11697 1516
1983-84 1061 27
1984-85 549 804
1985-86 4276 10100
1986-87 6967 18636
1987-88 6632 18582
1988-89 5765 42430
1989-90 7829 25222
1990-91 8871 23602
1991-92 9013 29653
1992-93 9450 9343
1993-94 10012 44440
1994-95 19103 44489
1995-96 3676 90157
1996-97 5828 118481
1997-98 9275 1623
1998-99 26 11673
1999-00 308 126464
2000-01 7730 115681
2001-02 10094 92621
2002-03 27828 19166
2003-04 19673 40803
2004-05 7303 49270
2005-06 2206 79902
2006-07 630 37736
2007-08 35 50600
2008-09 923 39223
2009-10 967 92637
2010-11 23568 110074
2011-12 17061 117957
2012-13 21360 84727
2013-14 27607 87494
2014-15 63731 50841
2015-16 22324 18283
2016-17 15037 27360
2017-18 10934 62768
2018-19 15780 18491
2019-20 3066 12147
2020-21 16865 3904
2021-22 23785 39069
2022-23 4679 51700
2023-24 1090 28678"""
s = pd.read_csv(io.StringIO(t22), sep=" ", names=["season","north","south"])
s["start_year"]=s.season.str[:4].astype(int); s["total"]=s.north+s.south
s[["start_year","season","north","south","total"]].to_csv(f"{D}/cdfw_season_ns.csv", index=False)

# ---- Monthly statewide landings (mt): SWFSC by region 1928-2002, PacFIN statewide 2003-2021
ss = pd.read_csv(f"{D}/swfsc_squid_monthly.csv"); ss = ss[ss.comm_name_orig=="Squid, Market"].copy()
ss["mt"]=ss.landings_kg/1000
ss["region"]=np.where(ss.port_complex.isin(["Eureka","San Francisco","Monterey"]),"north","south")
m = ss.pivot_table(index=["year","month_num"],columns="region",values="mt",aggfunc="sum").fillna(0).reset_index()
m["month_num"]=m.month_num.astype(int); m["total"]=m.north+m.south
pm = pd.read_csv(f"{D}/pacfin_monthly_state.csv"); pm=pm[pm.state=="California"]
p = pm.groupby(["year","month_num"]).landings_mt.sum().reset_index().rename(columns={"landings_mt":"total"})
p["month_num"]=p.month_num.astype(int); p=p[p.year>=2003]; p["north"]=np.nan; p["south"]=np.nan
mm = pd.concat([m[["year","month_num","north","south","total"]], p[["year","month_num","north","south","total"]]])
# fill missing months with 0
idx = pd.MultiIndex.from_product([range(1928,2022),range(1,13)],names=["year","month_num"])
mm = mm.set_index(["year","month_num"]).reindex(idx)
mm["total"]=mm.total.fillna(0)
mm.loc[mm.index.get_level_values(0)<=2002,["north","south"]] = mm.loc[mm.index.get_level_values(0)<=2002,["north","south"]].fillna(0)
mm.round(1).to_csv(f"{D}/ca_monthly.csv")
print(enso.loc[[1958,1966,1973,1983,1992,1998,2010,2016,2024,2026]].round(2))
print(cadf.tail(6)); print(ordf.tail(11)); print(s.tail(3))
