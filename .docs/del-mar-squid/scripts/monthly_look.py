import sys, pandas as pd, numpy as np
pd.set_option("display.width",250); pd.set_option("display.max_rows",500)
d=sys.argv[1]
ss=pd.read_csv(f"{d}/swfsc_squid_monthly.csv"); ss=ss[ss.comm_name_orig=="Squid, Market"]
ss["mt"]=ss.landings_kg/1000
north=["Eureka","San Francisco","Monterey"]
ss["reg"]=np.where(ss.port_complex.isin(north),"N","S")
m=ss.pivot_table(index=["year","month_num"],columns="reg",values="mt",aggfunc="sum").fillna(0)
for y0 in [1957,1972,1982,1991,1997]:
    print("==",y0); print(m.loc[y0:y0+2].round(0).unstack(0).to_string())
pm=pd.read_csv(f"{d}/pacfin_monthly_state.csv")
ca=pm[pm.state=="California"].pivot_table(index="month_num",columns="year",values="landings_mt",aggfunc="sum").fillna(0)
print(ca[[2014,2015,2016,2017,2018,2019,2020,2021]].round(0).to_string())
orr=pm[pm.state=="Oregon"].pivot_table(index="month_num",columns="year",values="landings_mt",aggfunc="sum").fillna(0)
print(orr[[c for c in orr.columns if c>=2016]].round(0).to_string())
