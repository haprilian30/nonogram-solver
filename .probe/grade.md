# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 516698 solved 1 valid 1
# i001 nodes 1 maxd 1 probes 3 pu 320192 lb 1 cb 0
i002 23x20 units 1215674 solved 1 valid 1
# i002 nodes 2 maxd 2 probes 7 pu 967732 lb 2 cb 0
i003 30x24 units 849362 solved 1 valid 1
# i003 nodes 1 maxd 1 probes 3 pu 192080 lb 1 cb 0
i004 26x21 units 794983 solved 1 valid 1
# i004 nodes 2 maxd 2 probes 5 pu 412860 lb 2 cb 0
i005 44x43 units 1037569477 solved 1 valid 1
# i005 nodes 6 maxd 6 probes 61 pu 1032492758 lb 6 cb 0
i006 49x40 units 986378120 solved 1 valid 1
# i006 nodes 5 maxd 5 probes 20 pu 982921104 lb 5 cb 0
i007 61x66 units 2368601269 solved 0 valid 0
# i007 nodes 543 maxd 123 probes 1231 pu 2199506484 lb 28 cb 440
i008 60x67 units 2365077998 solved 0 valid 0
# i008 nodes 492 maxd 93 probes 970 pu 2284402311 lb 36 cb 398
i009 65x69 units 2638638708 solved 0 valid 0
# i009 nodes 453 maxd 67 probes 1182 pu 2474334807 lb 5 cb 410
i010 65x68 units 2600377194 solved 0 valid 0
# i010 nodes 686 maxd 26 probes 912 pu 2340481274 lb 98 cb 308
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
i001 22x17 units 516698 solved 1 valid 1
# i001 nodes 1 maxd 1 probes 3 pu 320192 lb 1 cb 0
i001 22 17 0s exit 0 :: i001 22x17 PASS
i002 23x20 units 1215674 solved 1 valid 1
# i002 nodes 2 maxd 2 probes 7 pu 967732 lb 2 cb 0
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30x24 units 849362 solved 1 valid 1
# i003 nodes 1 maxd 1 probes 3 pu 192080 lb 1 cb 0
i003 30 24 0s exit 0 :: i003 30x24 PASS
i004 26x21 units 794983 solved 1 valid 1
# i004 nodes 2 maxd 2 probes 5 pu 412860 lb 2 cb 0
i004 26 21 0s exit 0 :: i004 26x21 PASS
i005 44x43 units 1037569477 solved 1 valid 1
# i005 nodes 6 maxd 6 probes 61 pu 1032492758 lb 6 cb 0
i005 44 43 3s exit 0 :: i005 44x43 PASS
i006 49x40 units 986378120 solved 1 valid 1
# i006 nodes 5 maxd 5 probes 20 pu 982921104 lb 5 cb 0
i006 49 40 2s exit 0 :: i006 49x40 PASS
i007 61x66 units 12000002126 solved 0 valid 0
# i007 nodes 2257 maxd 130 probes 5283 pu 11020167418 lb 181 cb 1808
i007 61 66 29s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 12000002686 solved 0 valid 0
# i008 nodes 2201 maxd 119 probes 4790 pu 11224602629 lb 196 cb 1764
i008 60 67 28s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 12000009988 solved 0 valid 0
# i009 nodes 2096 maxd 120 probes 5464 pu 11224550413 lb 84 cb 1760
i009 65 69 29s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 12000015701 solved 0 valid 0
# i010 nodes 3893 maxd 25 probes 5719 pu 10432214387 lb 660 cb 1441
i010 65 68 27s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
32430 main.ts
 1069 LICENSE
  674 README.md
34173 total
```
