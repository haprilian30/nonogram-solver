# practice grade

Node v22.23.5

## the whole set in one run
```
i001 22x17 units 39700 solved 1 valid 1
i002 23x20 units 110687 solved 1 valid 1
i003 30x24 units 96532 solved 1 valid 1
i004 26x21 units 63485 solved 1 valid 1
i005 44x43 units 100763504 solved 1 valid 1
i006 49x40 units 196811437 solved 0 valid 0
i007 61x66 units 404266497 solved 0 valid 0
i008 60x67 units 403663841 solved 0 valid 0
i009 65x69 units 450356157 solved 0 valid 0
i010 65x68 units 443832140 solved 0 valid 0
```

solver exit 0 after 26 s

## what the clues say
```
i001 22x17 PASS
i002 23x20 PASS
i003 30x24 PASS
i004 26x21 PASS
i005 44x43 PASS
i006 49x40 FAIL row 0 does not match its clue
i007 61x66 FAIL row 0 does not match its clue
i008 60x67 FAIL row 0 does not match its clue
i009 65x69 FAIL row 0 does not match its clue
i010 65x68 FAIL row 0 does not match its clue
5 of 10 pass, 5 fail
```

## one instance at a time, each with the whole ledger
```
i001 22x17 units 39700 solved 1 valid 1
i001 22 17 0s exit 0 :: i001 22x17 PASS
i002 23x20 units 110687 solved 1 valid 1
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30x24 units 96532 solved 1 valid 1
i003 30 24 0s exit 0 :: i003 30x24 PASS
i004 26x21 units 63485 solved 1 valid 1
i004 26 21 1s exit 0 :: i004 26x21 PASS
i005 44x43 units 100763504 solved 1 valid 1
i005 44 43 1s exit 0 :: i005 44x43 PASS
i006 49x40 units 547522575 solved 1 valid 1
i006 49 40 7s exit 0 :: i006 49x40 PASS
i007 61x66 units 2000000066 solved 0 valid 0
i007 61 66 24s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60x67 units 2000001189 solved 0 valid 0
i008 60 67 26s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65x69 units 2000000351 solved 0 valid 0
i009 65 69 28s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65x68 units 2000000052 solved 0 valid 0
i010 65 68 24s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
15074 main.ts
 1069 LICENSE
  674 README.md
16817 total
```
