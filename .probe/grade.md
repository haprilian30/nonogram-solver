# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 608080 solved 1 valid 1
# i001 nodes 2 maxd 2 probes 5
i002 23x20 units 1397415 solved 1 valid 1
# i002 nodes 3 maxd 3 probes 9
i003 30x24 units 849362 solved 1 valid 1
# i003 nodes 1 maxd 1 probes 3
i004 26x21 units 794983 solved 1 valid 1
# i004 nodes 2 maxd 2 probes 5
i005 44x43 units 1091050223 solved 0 valid 0
# i005 nodes 0 maxd 0 probes 49
i006 49x40 units 972967431 solved 1 valid 1
# i006 nodes 6 maxd 6 probes 22
i007 61x66 units 2359012941 solved 0 valid 0
# i007 nodes 942 maxd 6 probes 90
i008 60x67 units 2355496748 solved 0 valid 0
# i008 nodes 500 maxd 1 probes 19
i009 65x69 units 2627959384 solved 0 valid 0
# i009 nodes 1106 maxd 2 probes 141
i010 65x68 units 2589865165 solved 0 valid 0
# i010 nodes 7 maxd 3 probes 36
```

solver exit 0 after 19 s

## what the clues say
```
i001 22x17 PASS
i002 23x20 PASS
i003 30x24 PASS
i004 26x21 PASS
i005 44x43 FAIL row 1 does not match its clue
i006 49x40 PASS
i007 61x66 FAIL row 0 does not match its clue
i008 60x67 FAIL row 0 does not match its clue
i009 65x69 FAIL row 0 does not match its clue
i010 65x68 FAIL row 0 does not match its clue
5 of 10 pass, 5 fail
```

## one instance at a time, each with the whole ledger
```
i001 22x17 units 608080 solved 1 valid 1
# i001 nodes 2 maxd 2 probes 5
i001 22 17 0s exit 0 :: i001 22x17 PASS
i002 23x20 units 1397415 solved 1 valid 1
# i002 nodes 3 maxd 3 probes 9
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30x24 units 849362 solved 1 valid 1
# i003 nodes 1 maxd 1 probes 3
i003 30 24 1s exit 0 :: i003 30x24 PASS
i004 26x21 units 794983 solved 1 valid 1
# i004 nodes 2 maxd 2 probes 5
i004 26 21 0s exit 0 :: i004 26x21 PASS
i005 44x43 units 1129338709 solved 1 valid 1
# i005 nodes 5 maxd 5 probes 65
i005 44 43 1s exit 0 :: i005 44x43 PASS
i006 49x40 units 972967431 solved 1 valid 1
# i006 nodes 6 maxd 6 probes 22
i006 49 40 1s exit 0 :: i006 49x40 PASS
i007 61x66 units 12000008790 solved 0 valid 0
# i007 nodes 3930 maxd 7 probes 742
i007 61 66 19s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 12000006726 solved 0 valid 0
# i008 nodes 11933 maxd 1 probes 19
i008 60 67 20s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 12000004123 solved 0 valid 0
# i009 nodes 7209 maxd 2 probes 597
i009 65 69 19s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 12000001147 solved 0 valid 0
# i010 nodes 12649 maxd 12 probes 152
i010 65 68 19s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
25843 main.ts
 1069 LICENSE
  674 README.md
27586 total
```
