# practice grade

Node v22.23.5

## the whole set in one run
```
```

solver exit 0 after 8 s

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
i001 22 17 0s exit 0 :: i001 22x17 PASS
i002 23 20 0s exit 0 :: i002 23x20 PASS
i003 30 24 0s exit 0 :: i003 30x24 PASS
i004 26 21 0s exit 0 :: i004 26x21 PASS
i005 44 43 8s exit 0 :: i005 44x43 FAIL row 0 does not match its clue
i006 49 40 2s exit 0 :: i006 49x40 PASS
i007 61 66 8s exit 0 :: i007 61x66 FAIL row 0 does not match its clue
i008 60 67 7s exit 0 :: i008 60x67 FAIL row 0 does not match its clue
i009 65 69 7s exit 0 :: i009 65x69 FAIL row 0 does not match its clue
i010 65 68 8s exit 0 :: i010 65x68 FAIL row 0 does not match its clue
```

## sizes
```
13627 main.ts
 1069 LICENSE
  674 README.md
15370 total
```
