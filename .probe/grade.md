# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 480854 solved 1 valid 1
# i001 nodes 1 maxd 1 probes 3 pu 285956 lb 1 cb 0 oc 8
i002 23x20 units 1114695 solved 1 valid 1
# i002 nodes 2 maxd 2 probes 7 pu 870781 lb 2 cb 0 oc 16
i003 30x24 units 802242 solved 1 valid 1
# i003 nodes 1 maxd 1 probes 3 pu 146240 lb 1 cb 0 oc 4
i004 26x21 units 689876 solved 1 valid 1
# i004 nodes 2 maxd 2 probes 5 pu 312124 lb 2 cb 0 oc 8
i005 44x43 units 1058834050 solved 1 valid 1
# i005 nodes 6 maxd 6 probes 63 pu 1053765092 lb 6 cb 0 oc 26
i006 49x40 units 989441582 solved 1 valid 1
# i006 nodes 5 maxd 5 probes 20 pu 986085366 lb 5 cb 0 oc 25
i007 61x66 units 2362889804 solved 0 valid 0
# i007 nodes 443 maxd 115 probes 955 pu 2205415875 lb 15 cb 269 oc 4024
i008 60x67 units 2359370132 solved 0 valid 0
# i008 nodes 286 maxd 96 probes 653 pu 2257530376 lb 12 cb 185 oc 3995
i009 65x69 units 2632277299 solved 0 valid 0
# i009 nodes 246 maxd 67 probes 775 pu 2535010784 lb 3 cb 188 oc 4484
i010 65x68 units 2594104303 solved 0 valid 0
# i010 nodes 538 maxd 8 probes 184 pu 2357340899 lb 40 cb 34 oc 4166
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
i001 22x17 units 480854 solved 1 valid 1
# i001 nodes 1 maxd 1 probes 3 pu 285956 lb 1 cb 0 oc 8
i001 22 17 0s exit 0 :: i001 22x17 PASS
i002 23x20 units 1114695 solved 1 valid 1
# i002 nodes 2 maxd 2 probes 7 pu 870781 lb 2 cb 0 oc 16
i002 23 20 1s exit 0 :: i002 23x20 PASS
i003 30x24 units 802242 solved 1 valid 1
# i003 nodes 1 maxd 1 probes 3 pu 146240 lb 1 cb 0 oc 4
i003 30 24 0s exit 0 :: i003 30x24 PASS
i004 26x21 units 689876 solved 1 valid 1
# i004 nodes 2 maxd 2 probes 5 pu 312124 lb 2 cb 0 oc 8
i004 26 21 0s exit 0 :: i004 26x21 PASS
i005 44x43 units 1058834050 solved 1 valid 1
# i005 nodes 6 maxd 6 probes 63 pu 1053765092 lb 6 cb 0 oc 26
i005 44 43 2s exit 0 :: i005 44x43 PASS
i006 49x40 units 989441582 solved 1 valid 1
# i006 nodes 5 maxd 5 probes 20 pu 986085366 lb 5 cb 0 oc 25
i006 49 40 2s exit 0 :: i006 49x40 PASS
i007 61x66 units 12000012466 solved 0 valid 0
# i007 nodes 2258 maxd 120 probes 4677 pu 11126773780 lb 62 cb 1117 oc 4024
i007 61 66 28s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 12000007790 solved 0 valid 0
# i008 nodes 1447 maxd 116 probes 3557 pu 11307224917 lb 27 cb 865 oc 3995
i008 60 67 29s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 12000001761 solved 0 valid 0
# i009 nodes 1184 maxd 66 probes 3191 pu 11377760383 lb 25 cb 767 oc 4484
i009 65 69 28s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 12000006772 solved 0 valid 0
# i010 nodes 2022 maxd 35 probes 3222 pu 11142577179 lb 79 cb 673 oc 4136
i010 65 68 28s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
33214 main.ts
 1069 LICENSE
  674 README.md
34957 total
```
