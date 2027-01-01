---
title: How to run an AI workshop for people who don’t trust AI
date: 2027-01-01
summary: Start from problems, not technology, with a 35-minute workshop and worksheet you can copy.
---

I recently ran an AI workshop for a client in Latin America, a large food manufacturer. The executive team was skeptical of the hype, but very interested in making the most of AI.

They had the usual questions. How do we use it while keeping our data safe? How can it help us make better decisions or automate manual work? And there’s the question everyone has but few ask: how do I make sure AI doesn’t make me irrelevant, and instead helps me get seen and promoted?

I’ve worked in management consulting and as a chief of staff, so I’ve spent a lot of time around executives and what drives them. That shaped four decisions:

1. **Talk about problems, not about AI.** I spent one slide on what AI is and the rest on what it can solve.
2. **Keep it dead simple.** Somebody with zero coding and AI knowledge should be able to follow it.
3. **Answer questions in the order they come up.** If someone is worried about their data, they aren’t listening to your forecasting example.
4. **Back up every claim with a comparable company.** For a food manufacturer, that means Bimbo Bakeries USA and Alpina, not Google.

So what were the questions I anticipated?

## 1. Why now?

The skeptic’s best argument is a good one: if AI is improving this fast, why not wait two years and buy the better version? Let other people make mistakes we can learn from.

My preemptive answer was that you can buy the technology later, but you can’t buy the things that make it work. A year of clean data takes a year to collect. Your teams need practice using AI in their own jobs. And no vendor will ever understand your problems better than you do. So start now, and start small.

## 2. What can it do for us?

I boiled AI down to four verbs: it predicts, optimizes, sees, and converses. Then I followed a product through the business, from the plant to the truck to the store to the office, with one example at each stop.

Some examples:

- **Predicts:** Bimbo Bakeries USA reduced its forecast errors by [up to 30%](https://www.zebra.com/us/en/about-zebra/newsroom/press-releases/2023/bimbo-bakeries-usa-minimizes-waste-by-improving-its-forecasts-by-30-with-zebra-technologies.html), according to its vendor, Zebra. Morgan Smith, a vice president at Bimbo Bakeries USA, called it “a significant step-change in both our order accuracy and organizational productivity.”
- **Sees:** At Alpina, in Colombia, a salesperson takes a photo of the store’s fridge, and the system spots what’s missing and adds it to the order. Out-of-stock products [fell from 30% to 10%](https://impactotic.co/tecnologia/innovacion-de-alpina-inteligencia-artificial-tiendas/) in the stores its sales team visits.

I included the source for each case, and especially highlighted customer testimonials over vendor case studies. This is also where Nicolás Forero, a vice president at Alpina, answered one of the implicit questions for me. Talking about an AI agent Alpina built to answer sales questions, he said: “[It’s not about replacing the analyst, but about giving value to their work](https://www.eltiempo.com/tecnosfera/novedades-tecnologia/la-ia-no-es-moda-es-productividad-para-colombia-nicolas-forero-vp-de-transformacion-de-alpina-3497501)” (my translation).

## 3. How do we protect our data?

Crawl, walk, run:

- **Crawl:** a business plan from Anthropic, OpenAI, or Google. Data is shared under contract and [isn’t used for training](https://openai.com/enterprise-privacy/) by default.
- **Walk:** models hosted in your own cloud account, such as [Amazon Bedrock](https://aws.amazon.com/bedrock/faqs/).
- **Run:** open models on your own hardware.

The biggest risk is an employee pasting a price list into a free or personal account because there’s no approved tool.

## 4. How do we make it work?

RAND interviewed 65 data scientists and engineers about [why AI projects fail](https://www.rand.org/pubs/research_reports/RRA2680-1.html). As you might expect, the main failure mode is *not understanding the problem that needs solving*. The second is not having the right data. Neither one gets fixed by buying a better tool.

My recommendation? Three rules: one clearly defined problem, one owner, and one metric.

## 5. Where do we start? The workshop

One thing I kept wondering was how to make the hour as productive as possible. These are busy executives who lead teams of hundreds or thousands of people. They want something actionable, and a clear return right away.

As a product engineer, I think about this as time to value: how quickly does someone get something useful out of what you built? A talk on its own has terrible time to value (infinite, if nobody puts it into practice). So I added a 35-minute workshop to help teams share what they know, clearly articulate a problem, and leave with a next step.

1. **Share (3 min).** Where are we already using AI?
2. **List (5 min).** Everyone writes down their division’s problems separately (so introverts don’t get crowded out).
3. **Choose (10 min).** Each division picks one or two problems.
4. **Define (10 min).** The team fills out one worksheet per problem.
5. **Present (7 min).** One minute per division.

The worksheet asks five questions. Here’s one filled in for a made-up furniture company:

| Section | What it asks | Example |
| --- | --- | --- |
| 1. Problem | What happens today, and what does it cost us? | A custom quote takes days, because a salesperson has to look up prices in three spreadsheets. It costs us customers who buy elsewhere while they wait. |
| 2. Metric | What number will tell us it improved, and where is it today? | Average days from request to quote. Today: 4. |
| 3. How AI could help | Does it need to predict, optimize, see, or converse? Or are we not sure? | Converse: read the customer’s email and draft a quote for a salesperson to review. |
| 4. Owner | Which person is responsible? Not which department. | Ana, sales manager |
| 5. Data | Do we not have it, have it but scattered, or have it in good shape? So what comes first? | Scattered. First step: put the three price lists in one place. |

Three details do most of the work:

- **The problem has two halves.** Asking what it costs turns a complaint into something worth fixing.
- **“Not sure” is a valid answer about AI.** Teams need to understand their problem, not the technology. In this example, a single price list might fix most of it without any AI.
- **The data question gives you the first step.** If you don’t have the data, start measuring. If it’s scattered, bring it together. If it’s in good shape, run a small test.

### After the workshop

I polished each division’s worksheets with Claude and sent them back individually. Then I built a live site where leadership could rank their top five ideas. That gave them time to choose the one or two problems worth solving first, instead of deciding on the spot.

### The result

I could have given a basic talk about LLMs and agents, covered what Anthropic and Google are doing, and proposed a chatbot. Instead, the company got:

- **Proof:** clear cases of comparable companies using AI and winning
- **A process:** a way for each division to define its problems and plan how to solve them
- **A next step:** something each division can do right away
- **A portfolio:** one place for the CEO to see every project they could invest in
- **Focus:** the one or two projects to double down on

## What I’d do differently

**I’d say clearly that AI is only one way to fix a manual process.** Not mentioning plain old software was a mistake. When you ask executives in non-tech businesses to start from their problems, a lot of what comes up doesn’t need AI at all. A simple, rules-based system is often cheaper, faster to build, and easier to trust.

Next time, I’d have teams ask one question before picking a tool: can you write down the rules? If you can, start with traditional software. If you can’t, choosing between machine learning, language models, and agents deserves its own essay.

## What I learned

The workshop’s title was about cutting-edge technology, but the most useful thing I brought was timeless: the engineering mindset. Define the problem, decide how to measure improvement, and pick the simplest solution.

The hardest part wasn’t finding a use for AI. It was turning a vague complaint into a clear problem, and assigning it both a number and an owner. AI can’t decide which problem matters most to your business, but the people in the room could, once they had a process for it.

As software and AI eat the world, building things keeps getting cheaper. Knowing exactly what to build, and why, becomes the valuable part. Engineers practice that every day, but you don’t need an engineering title to put it into practice. To start, all you need is one clearly defined problem, one owner, and one metric.
