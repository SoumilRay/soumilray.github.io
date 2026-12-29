---
title: A Record of When AI Makes Mistakes
date: 2026-12-28
---

While AI is an immensely powerful tool, one must be mindful of where it can go wrong.

- Adding methodologies that were never discussed (ex. modifying repetition penalty in an LLM probing project)

- Trying to distinguish between different approaches, even when they were practically the same, just for the sake of presenting multiple options

- If you're working on a complex problem and your prompts are not highly specific, the model is going to make assumptions. These assumptions, more often than not, are counterproductive.


- Doing all sorts of silly checks and smoke tests that are not really required - wastes tokens and time


- ‘ralphing’ - if it encounters errors, it keeps trying new methods that are clearly not going to be of help

- When you ask it to review a piece of work, a lot of suggested improvements are superficial. Models are likely incentivized to be verbose and sound fluffy.

- Comments in code are either too verbose or just absent. They also miss important details. Information per word is too low.

- Requesting the most powerful GPU on a compute cluster without checking if the job actually needs a GPU. 

- I wanted to train a classifier on LLM activations, but the model decided to train the classifier on additional metadata such as prompt length.

- I asked it to perform 2 different experiments, each for one of two conditions A and B. It also ran a third experiment where both A and B were used. This was wasteful given I was using a shared GPU cluster.

- When my folder on a remote cluster ran out of space, it kept trying to optimize the current run without checking if old files could be deleted.

- While making slides with AI, the text in each slide is too cryptic and is of the form ‘not x, but y’. The slides are not easy to understand.

- I tried discussing chapter 2 of The Fabric of Reality by David Deutsch with ChatGPT. Its responses were agonizingly verbose without explaining a lot. Information per word was too low and the responses seemed fluffy.