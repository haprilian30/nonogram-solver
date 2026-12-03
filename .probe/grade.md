# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 119980 solved 1 valid 1
# i001 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i002 23x20 units 15882004 solved 1 valid 1
# i002 nodes 0 maxd 0 probes 5 pu 787179 lb 0 cb 0 oc -1
i003 30x24 units 26869132 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 3 pu 146240 lb 0 cb 0 oc -1
i004 26x21 units 155248 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i005 44x43 units 1161066994 solved 1 valid 1
# i005 nodes 0 maxd 0 probes 53 pu 1051222180 lb 0 cb 0 oc -1
i006 49x40 units 1093689884 solved 1 valid 1
# i006 nodes 0 maxd 0 probes 12 pu 984081630 lb 0 cb 0 oc -1
i007 61x66 units 1116819417 solved 0 valid 0
# i007 nodes 248 maxd 120 probes 307 pu 469756242 lb 10 cb 188 oc 4024
i008 60x67 units 1115152379 solved 0 valid 0
# i008 nodes 93 maxd 59 probes 116 pu 515645596 lb 4 cb 87 oc 3995
i009 65x69 units 1244142706 solved 0 valid 0
# i009 nodes 243 maxd 66 probes 295 pu 501019910 lb 3 cb 235 oc 4484
i010 65x68 units 1226120502 solved 0 valid 0
# i010 nodes 4 maxd 4 probes 16 pu 562416733 lb 0 cb 4 oc 4375
```

solver exit 0 after 36 s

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
i002 23x20 units 15882004 solved 1 valid 1
# i002 nodes 0 maxd 0 probes 5 pu 787179 lb 0 cb 0 oc -1
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30x24 units 26869132 solved 1 valid 1
# i003 nodes 0 maxd 0 probes 3 pu 146240 lb 0 cb 0 oc -1
i003 30 24 1s exit 0 :: i003 30x24 PASS
i004 26x21 units 155248 solved 1 valid 1
# i004 nodes 0 maxd 0 probes 0 pu 0 lb 0 cb 0 oc -1
i004 26 21 0s exit 0 :: i004 26x21 PASS
i005 44x43 units 1161066994 solved 1 valid 1
# i005 nodes 0 maxd 0 probes 53 pu 1051222180 lb 0 cb 0 oc -1
i005 44 43 3s exit 0 :: i005 44x43 PASS
i006 49x40 units 1093689884 solved 1 valid 1
# i006 nodes 0 maxd 0 probes 12 pu 984081630 lb 0 cb 0 oc -1
i006 49 40 4s exit 0 :: i006 49x40 PASS
i007 61x66 units 7000006342 solved 0 valid 0
# i007 nodes 1914 maxd 123 probes 3253 pu 5662779659 lb 32 cb 1320 oc 4024
i007 61 66 21s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 7000009331 solved 0 valid 0
# i008 nodes 847 maxd 65 probes 1866 pu 6092978857 lb 21 cb 488 oc 3995
i008 60 67 19s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 7000000705 solved 0 valid 0
# i009 nodes 1610 maxd 77 probes 3005 pu 5725965042 lb 14 cb 1202 oc 4484
i009 65 69 21s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 7000006713 solved 0 valid 0
# i010 nodes 1559 maxd 27 probes 1583 pu 5771256166 lb 57 cb 501 oc 4136
i010 65 68 21s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
41592 main.ts
 1069 LICENSE
  674 README.md
43335 total
```
