# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 119980 solved 1 valid 1
# i001 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i002 23x20 units 23161684 solved 1 valid 1
# i002 nodes 0 maxd 0 probes 5 pu 787179 lb 0 cb 0 oc -1
i003 30x24 units 39796492 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 3 pu 146240 lb 0 cb 0 oc -1
i004 26x21 units 155248 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i005 44x43 units 1212405874 solved 1 valid 1
# i005 nodes 0 maxd 0 probes 53 pu 1051222180 lb 0 cb 0 oc -1
i006 49x40 units 1145342684 solved 1 valid 1
# i006 nodes 0 maxd 0 probes 12 pu 984081630 lb 0 cb 0 oc -1
i007 61x66 units 2275095693 solved 0 valid 0
# i007 nodes 606 maxd 123 probes 764 pu 1156590614 lb 22 cb 305 oc 4024
i008 60x67 units 2271715632 solved 0 valid 0
# i008 nodes 279 maxd 67 probes 444 pu 1312533563 lb 11 cb 213 oc 3995
i009 65x69 units 2534473322 solved 0 valid 0
# i009 nodes 309 maxd 68 probes 613 pu 1355909690 lb 7 cb 261 oc 4484
i010 65x68 units 2497755435 solved 0 valid 0
# i010 nodes 208 maxd 12 probes 93 pu 1429333807 lb 20 cb 25 oc 4314
```

solver exit 0 after 57 s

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
i002 23x20 units 23161684 solved 1 valid 1
# i002 nodes 0 maxd 0 probes 5 pu 787179 lb 0 cb 0 oc -1
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30x24 units 39796492 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 3 pu 146240 lb 0 cb 0 oc -1
i003 30 24 1s exit 0 :: i003 30x24 PASS
i004 26x21 units 155248 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i004 26 21 0s exit 0 :: i004 26x21 PASS
i005 44x43 units 1212405874 solved 1 valid 1
# i005 nodes 0 maxd 0 probes 53 pu 1051222180 lb 0 cb 0 oc -1
i005 44 43 4s exit 0 :: i005 44x43 PASS
i006 49x40 units 1145342684 solved 1 valid 1
# i006 nodes 0 maxd 0 probes 12 pu 984081630 lb 0 cb 0 oc -1
i006 49 40 4s exit 0 :: i006 49x40 PASS
i007 61x66 units 12000000473 solved 0 valid 0
# i007 nodes 3331 maxd 123 probes 5281 pu 9792657341 lb 79 cb 1888 oc 4024
i007 61 66 35s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 12000008233 solved 0 valid 0
# i008 nodes 2265 maxd 89 probes 3717 pu 10249963583 lb 62 cb 1466 oc 3995
i008 60 67 32s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 12000011679 solved 0 valid 0
# i009 nodes 2972 maxd 77 probes 4499 pu 9890318599 lb 72 cb 2247 oc 4484
i009 65 69 36s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 12000008373 solved 0 valid 0
# i010 nodes 3272 maxd 32 probes 3810 pu 9892126087 lb 87 cb 1291 oc 4136
i010 65 68 34s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
41449 main.ts
 1069 LICENSE
  674 README.md
43192 total
```
