# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 197746 solved 1 valid 1
i002 23x20 units 246017 solved 1 valid 1
i003 30x24 units 655778 solved 1 valid 1
i004 26x21 units 380357 solved 1 valid 1
i005 44x43 units 181764962 solved 0 valid 0
i006 49x40 units 188296480 solved 0 valid 0
i007 61x66 units 386781650 solved 0 valid 0
i008 60x67 units 386198070 solved 0 valid 0
i009 65x69 units 430865280 solved 0 valid 0
i010 65x68 units 424616548 solved 0 valid 0
```

solver exit 0 after 5 s

## what the clues say
```
i001 22x17 PASS
i002 23x20 PASS
i003 30x24 PASS
i004 26x21 PASS
i005 44x43 FAIL row 0 does not match its clue
i006 49x40 FAIL row 0 does not match its clue
i007 61x66 FAIL row 0 does not match its clue
i008 60x67 FAIL row 0 does not match its clue
i009 65x69 FAIL row 0 does not match its clue
i010 65x68 FAIL row 0 does not match its clue
4 of 10 pass, 6 fail
```

## one instance at a time, each with the whole ledger
```
i001 22x17 units 197746 solved 1 valid 1
i001 22 17 0s exit 0 :: i001 22x17 PASS
i002 23x20 units 246017 solved 1 valid 1
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30x24 units 655778 solved 1 valid 1
i003 30 24 0s exit 0 :: i003 30x24 PASS
i004 26x21 units 380357 solved 1 valid 1
i004 26 21 0s exit 0 :: i004 26x21 PASS
i005 44x43 units 2000003113 solved 0 valid 0
i005 44 43 6s exit 0 :: i005 44x43 FAIL row 0 does not match its clue
i006 49x40 units 2000002456 solved 0 valid 0
i006 49 40 5s exit 0 :: i006 49x40 FAIL row 0 does not match its clue
i007 61x66 units 2000001193 solved 0 valid 0
i007 61 66 5s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 2000001889 solved 0 valid 0
i008 60 67 5s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 2000009443 solved 0 valid 0
i009 65 69 5s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 2000001471 solved 0 valid 0
i010 65 68 5s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
22766 main.ts
 1069 LICENSE
  674 README.md
24509 total
```
