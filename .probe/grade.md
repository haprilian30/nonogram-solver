# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 729897 solved 1 valid 1
# i001 nodes 0 maxd 0 probes 3 pu 285956 lb 0 cb 0 oc -1
i002 23x20 units 1686618 solved 1 valid 1
# i002 nodes 2 maxd 2 probes 7 pu 870781 lb 2 cb 0 oc 16
i003 30x24 units 1406546 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 3 pu 146240 lb 0 cb 0 oc -1
i004 26x21 units 1146194 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 3 pu 219820 lb 0 cb 0 oc -1
i005 44x43 units 1060425922 solved 1 valid 1
# i005 nodes 0 maxd 0 probes 53 pu 1051222180 lb 0 cb 0 oc -1
i006 49x40 units 991249436 solved 1 valid 1
# i006 nodes 0 maxd 0 probes 12 pu 984081630 lb 0 cb 0 oc -1
i007 61x66 units 2361635916 solved 0 valid 0
# i007 nodes 759 maxd 123 probes 1212 pu 2054580530 lb 19 cb 481 oc 4024
i008 60x67 units 2358118335 solved 0 valid 0
# i008 nodes 454 maxd 67 probes 747 pu 2163245046 lb 12 cb 220 oc 3995
i009 65x69 units 2630868000 solved 0 valid 0
# i009 nodes 656 maxd 64 probes 887 pu 2352441065 lb 11 cb 307 oc 4484
i010 65x68 units 2592742342 solved 0 valid 0
# i010 nodes 558 maxd 7 probes 140 pu 2315398579 lb 42 cb 13 oc 4166
```

solver exit 0 after 19 s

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
i001 22x17 units 729897 solved 1 valid 1
# i001 nodes 0 maxd 0 probes 3 pu 285956 lb 0 cb 0 oc -1
i001 22 17 0s exit 0 :: i001 22x17 PASS
i002 23x20 units 1686618 solved 1 valid 1
# i002 nodes 2 maxd 2 probes 7 pu 870781 lb 2 cb 0 oc 16
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30x24 units 1406546 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 3 pu 146240 lb 0 cb 0 oc -1
i003 30 24 0s exit 0 :: i003 30x24 PASS
i004 26x21 units 1146194 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 3 pu 219820 lb 0 cb 0 oc -1
i004 26 21 0s exit 0 :: i004 26x21 PASS
i005 44x43 units 1060425922 solved 1 valid 1
# i005 nodes 0 maxd 0 probes 53 pu 1051222180 lb 0 cb 0 oc -1
i005 44 43 2s exit 0 :: i005 44x43 PASS
i006 49x40 units 991249436 solved 1 valid 1
# i006 nodes 0 maxd 0 probes 12 pu 984081630 lb 0 cb 0 oc -1
i006 49 40 2s exit 0 :: i006 49x40 PASS
i007 61x66 units 12000005360 solved 0 valid 0
# i007 nodes 3024 maxd 123 probes 5448 pu 10812306168 lb 71 cb 1787 oc 4024
i007 61 66 19s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 12000002829 solved 0 valid 0
# i008 nodes 5086 maxd 76 probes 6299 pu 10672181106 lb 88 cb 4199 oc 3995
i008 60 67 19s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 12000001206 solved 0 valid 0
# i009 nodes 4015 maxd 77 probes 4744 pu 10320880007 lb 117 cb 1832 oc 4484
i009 65 69 18s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 12000003774 solved 0 valid 0
# i010 nodes 3307 maxd 31 probes 4283 pu 10812447640 lb 91 cb 1472 oc 4136
i010 65 68 18s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
41513 main.ts
 1069 LICENSE
  674 README.md
43256 total
```
