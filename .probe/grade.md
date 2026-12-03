# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 542714 solved 1 valid 1
i002 23x20 units 1168922 solved 1 valid 1
i003 30x24 units 849362 solved 1 valid 1
i004 26x21 units 708693 solved 1 valid 1
i005 44x43 units 818247692 solved 0 valid 0
i006 49x40 units 847645763 solved 0 valid 0
i007 61x66 units 1741137151 solved 0 valid 0
i008 60x67 units 1738540083 solved 0 valid 0
i009 65x69 units 1939640684 solved 0 valid 0
i010 65x68 units 1911521894 solved 0 valid 0
```

solver exit 0 after 26 s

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
i001 22x17 units 542714 solved 1 valid 1
i001 22 17 0s exit 0 :: i001 22x17 PASS
i002 23x20 units 1168922 solved 1 valid 1
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30x24 units 849362 solved 1 valid 1
i003 30 24 0s exit 0 :: i003 30x24 PASS
i004 26x21 units 708693 solved 1 valid 1
i004 26 21 1s exit 0 :: i004 26x21 PASS
i005 44x43 units 1126793593 solved 1 valid 1
i005 44 43 3s exit 0 :: i005 44x43 PASS
i006 49x40 units 970239851 solved 1 valid 1
i006 49 40 3s exit 0 :: i006 49x40 PASS
i007 61x66 units 9000000037 solved 0 valid 0
i007 61 66 27s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 9000001551 solved 0 valid 0
i008 60 67 27s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 9000006722 solved 0 valid 0
i009 65 69 26s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 9000003841 solved 0 valid 0
i010 65 68 25s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
25756 main.ts
 1069 LICENSE
  674 README.md
27499 total
```
