# Navigation: what is on screen, and why (30 Dec 2026)

The opening screen on a phone had about 20 controls and several lines of text. Rule now: a screen shows only what is needed
there; everything else is in the ⋯ menu.

| Screen (phone) | What it shows |
| --- | --- |
| Opening | the year, Explore, Take the tour, Walk into <year> |
| Walking in | the year, sound, Explore, position, Pause, Skip to seat |
| Exploring | the year with its arrows, History, ⋯, the row of views at the foot |
| Cubs win | the year with its arrows, Sit with the fans, Crowd, Stop |
| Tour | Sound, Stops, Exit, Pause, Next; "Stay here" only when paused or at the last stop |

- In the ⋯ menu on a phone: the tour, the walk in, Compare, Cubs win, What changed here, Sound, Light & sky, Controls.
  "More settings" folds away the rest, on every screen size.
- The six year buttons of the walk and of the desktop dock are gone: the year picker has the same six.
- The park's name shows on a phone only when it was not Wrigley Field.
- "A phone" is width <= 820 or height <= 480, so a phone on its side counts.

## Compare: whose seat the camera takes

Both halves share one camera (`standYear` in `src/main.ts`). Seen in renders of 1914, 1925 and 1937 against 2025, and 1937|1988:

- the earlier year's seat is inside today's concrete, and its bleachers seat is black in 2025;
- the later year's is clear in both, for the seat from 1923 on and for the bleachers in every pair tried;
- before 1923 today's seat is underneath the old stand, so "My seat" keeps the earlier station there;
- left over: 1914 bleachers from today's station have a fence post and a sign's back in the picture.

Not tested: real phones, Safari, Firefox.

## After a win (1 January 2027)

- **The song starts with the press.** Spotify's player used to be fetched on the press and took 5 to 6 seconds, by when a browser may no longer count the press as leave to play. It is now got ready while the visitor explores 2007 or later (`prepare` in `src/ui/win.ts`): measured 1.3 s from press to sound in desktop Chrome on a busy computer. It must be laid out to load (`#win.wait`); in a hidden box it does not. Signed out of Spotify it is a 30-second preview. Not tested on an iPhone, which may still want a tap on the player.
- **"Sit with the fans" is over their heads**, up and back from the seat (`overCrowd` in `src/scene/engine.ts`), as far as nothing solid is in the way. The bleachers' seat is the back row, so there the camera goes up and hardly back: farther back it was over the street and the wall filled the picture.
