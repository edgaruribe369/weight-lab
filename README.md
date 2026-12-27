# weight-lab

**What can you do with the numbers inside a language model, without a data center?** Tools, small theorems and honest exams about language models and the agents built on them: merging, shrinking, repairing, remembering, testing. Everything here ran on one laptop, but nothing depends on it.

**Nicer to read as a website: [edgaruribe369.github.io/weight-lab](https://edgaruribe369.github.io/weight-lab/)**

**Try it in your browser: [Will your training survive the merge?](https://edgaruribe369.github.io/weight-lab/check/)** Type in a LoRA from Hugging Face and see how much of it an ordinary 16-bit merge would round away.

**For teachers and exam makers: [Does your quiz give itself away?](https://edgaruribe369.github.io/weight-lab/quiz/)** Paste a multiple-choice quiz and see how often the longest answer is the right one. Your questions stay in your browser.

## Start here

New here? Begin with these three. They are drafts, too, and not peer reviewed, but they show best what this lab does.

| paper | in one breath | program |
|---|---|---|
| [**Same Answers, Silent Alarm**](papers/same-answers-silent-alarm.pdf) | Some tools that shrink a language model turn everything inside it. The answers stay the same, so nobody notices, but a safety alarm that was plugged into the model goes blind. The program compares the two files and repairs what is plugged in. | [plugcheck](https://github.com/edgaruribe369/plugcheck) |
| [**Turn It Up, Then Round**](papers/turn-it-up.pdf) | Merge a gentle training into a 16-bit model, and most of it can vanish in the rounding. One factor per input column, worked out beforehand, brings all of it across. | [fair-merge](https://github.com/edgaruribe369/fair-merge) |
| [**Rounded Away, Not Gone**](papers/rounded-away.pdf) | And if a merge has already swallowed the training? Then much of it can be computed back, from the damaged file and the public original alone. A law says beforehand how much. | [rounded-away](https://github.com/edgaruribe369/rounded-away) |

## Lab notes

Everything below is a lab note: a working draft with its program, its data and its misses, put online early so that anybody can check it. Nobody outside has reviewed these yet.

**How to read the last column:** a *mark* is a result that we wrote down before a test ran, so that it could be missed. We count the misses, too. *Open* means that the run hasn't happened yet.

### Fine-tunes: merge them in, keep them, take them out

| | in one breath | state |
|---|---|---|
| [**fair-merge**](https://github.com/edgaruribe369/fair-merge) | **Merge a LoRA into a 16-bit model without losing the training.** An ordinary merge rounds gentle training away. Turning the change up with one factor per input column, just before rounding, brings all of it across with little noise. For models that have to stay in bf16: if fp16 is possible, an ordinary fp16 merge is closer still. | tool, proof, paper, two exams. With 18 models the main mark was reached and two of four others were missed. On Qwen4 the main mark was missed |
| [**rounded-away**](https://github.com/edgaruribe369/rounded-away) | **Compute a lost fine-tune back** from the badly merged file and the public original alone. With a law that says beforehand how much can come back. | tool, paper, two exams (all marks reached, the second one on Qwen4) |
| [**birthday-test**](https://github.com/edgaruribe369/birthday-test) | **Was this 8- or 16-bit file once squeezed into 4 bits?** Rounding leaves marks in the numbers, and this reads them from the file alone. | tool, proofs, tests, draft of the paper. An exam on new public files is still missing |
| **starting-drill** | **Why 4-bit language models stumble over the very first word**, and a cheap training drill that repairs it. | draft of the paper below, programs being prepared |

### Compressed models: what changes, and how to see it

| | in one breath | state |
|---|---|---|
| [**turn-the-card**](https://github.com/edgaruribe369/turn-the-card) | **A small model knows many facts from one side only.** Lets it turn its own flashcards over and practice them, without an answer key, and counts what that breaks. | tool, tests, all answers, paper (13 of 21 marks met, two of six main marks missed) |
| [**plugcheck**](https://github.com/edgaruribe369/plugcheck) | **Does your detector, steering vector or adapter still fit the compressed copy of its model?** Some compression tools turn everything inside a model. The answers stay the same, so nobody notices, but whatever was plugged in goes blind. Compares two files and repairs what is plugged in. | tool, tests, proofs, 27 public files, twelve adapters on two much used files, paper (15 of 26 marks met, 10 missed, one could not be judged) |
| [**rare-slips**](https://github.com/edgaruribe369/rare-slips) | **How much more often does a compressed model write words that the original almost never writes?** The usual tests look at the average. This one looks at the hundred thousand unlikely words, in both directions. | tool, tests, data of 30 copies, paper, marks (13 of 19 met, 9 more running) |
| [**before-the-first-lesson**](https://github.com/edgaruribe369/before-the-first-lesson) | **Two small models practice what both agree on, without any right answers. How good can they get?** Ask both a few dozen times and count: the end can be estimated before the first lesson. It also says who should only teach. | tool, proofs, an exam with four small models, 6,786 pairs of public models, paper (9 of 10 marks met) |
| [**damage-or-luck**](https://github.com/edgaruribe369/damage-or-luck) | **Your compressed model answers differently from the original. How much of that is damage, and how much is luck?** Models with many experts don't even agree with themselves. This tells the two apart. | tool, proofs, 42 comparisons of nine models, paper (18 of 40 marks met, 2 missed, 20 open) |

### Running models: the right weights, the same answers

| | in one breath | state |
|---|---|---|
| [**landed**](https://github.com/edgaruribe369/landed) | **Did every new weight land in its place?** When a model is trained further while it serves, its weights travel into another layout. Eight bytes per matrix show whether something went wrong, and nobody has to describe the layout. | tool, tests, an exam inside vLLM (3 of 20 marks missed), paper |
| [**same-seed**](https://github.com/edgaruribe369/same-seed) | **How often do two servers with the same language model give different answers?** An exact law, and a way to draw words at random that repeats about as well as temperature zero. | tool, proofs, three small models, whole llama.cpp servers, a patch of 18 lines, paper (4 of 15 marks missed in whole or part, 5 open) |

### Memory for agents: what to keep, for how long, and when to look again

| | in one breath | state |
|---|---|---|
| [**crowd-law**](https://github.com/edgaruribe369/crowd-law) | **How many memories, skills or tools fit under one language model before it mixes them up?** Tiny weight systems sleep under a frozen model, and a few neurons wake the one that fits. A law forecasts from 64 of them how a crowd of a thousand will do. | tool, proofs, a living bank of 128 invented places, four search engines, paper |
| [**one-look-then-doubt**](https://github.com/edgaruribe369/one-look-then-doubt) | **How much reality does an agent's memory need?** An agent that draws conclusions from its own notes can talk itself into a mistake. The cheapest cure: look once when a topic is new, then only when the notes disagree. | tool, proofs, eight language models, a closed loop with seven, paper (12 of 17 marks met) |
| [**notebook-or-search**](https://github.com/edgaruribe369/notebook-or-search) | **Should an agent's memory be a plain file that it always reads, or a database that it searches?** The file shouldn't move, it should stop growing. One line of arithmetic says at how many lines. | tool, proofs, two exams on 148 public projects, a reading test, paper (25 of 30 marks met) |
| [**even-minus-odd**](https://github.com/edgaruribe369/even-minus-odd) | **How good will your search be when the library is twice as large?** Count the right documents at odd places today, subtract those at even places. That's the answer. | tool, proofs, two exams on up to 11 million documents, paper (13 of 20 marks met) |
| [**one-memory-wakes-all**](https://github.com/edgaruribe369/one-memory-wakes-all) | **You link similar notes in an assistant's memory. At which size does one note suddenly wake half of them?** Reads today's notebook and forecasts the flood. | tool, proofs, exam on 23 collections, paper (8 of 9 marks met) |
| [**notebook-full**](https://github.com/edgaruribe369/notebook-full) | **When will an agent's notebook be full, and how much is still missing?** Counting what was needed only once tells it, if one does it in the right order. | tool, proof, 118 public projects, paper (10 of 12 marks met, one main mark missed) |
| [**need-again**](https://github.com/edgaruribe369/need-again) | **What should stay in a small memory?** A formula from 1991 about human memory, tested on 7,234 sessions of coding agents. | tool, proof, exam on 118 projects, paper (8 of 13 marks met, two of three main marks missed) |

### Coding agents: their window and their teamwork

| | in one breath | state |
|---|---|---|
| [**context-fuse**](https://github.com/edgaruribe369/context-fuse) | **When does it pay to clear old tool results out of an agent's context?** Clean up as soon as the junk is as long as the useful text that would be billed again. No prices and no forecast needed. | tool, proofs, a replay of 2,693 sessions with six price lists, paper |
| [**codebase-width**](https://github.com/edgaruribe369/codebase-width) | **How many coding agents can work on one project before they only step on each other's toes?** One command reads the git history and finds the file that sets the limit. | tool, proofs, replay of merged pull requests of 56 public projects, paper (17 of 20 marks met) |

### Safer software: fixes that arrive, permissions that hold

| | in one breath | state |
|---|---|---|
| [**nothing-but-rounding**](https://github.com/edgaruribe369/nothing-but-rounding) | **Does a compressed model file hold the official model, and nothing else?** Compares the stored whole numbers with the official weights, on your disk or with random pieces over the internet. | tool, tests, proofs, 4.2 billion stored numbers in 12 formats, files from the makers of nine models, paper (6 of 9 marks met) |
| [**fix-wait**](https://github.com/edgaruribe369/fix-wait) | **How long does a finished security fix wait for the next release, and what would an even rhythm save?** Reads any git repository. | tool, proofs, 60 public projects, paper (6 of 10 marks met, corrected once) |
| [**two-yeses**](https://github.com/edgaruribe369/two-yeses) | **Which commands may a coding agent run without asking?** A shared list of yeses that bad projects can't stretch, and an honest forecast of how often a new project will still be asked. | tool, proofs, 27,340 sessions from 2,844 projects, paper |

### Testing models and agents

| | in one breath | state |
|---|---|---|
| [**parrot-wage**](https://github.com/edgaruribe369/parrot-wage) | **How much does a reward pay somebody who never reads the question?** Counts it for a file of practice tasks, and tests any reward function without knowing the trick. | tool, tests, proofs, seven published training mixes of three makers, paper (20 of 24 marks met, one of eight main marks missed) |
| [**read-dont-rerun**](https://github.com/edgaruribe369/read-dont-rerun) | **Did a model get worse after compression, a training or a move to another server?** Let it read the graded answers that you already have. Two numbers come out, and the truth lies between them, before the new version has written a word. | tool, tests, data, paper, proofs, exams (three more are sealed and not run yet) |
| [**points-that-travel**](https://github.com/edgaruribe369/points-that-travel) | **A new harness brings an agent five points more with one model. How many arrive with yours?** Reads that share from a leaderboard, even if every task was run only once, and says which reruns may count. | tool, tests, data of 14 public boards, paper, two exams (5 of 22 marks missed) |

### Smaller drafts

Every draft says what failed, and so does this list.

| draft | what we found | what went wrong or is missing |
|---|---|---|
| [The Starting Drill](papers/starting-drill.pdf) | The damage of a 4-bit file sits mostly on one single prediction, the first one. Training the scales and offsets on short snippets that begin anywhere lowers the damage of the first 8 positions by 88%, at the same file size. | Our explanation missed its mark. The cause that we found later is shown on one model only, and chats don't get better. |
| [Close Calls](papers/close-calls.pdf) | Why do mixture-of-experts models overreact to tiny rounding errors? Because the router's picks flip at close calls. We prove that such flips add damage that grows in a straight line instead of a square, and predict how many passages they touch without a fitted number. | Two of three added models missed a part of our mark, so we don't call it general. |
| [Three Clocks, No True Time](papers/three-clocks.pdf) | How damaged is a shrunken model if the original doesn't fit into your computer? Three shrunken files can judge each other, like three clocks without a reference. | In the blind test on a 114 GB model it missed its mark (7 of 10 within 15%, 8 needed). The simplest rival won: take an 8-bit file as if it were the original (2.0% average miss). |
| [One Test, Every Setting?](papers/forecast.pdf) | One test at 4 bits forecasts how many answers stay word for word identical at 5, 6 and 8 bits, with a formula that ecologists have used since 1981. | Tested on one chat model only, and too hopeful at 8 bits. |
| [The Recipe Inside the Cake](papers/unbake.pdf) | Some models are only published in 4 bits. Can their exact weights be read back from somebody's merged 16-bit fine-tune? In our third exam 12 of 14 files opened, 10 of them without a single wrong weight. | The first two exams failed their main marks. Fine-tunes without a low rank stay closed. |
| [Where the Next Bit Should Go](papers/next-bit.pdf) | A file has a fixed size. Which weights deserve the next bit? On one mixture-of-experts model, two known ideas together cut the damage inside the experts by 36% at equal size. | Our main mark failed (32% of the changed tokens avoided, 40% needed), and it's one model. |
| [The Price of Sharing Weights](papers/sharing.pdf) | What does it cost when several models share one weight matrix and keep only small private parts? Bounds that need nothing but eigenvalues, and a theorem that says when the simplest one is exact. | Small tests. In a large mixture-of-experts model no experts were alike enough to share. |
| [The Secret Pocket](papers/pocket.pdf) | A weight halfway between two grid points can be rounded either way for free. That's room for data in a 4-bit file, without a single extra byte. We used it to let a model carry its own repair kit. | Almost all of the gain sits on the first word, where a simpler cure is known. |

## How we work

1. Search for earlier work first, and name it.
2. Write down what counts as a success **before** the test runs. Misses stay in.
3. Compare with the strongest simple rival, not with the weakest one.
4. Keep "known before" and "possibly new" apart. "We found nobody who did this" isn't "nobody did this". If you know an earlier source, please open an issue.

## Who made this

Edgar Uribe, independent researcher. **Nothing here has been peer reviewed yet.** Corrections are welcome, and they'll be credited.

## License

Programs: [Apache License 2.0](LICENSE). Texts, figures, papers and result files: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

In short: use it, change it and build on it, also commercially. Just keep the name and a link to this page.
