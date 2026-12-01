import sys, pandas as pd
pd.set_option("display.width",250); pd.set_option("display.max_rows",500)
d=sys.argv[1]
ss=pd.read_csv(f"{d}/swfsc_squid_monthly.csv")
ss=ss[ss.comm_name_orig=="Squid, Market"]
ss["mt"]=ss.landings_kg/1000
print(ss.month.unique())
a=ss.pivot_table(index="year",columns="port_complex",values="mt",aggfunc="sum").fillna(0)
a["total"]=a.sum(axis=1)
print(a.round(0).to_string())
a.to_csv(f"{d}/swfsc_annual_port_mt.csv")
pm=pd.read_csv(f"{d}/pacfin_monthly_state.csv")
print(pm.groupby(["state","year"]).landings_mt.sum().unstack(0).round(0).tail(12))
print(pm.confidential.value_counts(dropna=False))
