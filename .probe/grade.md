# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 58321292 solved 1 valid 1
# i001 nodes 1 maxd 1 probes 3 pu 285956 lb 1 cb 0 oc 8
i002 23x20 units 74187743 solved 1 valid 1
# i002 nodes 2 maxd 2 probes 7 pu 870781 lb 2 cb 0 oc 16
i003 30x24 units 73750262 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 3 pu 146240 lb 0 cb 0 oc -1
i004 26x21 units 59055743 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 3 pu 219820 lb 0 cb 0 oc -1
i005 44x43 units 1572824638 solved 1 valid 1
# i005 nodes 6 maxd 6 probes 63 pu 1053765092 lb 6 cb 0 oc 26
i006 49x40 units 1506549302 solved 1 valid 1
# i006 nodes 5 maxd 5 probes 20 pu 986085366 lb 5 cb 0 oc 25
i007 61x66 units 2055722922 solved 0 valid 0
# i007 nodes 126 maxd 116 probes 269 pu 576884257 lb 7 cb 117 oc 4024
i008 60x67 units 2052654976 solved 0 valid 0
# i008 nodes 40 maxd 40 probes 89 pu 597816194 lb 1 cb 39 oc 3995
i009 65x69 units 2290069510 solved 0 valid 0
# i009 nodes 100 maxd 65 probes 246 pu 572096566 lb 2 cb 97 oc 4484
i010 65x68 units 2256956411 solved 0 valid 0
# i010 nodes 0 maxd 0 probes 10 pu 916259082 lb 0 cb 0 oc 4338
```

solver exit 0 after 22 s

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
i001 22x17 units 58321292 solved 1 valid 1
# i001 nodes 1 maxd 1 probes 3 pu 285956 lb 1 cb 0 oc 8
i001 22 17 0s exit 0 :: i001 22x17 PASS
i002 23x20 units 74187743 solved 1 valid 1
# i002 nodes 2 maxd 2 probes 7 pu 870781 lb 2 cb 0 oc 16
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30x24 units 73750262 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 3 pu 146240 lb 0 cb 0 oc -1
i003 30 24 1s exit 0 :: i003 30x24 PASS
i004 26x21 units 59055743 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 3 pu 219820 lb 0 cb 0 oc -1
i004 26 21 0s exit 0 :: i004 26x21 PASS
i005 44x43 units 1572824638 solved 1 valid 1
# i005 nodes 6 maxd 6 probes 63 pu 1053765092 lb 6 cb 0 oc 26
i005 44 43 3s exit 0 :: i005 44x43 PASS
i006 49x40 units 1506549302 solved 1 valid 1
# i006 nodes 5 maxd 5 probes 20 pu 986085366 lb 5 cb 0 oc 25
i006 49 40 3s exit 0 :: i006 49x40 PASS
i007 61x66 units 12000013445 solved 0 valid 0
# i007 nodes 1941 maxd 120 probes 4320 pu 9821107195 lb 50 cb 1055 oc 4024
i007 61 66 27s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 12000013311 solved 0 valid 0
# i008 nodes 1263 maxd 116 probes 3336 pu 9967353954 lb 23 cb 810 oc 3995
i008 60 67 27s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 12000008612 solved 0 valid 0
# i009 nodes 1052 maxd 69 probes 2720 pu 9739195041 lb 29 cb 704 oc 4484
i009 65 69 26s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 12000012498 solved 0 valid 0
# i010 nodes 1495 maxd 29 probes 2740 pu 9702785641 lb 51 cb 681 oc 4136
i010 65 68 26s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
40684 main.ts
 1069 LICENSE
  674 README.md
42427 total
```
