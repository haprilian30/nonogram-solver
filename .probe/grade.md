# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 608454 solved 1 valid 1
# i001 nodes 2 maxd 2 probes 5 pu 408796 lb 2 cb 0
i002 23x20 units 1397875 solved 1 valid 1
# i002 nodes 3 maxd 3 probes 9 pu 1147094 lb 3 cb 0
i003 30x24 units 850082 solved 1 valid 1
# i003 nodes 1 maxd 1 probes 3 pu 192080 lb 1 cb 0
i004 26x21 units 795529 solved 1 valid 1
# i004 nodes 2 maxd 2 probes 5 pu 412860 lb 2 cb 0
i005 44x43 units 2500001524 solved 0 valid 0
# i005 nodes 3863 maxd 5 probes 267 pu 1392614092 lb 2 cb 5
i006 49x40 units 528901232 solved 1 valid 1
# i006 nodes 6 maxd 6 probes 25 pu 523260438 lb 6 cb 0
i007 61x66 units 3554891243 solved 0 valid 0
# i007 nodes 224 maxd 69 probes 648 pu 3464799135 lb 4 cb 180
i008 60x67 units 3549594426 solved 0 valid 0
# i008 nodes 231 maxd 50 probes 630 pu 3497832392 lb 5 cb 176
i009 65x69 units 3960183823 solved 0 valid 0
# i009 nodes 206 maxd 25 probes 446 pu 3772989796 lb 2 cb 65
i010 65x68 units 3902776271 solved 0 valid 0
# i010 nodes 483 maxd 6 probes 204 pu 3646256914 lb 8 cb 3
```

solver exit 0 after 43 s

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
i001 22x17 units 608454 solved 1 valid 1
# i001 nodes 2 maxd 2 probes 5 pu 408796 lb 2 cb 0
i001 22 17 0s exit 0 :: i001 22x17 PASS
i002 23x20 units 1397875 solved 1 valid 1
# i002 nodes 3 maxd 3 probes 9 pu 1147094 lb 3 cb 0
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30x24 units 850082 solved 1 valid 1
# i003 nodes 1 maxd 1 probes 3 pu 192080 lb 1 cb 0
i003 30 24 0s exit 0 :: i003 30x24 PASS
i004 26x21 units 795529 solved 1 valid 1
# i004 nodes 2 maxd 2 probes 5 pu 412860 lb 2 cb 0
i004 26 21 1s exit 0 :: i004 26x21 PASS
i005 44x43 units 18000001695 solved 0 valid 0
# i005 nodes 54044 maxd 5 probes 267 pu 1392614092 lb 2 cb 5
i005 44 43 43s exit 0 :: i005 44x43 FAIL row 0 does not match its clue
i006 49x40 units 528901232 solved 1 valid 1
# i006 nodes 6 maxd 6 probes 25 pu 523260438 lb 6 cb 0
i006 49 40 1s exit 0 :: i006 49x40 PASS
i007 61x66 units 18000018947 solved 0 valid 0
# i007 nodes 801 maxd 69 probes 2551 pu 17560271896 lb 16 cb 504
i007 61 66 42s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 18000001275 solved 0 valid 0
# i008 nodes 792 maxd 52 probes 1974 pu 17422370841 lb 7 cb 345
i008 60 67 42s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 18000006404 solved 0 valid 0
# i009 nodes 795 maxd 25 probes 1625 pu 16866380215 lb 2 cb 65
i009 65 69 42s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 18000004448 solved 0 valid 0
# i010 nodes 15966 maxd 22 probes 946 pu 8749617331 lb 24 cb 95
i010 65 68 42s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
31451 main.ts
 1069 LICENSE
  674 README.md
33194 total
```
