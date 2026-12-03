# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 1091397 solved 1 valid 1
# i001 nodes 0 maxd 0 probes 3 pu 285956 lb 0 cb 0 oc -1
i002 23x20 units 2275249 solved 1 valid 1
# i002 nodes 0 maxd 0 probes 5 pu 787179 lb 0 cb 0 oc -1
i003 30x24 units 2216666 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 3 pu 146240 lb 0 cb 0 oc -1
i004 26x21 units 1730254 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 3 pu 219820 lb 0 cb 0 oc -1
i005 44x43 units 1063638082 solved 1 valid 1
# i005 nodes 0 maxd 0 probes 53 pu 1051222180 lb 0 cb 0 oc -1
i006 49x40 units 994481296 solved 1 valid 1
# i006 nodes 0 maxd 0 probes 12 pu 984081630 lb 0 cb 0 oc -1
i007 61x66 units 2359551525 solved 0 valid 0
# i007 nodes 713 maxd 123 probes 1189 pu 2041783177 lb 20 cb 471 oc 4024
i008 60x67 units 2356021982 solved 0 valid 0
# i008 nodes 347 maxd 60 probes 654 pu 2137937078 lb 10 cb 218 oc 3995
i009 65x69 units 2628565156 solved 0 valid 0
# i009 nodes 491 maxd 66 probes 931 pu 2417854714 lb 7 cb 334 oc 4484
i010 65x68 units 2590429083 solved 0 valid 0
# i010 nodes 611 maxd 5 probes 117 pu 2278104969 lb 42 cb 5 oc 4166
```

solver exit 0 after 21 s

## what the clues say
```
i001 22x17 PASS
i002 23x20 PASS
i003 30x24 PASS
i004 26x21 PASS
i005 44x43 PASS
i006 49x40 PASS
i007 61x66 FAIL row 0 does not match its clue
i008 60x67 FAIL row 0 does not match its clue
i009 65x69 FAIL row 0 does not match its clue
i010 65x68 FAIL row 0 does not match its clue
6 of 10 pass, 4 fail
```

## one instance at a time, each with the whole ledger
```
i001 22x17 units 1091397 solved 1 valid 1
# i001 nodes 0 maxd 0 probes 3 pu 285956 lb 0 cb 0 oc -1
i001 22 17 0s exit 0 :: i001 22x17 PASS
i002 23x20 units 2275249 solved 1 valid 1
# i002 nodes 0 maxd 0 probes 5 pu 787179 lb 0 cb 0 oc -1
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30x24 units 2216666 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 3 pu 146240 lb 0 cb 0 oc -1
i003 30 24 0s exit 0 :: i003 30x24 PASS
i004 26x21 units 1730254 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 3 pu 219820 lb 0 cb 0 oc -1
i004 26 21 0s exit 0 :: i004 26x21 PASS
i005 44x43 units 1063638082 solved 1 valid 1
# i005 nodes 0 maxd 0 probes 53 pu 1051222180 lb 0 cb 0 oc -1
i005 44 43 2s exit 0 :: i005 44x43 PASS
i006 49x40 units 994481296 solved 1 valid 1
# i006 nodes 0 maxd 0 probes 12 pu 984081630 lb 0 cb 0 oc -1
i006 49 40 2s exit 0 :: i006 49x40 PASS
i007 61x66 units 12000014820 solved 0 valid 0
# i007 nodes 3238 maxd 123 probes 5450 pu 10658960401 lb 77 cb 2108 oc 4024
i007 61 66 22s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 12000007602 solved 0 valid 0
# i008 nodes 2324 maxd 88 probes 3921 pu 11193349411 lb 80 cb 1138 oc 3995
i008 60 67 20s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 12000008718 solved 0 valid 0
# i009 nodes 3997 maxd 77 probes 4734 pu 10310337682 lb 116 cb 1829 oc 4484
i009 65 69 21s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 12000020008 solved 0 valid 0
# i010 nodes 3496 maxd 29 probes 4217 pu 10706451921 lb 104 cb 1435 oc 4136
i010 65 68 20s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
41716 main.ts
 1069 LICENSE
  674 README.md
43459 total
```
