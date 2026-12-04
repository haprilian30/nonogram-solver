# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 119980 solved 1 valid 1
# i001 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i002 23x20 units 10422244 solved 1 valid 1
# i002 nodes 0 maxd 0 probes 5 pu 787179 lb 0 cb 0 oc -1
i003 30x24 units 17173612 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 3 pu 146240 lb 0 cb 0 oc -1
i004 26x21 units 155248 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i005 44x43 units 1122562834 solved 1 valid 1
# i005 nodes 0 maxd 0 probes 53 pu 1051222180 lb 0 cb 0 oc -1
i006 49x40 units 1054950284 solved 1 valid 1
# i006 nodes 0 maxd 0 probes 12 pu 984081630 lb 0 cb 0 oc -1
i007 61x66 units 664110414 solved 0 valid 0
# i007 nodes 0 maxd 0 probes 3 pu 148678839 lb 0 cb 0 oc 4024
i008 60x67 units 662908330 solved 0 valid 0
# i008 nodes 0 maxd 0 probes 5 pu 311797080 lb 0 cb 0 oc 3995
i009 65x69 units 739575274 solved 0 valid 0
# i009 nodes 0 maxd 0 probes 3 pu 185020006 lb 0 cb 0 oc 4484
i010 65x68 units 728037390 solved 0 valid 0
# i010 nodes 0 maxd 0 probes 4 pu 368090323 lb 0 cb 0 oc 4386
```

solver exit 0 after 28 s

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
i001 22x17 units 119980 solved 1 valid 1
# i001 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i001 22 17 0s exit 0 :: i001 22x17 PASS
i002 23x20 units 10422244 solved 1 valid 1
# i002 nodes 0 maxd 0 probes 5 pu 787179 lb 0 cb 0 oc -1
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30x24 units 17173612 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 3 pu 146240 lb 0 cb 0 oc -1
i003 30 24 0s exit 0 :: i003 30x24 PASS
i004 26x21 units 155248 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i004 26 21 0s exit 0 :: i004 26x21 PASS
i005 44x43 units 1122562834 solved 1 valid 1
# i005 nodes 0 maxd 0 probes 53 pu 1051222180 lb 0 cb 0 oc -1
i005 44 43 4s exit 0 :: i005 44x43 PASS
i006 49x40 units 1054950284 solved 1 valid 1
# i006 nodes 0 maxd 0 probes 12 pu 984081630 lb 0 cb 0 oc -1
i006 49 40 3s exit 0 :: i006 49x40 PASS
i007 61x66 units 5000004908 solved 0 valid 0
# i007 nodes 1542 maxd 123 probes 1959 pu 3405664030 lb 45 cb 791 oc 4024
i007 61 66 20s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 5000015384 solved 0 valid 0
# i008 nodes 596 maxd 56 probes 1196 pu 3753209609 lb 15 cb 399 oc 3995
i008 60 67 19s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 5000011639 solved 0 valid 0
# i009 nodes 704 maxd 64 probes 1820 pu 3526145036 lb 16 cb 528 oc 4484
i009 65 69 21s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 5000003889 solved 0 valid 0
# i010 nodes 350 maxd 15 probes 583 pu 3599513549 lb 23 cb 131 oc 4136
i010 65 68 22s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
41720 main.ts
 1069 LICENSE
 1432 README.md
44221 total
```
