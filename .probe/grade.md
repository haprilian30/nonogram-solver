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
i007 61x66 units 1138983406 solved 0 valid 0
# i007 nodes 0 maxd 0 probes 3 pu 148678839 lb 0 cb 0 oc 4024
i008 60x67 units 1137251148 solved 0 valid 0
# i008 nodes 0 maxd 0 probes 8 pu 470716766 lb 0 cb 0 oc 3995
i009 65x69 units 1268887582 solved 0 valid 0
# i009 nodes 0 maxd 0 probes 3 pu 185020006 lb 0 cb 0 oc 4484
i010 65x68 units 1249678337 solved 0 valid 0
# i010 nodes 0 maxd 0 probes 8 pu 735717355 lb 0 cb 0 oc 4358
```

solver exit 0 after 40 s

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
i001 22 17 1s exit 0 :: i001 22x17 PASS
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
i005 44 43 3s exit 0 :: i005 44x43 PASS
i006 49x40 units 1054950284 solved 1 valid 1
# i006 nodes 0 maxd 0 probes 12 pu 984081630 lb 0 cb 0 oc -1
i006 49 40 3s exit 0 :: i006 49x40 PASS
i007 61x66 units 7000013462 solved 0 valid 0
# i007 nodes 1798 maxd 123 probes 3035 pu 5187405590 lb 39 cb 1286 oc 4024
i007 61 66 25s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 7000001034 solved 0 valid 0
# i008 nodes 1594 maxd 60 probes 2296 pu 5543833519 lb 56 cb 1235 oc 3995
i008 60 67 21s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 7000004345 solved 0 valid 0
# i009 nodes 1388 maxd 77 probes 2527 pu 5194436002 lb 15 cb 1001 oc 4484
i009 65 69 25s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 7000015875 solved 0 valid 0
# i010 nodes 1589 maxd 23 probes 1262 pu 5260323409 lb 64 cb 352 oc 4136
i010 65 68 25s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
41718 main.ts
 1069 LICENSE
 1432 README.md
44219 total
```
