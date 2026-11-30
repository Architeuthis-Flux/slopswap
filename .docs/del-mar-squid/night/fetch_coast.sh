#!/bin/sh
# Sea-surface temperature on the squid grounds, NOAA OISST v2.1 from the CoastWatch ERDDAP server. Change END to refresh, then run coast.py and build.py.
END=${1:-2026-11-14}
B="https://coastwatch.pfeg.noaa.gov/erddap/griddap/ncdcOisst21Agg_LonPM180.csv"
mkdir -p dl && cd dl
curl -s -g -o south.csv   "$B?anom[(1981-09-01T12:00:00Z):5:(${END}T12:00:00Z)][(0.0)][(33.125):1:(34.375)][(-120.375):1:(-118.125)]"
curl -s -g -o north.csv   "$B?anom[(1981-09-01T12:00:00Z):5:(${END}T12:00:00Z)][(0.0)][(36.125):1:(37.375)][(-123.125):1:(-121.875)]"
curl -s -g -o south26.csv "$B?anom[(2026-07-01T12:00:00Z):1:(${END}T12:00:00Z)][(0.0)][(33.125):1:(34.375)][(-120.375):1:(-118.125)]"
curl -s -g -o north26.csv "$B?anom[(2026-07-01T12:00:00Z):1:(${END}T12:00:00Z)][(0.0)][(36.125):1:(37.375)][(-123.125):1:(-121.875)]"
