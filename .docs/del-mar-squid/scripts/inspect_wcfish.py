import sys, pyreadr, pandas as pd
d = sys.argv[1]
for f in ["pacfin_all1","pacfin_all2","pacfin_all5","pacfin_all6","noaa","swfsc","calcom"]:
    try:
        r = pyreadr.read_r(f"{d}/{f}.rda")
        for k,df in r.items():
            print("==",f,k,df.shape)
            print(list(df.columns))
            print(df.head(3).to_string())
    except Exception as e:
        print("ERR",f,e)
