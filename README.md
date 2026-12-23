# weight-lab

**What can you do with the numbers inside a language model, without a data center?** Tools, small theorems and honest exams about storing, merging, shrinking, repairing and testing language models. Everything here ran on one laptop, but nothing depends on it.

**Nicer to read as a website: [edgaruribe369.github.io/weight-lab](https://edgaruribe369.github.io/weight-lab/)**

**Try it in your browser: [Will your training survive the merge?](https://edgaruribe369.github.io/weight-lab/check/)** Type in a LoRA from Hugging Face and see how much of it an ordinary 16-bit merge would round away.

## Merging, shrinking and repairing weights

| | in one breath | state |
|---|---|---|
| [**fair-merge**](https://github.com/edgaruribe369/fair-merge) | **Merge a LoRA into a 16-bit model without losing the training.** An ordinary merge rounds gentle training away. Turning the change up with one factor per input column, just before rounding, brings all of it across with little noise. For models that have to stay in bf16: if fp16 is possible, an ordinary fp16 merge is closer still. | tool, proof, paper, two exams. With 18 models the main mark was reached and two of four others were missed. On Qwen4 the main mark was missed |
| [**rounded-away**](https://github.com/edgaruribe369/rounded-away) | **Compute a lost fine-tune back** from the badly merged file and the public original alone. With a law that says beforehand how much can come back. | tool, paper, two exams (all marks reached, the second one on Qwen4) |
| [**birthday-test**](https://github.com/edgaruribe369/birthday-test) | **Was this 8- or 16-bit file once squeezed into 4 bits?** Rounding leaves marks in the numbers, and this reads them from the file alone. | tool, proofs, tests, draft of the paper. An exam on new public files is still missing |
| **starting-drill** | **Why 4-bit language models stumble over the very first word**, and a cheap training drill that repairs it. | draft of the paper below, programs being prepared |

## Testing models and agents

| | in one breath | state |
|---|---|---|
| [**points-that-travel**](https://github.com/edgaruribe369/points-that-travel) | **A new harness brings an agent five points more with one model. How many arrive with yours?** Reads that share from a leaderboard, even if every task was run only once, and says which reruns may count. | tool, tests, data of 14 public boards, paper, two exams (5 of 22 marks missed) |

## Drafts of smaller papers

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
