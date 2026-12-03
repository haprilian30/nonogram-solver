# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 29401292 solved 1 valid 1
# i001 nodes 1 maxd 1 probes 3 pu 285956 lb 1 cb 0 oc 8
i002 23x20 units 74187743 solved 1 valid 1
# i002 nodes 2 maxd 2 probes 7 pu 870781 lb 2 cb 0 oc 16
i003 30x24 units 8791350 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i004 26x21 units 12108747 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i005 44x43 units 2500002277 solved 0 valid 0
# i005 nodes 1318 maxd 21 probes 476 pu 688287362 lb 154 cb 71 oc 1651
i006 49x40 units 2022088572 solved 1 valid 1
# i006 nodes 5 maxd 5 probes 17 pu 984532440 lb 5 cb 0 oc 25
i007 61x66 units 1746504637 solved 0 valid 0
# i007 nodes 216 maxd 112 probes 432 pu 938238270 lb 11 cb 165 oc 4024
i008 60x67 units 1743907704 solved 0 valid 0
# i008 nodes 0 maxd 0 probes 4 pu 291755613 lb 0 cb 0 oc -1
i009 65x69 units 1945614797 solved 0 valid 0
# i009 nodes 134 maxd 67 probes 352 pu 1060843503 lb 3 cb 123 oc 4484
i010 65x68 units 1917401844 solved 0 valid 0
# i010 nodes 0 maxd 0 probes 3 pu 260741654 lb 0 cb 0 oc -1
```

solver exit 0 after 21 s

## what the clues say
```
i001 22x17 PASS
i002 23x20 PASS
i003 30x24 PASS
i004 26x21 PASS
i005 44x43 FAIL row 0 does not match its clue
i006 49x40 PASS
i007 61x66 FAIL row 0 does not match its clue
i008 60x67 FAIL row 0 does not match its clue
i009 65x69 FAIL row 0 does not match its clue
i010 65x68 FAIL row 0 does not match its clue
5 of 10 pass, 5 fail
```

## one instance at a time, each with the whole ledger
```
i001 22x17 units 29401292 solved 1 valid 1
# i001 nodes 1 maxd 1 probes 3 pu 285956 lb 1 cb 0 oc 8
i001 22 17 0s exit 0 :: i001 22x17 PASS
i002 23x20 units 74187743 solved 1 valid 1
# i002 nodes 2 maxd 2 probes 7 pu 870781 lb 2 cb 0 oc 16
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30x24 units 8791350 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i003 30 24 0s exit 0 :: i003 30x24 PASS
i004 26x21 units 12108747 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i004 26 21 1s exit 0 :: i004 26x21 PASS
i005 44x43 units 6969253438 solved 1 valid 1
# i005 nodes 6 maxd 6 probes 63 pu 1053765092 lb 6 cb 0 oc 26
i005 44 43 9s exit 0 :: i005 44x43 PASS
i006 49x40 units 2282195702 solved 1 valid 1
# i006 nodes 5 maxd 5 probes 20 pu 986085366 lb 5 cb 0 oc 25
i006 49 40 4s exit 0 :: i006 49x40 PASS
i007 61x66 units 12000014222 solved 0 valid 0
# i007 nodes 1999 maxd 120 probes 4590 pu 10572288657 lb 54 cb 1152 oc 4024
i007 61 66 27s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 12000007280 solved 0 valid 0
# i008 nodes 1283 maxd 118 probes 3084 pu 9298217233 lb 32 cb 871 oc 3995
i008 60 67 27s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 12000020700 solved 0 valid 0
# i009 nodes 1116 maxd 85 probes 3164 pu 10608967209 lb 29 cb 748 oc 4484
i009 65 69 27s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 12000006525 solved 0 valid 0
# i010 nodes 523 maxd 17 probes 1221 pu 4236816848 lb 29 cb 352 oc 4255
i010 65 68 21s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
40048 main.ts
 1069 LICENSE
  674 README.md
41791 total
```
