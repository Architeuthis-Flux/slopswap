import sys, pyreadr, pandas as pd
pd.set_option("display.width",250); pd.set_option("display.max_rows",500)
d = sys.argv[1]; out = sys.argv[2]
p1 = pyreadr.read_r(f"{d}/pacfin_all1.rda")["pacfin_all1"]
sq = p1[p1.species_code=="MSQD"]
print(sq.groupby(["state"]).year.agg(["min","max","count"]))
piv = sq.pivot_table(index="year",columns="state",values="landings_mt",aggfunc="sum")
print(piv.round(0).to_string())
piv.to_csv(f"{out}/pacfin_annual_state_mt.csv")
p5 = pyreadr.read_r(f"{d}/pacfin_all5.rda")["pacfin_all5"]
s5 = p5[p5.spp_code=="MSQD"]
print(s5.port_name.unique(), s5.year.min(), s5.year.max())
piv5 = s5.pivot_table(index="year",columns="port_code",values="landings_mt",aggfunc="sum")
print(piv5.round(0).to_string())
piv5.to_csv(f"{out}/pacfin_annual_port_mt.csv")
print(s5[["port_code","port_name","state"]].drop_duplicates().to_string())
print(s5.groupby("confidential").size())
p6 = pyreadr.read_r(f"{d}/pacfin_all6.rda")["pacfin_all6"]
s6 = p6[p6.spp_code=="MSQD"]
print(s6.groupby("state").year.agg(["min","max","count"]))
s6.to_csv(f"{out}/pacfin_monthly_state.csv",index=False)
sw = pyreadr.read_r(f"{d}/swfsc.rda")["swfsc"]
ss = sw[sw.comm_name_orig.str.contains("quid",case=False,na=False)]
print(ss.comm_name_orig.unique(), ss.dataset.unique(), ss.port_complex.unique(), ss.year.min(), ss.year.max())
ss.to_csv(f"{out}/swfsc_squid_monthly.csv",index=False)
