# How it was made

## The way here

Many ideas came first: a paper world, a marble machine, a page you could break, a frozen street, a rooftop, a stadium. Four pieces were worth keeping: **the ride, the freeze, the machine and the wall that breaks.** The film joins them in one day with one cause: every song comes out as EDM, and it has to be right by midnight.

What the rejected ones taught:

- A clever picture of projects means nothing if a visitor does not know what they are looking at.
- Freezing the world only works if it was alive before.
- Every cut needs a reason. One scene hands over to the next through something visible: a puddle, a ball, a visor, a light.
- Projects must appear early, and show how something works, not only that it exists.
- One thing to read at a time.

## Pictures

Painted with an image model, one short chat per job, then judged, repaired and cut by hand.

- **Look:** realism at its heaviest and still clearly animated. Neither a photo nor a flat cartoon.
- **Face:** always attach the approved face sheet and name the head angle to copy. Head up, eyes open. Calm. The joke is in the situation, never on the face.
- **Clothes:** black tee, blue baggy jeans. Black shorts and white shoes on the run, until breakfast.
- **Legs and hands:** attach a reference. After two bad tries, start a fresh chat.
- **Places:** check them on a map first. Traffic keeps left, so the other side comes towards us.
- **Phones:** ask for their own painting. A crop loses the subject.
- **Sizes:** take the picture itself, not the "final" file. Resized files came out squeezed and people looked thinner.
- Wide paintings are 1672 by 941, tall ones 941 by 1672. The files in `src/assets/paintings` have the full size.

## Movement

Every scene is a pure function of its seconds, so it runs forwards, backwards and stops anywhere. People and animals are a few painted poses, moved by code. Rain, wet road, glass, lights and handovers are drawn by the graphics card. Generated video was tried and dropped: it looked worse than paintings that move.

## Sound

- The city, the bike and the calm music are made by code. No voices.
- The one song was made and split into four parts by BeatMind. The film plays a loop of 16 bars at 104 beats per minute, and the picture follows the real loudness of each part.
- The midnight lullaby is code, not a BeatMind song. Never call it one.

## What is true and what is story

True: the wrong line in the prompt helper, the slow step the log hid, the 24 days, the test results, the screenshots. Story: the clock, the messages, the first fix that fails, the launch at midnight. The page says so at the bottom.

The slow step in BeatMind was one part of the split, not the whole song. Say it that way.
