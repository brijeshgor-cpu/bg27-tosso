# BG27 Tosso

A four-player shedding card game: you against three computer opponents (Mira, Otto and Juno).
Everything is in one page, `index.html`, with no build step. Open it in a browser to play.

## Rules
- Standard 52-card deck, 13 cards each, aces high. Whoever holds the A♠ leads it to start each hand.
- Follow the led suit with any card of that suit. If you can't, play any card: that **breaks** the trick, and it stops
  at once (later players don't play).
- **Clean trick** (all four followed): the cards are discarded. **Broken trick**: the highest card of the led suit so far
  picks up every card on the table, and the player who broke it leads next. After a clean trick the highest card leads.
- After each trick, the first player in that trick's play order with an empty hand wins the hand (no ties): +10.
- First to 30 points wins the match.

## Features
- Main menu with Continue (the game is saved after every move) and New game; a pause button stops the game at any point.
- One-screen layout: cards are sized to the screen, so nothing needs scrolling. Wide screens show recent tricks and the card tracker beside the table; on phones they open from the list icon.
- Phone and iPad layouts: on phones the played cards sit in one row in play order (led card first) and a full hand
  splits into two rows so every rank and suit shows; a phone held sideways gets a single-row header and a low table;
  an iPad held upright puts the opponents across the top and gives the trick bigger cards.
- Clear turn indicator, coloured player tags on every card played, and the suits each opponent is known to be out of.
- Smooth card animations: dealing, playing, sweeping a trick to the discard pile or to the player who picks up.
- Settings (gear icon): light, dark or auto theme; opponent speed (slow, normal, fast); sharp or casual opponents;
  card tracker; new match. Settings are remembered in the browser.
- Rules guide (book icon) with screenshots in `help/`.

## Offline
`sw.js` (a service worker) caches the game, icons, guide images and fonts on the first visit to the hosted site, so
it then plays with no connection, including from the Home Screen. When online, the page is always fetched fresh, so
updates arrive on the next open. To change what's cached, edit `CORE` and bump `CACHE` in `sw.js`.

## Fair play
- Every hand is a fresh Fisher-Yates shuffle of all 52 cards, using the browser's cryptographic random generator
  (`crypto.getRandomValues`, no modulo bias). Nothing is scripted: in a 40,000-deal check each player held the A♠
  about 25% of the time, every card landed evenly across the four seats (chi-square 157 on 153 degrees of freedom),
  and no deal repeated.
- Opponents never see hidden cards. Each one decides from `viewFor(p)`: its own hand, the cards played, cards it saw
  someone pick up, and who has shown they're out of a suit. Every other card is blanked out before the opponent's code runs.

## Opponents
Three levels (Settings → Opponents):
- **Sharp** (default) plans ahead. Before each move it deals the cards it can't see many times, using only what it
  could know (its own hand, cards played, cards picked up in view, who is out of which suit), plays each option to the
  end of the hand, and picks the one that wins most often. That values every effect of a move, including taking the
  lead by breaking a trick. In a 400-hand test, one Sharp player won 45% of hands against three Clever players
  (an even share is 25%), deciding in about 20 ms a move.
- **Clever** uses rules of thumb: it remembers who is out of which suit, leads suits that will break on someone else,
  plays under the top card when a trick might break, and dumps high cards when it can't follow while keeping a low
  card to lead with.
- **Casual** plays a random legal card.

## Tools (need Node and Playwright)
- `node tools/screens.cjs` rebuilds the guide screenshots from staged game states (`index.html?test`).
- `node tools/playtest.cjs [phone] [seconds]` plays a full match by clicking and reports script errors and sideways overflow.
