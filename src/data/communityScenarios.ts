export interface ScenarioBlueprint {
  id: string;
  category: string;
  interests: string[];
  titles: string[];
  openers: string[];
  contexts: string[];
  closings: string[];
  solutions: string[];
  replies: string[];
  allowLocationTag?: boolean;
  poll?: {
    question: string;
    options: string[];
  };
}

export const FEED_CATEGORIES = [
  'Business',
  'Technology',
  'Lifestyle',
  'Money & Finance',
  'Career',
  'Health & Wellness',
  'Education',
  'Creativity',
  'Science',
  'Relationships',
  'Entertainment',
  'General'
] as const;

export const SCENARIO_BLUEPRINTS: ScenarioBlueprint[] = [
  // ==================== BUSINESS ====================
  {
    id: 'biz-cashflow-gap',
    category: 'Business',
    interests: ['business', 'finance', 'entrepreneurship'],
    allowLocationTag: true,
    titles: [
      'Clients take 45+ days to pay while suppliers want cash upfront',
      'How do small service shops survive the gap between delivery and invoice payment?',
      'Struggling with late B2B invoices choking our weekly inventory restock',
      'Net-30 clients are killing our cash flow — how to push back without losing them?'
    ],
    openers: [
      'We are profitable on paper this quarter, yet every Friday feels tight because two anchor clients pay weeks late.',
      'Running a {teamSize}-person supply business in {city} and the timing mismatch between supplier cash and client checks is brutal.',
      'Honestly tired of acting like a free bank for larger companies.',
      'Quick reality check from other small founders: we keep winning bigger orders, which somehow makes our cash crunch worse.'
    ],
    contexts: [
      'Right now we invoice 100% after delivery, and polite reminder emails just get forwarded to accounting.',
      'If I demand full payment upfront, I worry the corporate buyers will just pick a bigger competitor.',
      'We tried offering a 2% early-pay discount once, and they took the discount anyway and still paid on day 38.',
      'Suppliers here expect bank transfer before dispatch, so every big order drains our operating buffer for {months} weeks.'
    ],
    closings: [
      'What milestone split or deposit structure actually worked for you?',
      'How did you introduce deposits to existing clients without triggering pushback?',
      'Would love practical scripts or invoice terms people here actually enforce.',
      'Any low-friction way to bridge this without taking high-interest short loans?'
    ],
    solutions: [
      'Switch new quotes to 50% deposit to lock production, 40% on delivery note, and 10% within 7 days. Frame it as standard material allocation rather than distrust—big buyers expect that.',
      'Keep your pricing tier slightly higher and make "Net-30" a paid credit option while "50/50 on milestones" stays the default quote. Most procurement teams just pick the cheaper standard line.',
      'Stop sending reminders from your personal inbox. Set automated invoice follow-ups at day -3, +1, +7, and pause new dispatches once an account crosses +14 days overdue.',
      'Ask your top two suppliers for a 14-day rolling credit line once you show 6 months of consistent transfers—even one week of supplier terms cuts the cash gap in half.'
    ],
    replies: [
      'Moving to 50% upfront on materials saved our workshop last year. Only one client complained, and they ended up paying anyway.',
      'The "pausing next dispatch until overdue clears" rule is uncomfortable the first time, then everyone respects it.',
      'Did you put the milestone split right on the quote or in a separate contract? Putting it on the quote worked much better for us.'
    ]
  },
  {
    id: 'biz-staff-retention',
    category: 'Business',
    interests: ['business', 'leadership', 'career'],
    allowLocationTag: true,
    titles: [
      'Trained two junior hires for 5 months and both left for slightly higher pay',
      'How do small businesses keep good people when you cannot match corporate salaries?',
      'High turnover in our shop is burning out the senior staff who have to re-train everyone',
      'Trying to stop the revolving door in a {teamSize}-person retail & delivery team'
    ],
    openers: [
      'Spent months teaching two new coordinators our whole workflow, and right when they became independent they took offers 18% higher.',
      'I get why people chase better pay, I really do, especially with living costs rising in {city}.',
      'Our senior lead told me yesterday she is exhausted from training new hires every few months.',
      'Not looking for motivational quotes—just trying to figure out what keeps reliable people around in a small operation.'
    ],
    contexts: [
      'Margins are thin enough that matching big-company base pay across the board would put us in the red.',
      'Right now everyone gets a flat monthly salary with zero clear path to earning more if the shop hits targets.',
      'Schedules also get messy on busy weekends, which I suspect frustrates people more than they admit.',
      'We have a friendly team vibe, yet people still quietly interview elsewhere after {months} months.'
    ],
    closings: [
      'What non-fluff incentives or schedule changes actually reduced your turnover?',
      'Has anyone structured simple monthly profit-sharing that stayed fair and transparent?',
      'Curious what made you stay at a smaller company when you had bigger offers.',
      'How do you spot early disengagement before someone hands in notice?'
    ],
    solutions: [
      'Tie a transparent monthly bonus pool to metrics they can directly control—like order accuracy, repeat customers, or zero-waste targets—paid out every 30 days, not once a year.',
      'Fix the predictable schedule first. Knowing your exact off-days a month in advance is often worth more to staff than a small raise, especially when paired with paid transit or lunch.',
      'Hold a 15-minute monthly 1-on-1 where you only ask two questions: "What is slowing you down?" and "What skill do you want to learn next quarter?" People leave chaos faster than they leave modest pay.'
    ],
    replies: [
      'Monthly payout instead of annual bonus made a huge difference for us. People could actually see the link between a good week and their wallet.',
      'Publishing shifts 3 weeks ahead cut our weekend call-outs almost overnight.'
    ]
  },
  {
    id: 'biz-first-b2b-customers',
    category: 'Business',
    interests: ['business', 'marketing', 'sales'],
    titles: [
      'Built a solid B2B tool, zero traction from cold emails after 6 weeks',
      'How did you land customers 4 through 15 after your personal network dried up?',
      'Getting polite "looks interesting!" replies on demos, then total silence',
      'Struggling to turn free pilot users into paying monthly accounts'
    ],
    openers: [
      'Our first three customers came from friends of friends and they use the product daily, which gave me false confidence.',
      'Sent ~220 tailored cold messages over the past {months} weeks and booked maybe four calls.',
      'People nod along on the 20-minute demo, say "send over the deck," and then ghost.',
      'Need honest feedback from folks who sell to skeptical small-business owners.'
    ],
    contexts: [
      'The product replaces clunky Excel sheets for inventory and dispatch tracking, priced around $49/month.',
      'Maybe the pitch sounds too generic, or maybe I am reaching out to owners who are too busy putting out fires to switch tools.',
      'When we offered a free 30-day trial, nobody imported their data unless I sat with them and did it myself.',
      'I am a builder first, so sales feels awkward when I have to follow up three or four times.'
    ],
    closings: [
      'What changed your close rate from polite interest to paid invoices?',
      'Should I ditch cold email and go walk into local offices/warehouses directly?',
      'How do you figure out if the problem is the pitch or the urgency of the pain?',
      'What follow-up message actually gets a real yes or no?'
    ],
    solutions: [
      'Stop giving open-ended free trials. Offer a paid $99 "done-with-you setup week" where you import their messy Excel file yourself and credit it toward month one—if they will not pay $99 for clean data, they were never going to switch.',
      'In-person visits or warm WhatsApp/phone intros through an existing supplier beat cold email 10-to-1 for traditional businesses. Ask your 3 happy users for one specific introduction each.',
      'On demos, stop showing all 12 tabs. Ask what broke last week that cost them money, show the one screen that prevents that exact mistake, and ask "Should we load your last month of data on Thursday?"'
    ],
    replies: [
      'Charging for onboarding/migration sounds backwards at first, but it filtered out tire-kickers immediately for us.',
      'The "ask what broke last week" tip is gold. People buy painkillers for yesterday’s headache, not feature tours.'
    ]
  },
  {
    id: 'biz-co-founder-split',
    category: 'Business',
    interests: ['business', 'entrepreneurship', 'relationships'],
    titles: [
      'Co-founder still works full-time elsewhere while I am 60 hrs/week in the business',
      'How to renegotiate equity before resentment wrecks a young partnership?',
      'Two partners, uneven workload — should we bring in vesting now?',
      'Started with a handshake 50/50 split and now the effort is 80/20'
    ],
    openers: [
      'Eight months ago splitting 50/50 felt fair because we were just sketching ideas over coffee.',
      'I quit my day job {months} months ago to run operations and sales, while my co-founder kept his steady salary and helps on weekends.',
      'He is a smart engineer and I value his work, yet every time we talk about next quarter I feel a knot in my stomach.',
      'Posting here because I want to handle this maturely before it turns into a blow-up.'
    ],
    contexts: [
      'We have no formal vesting cliff yet—just an informal agreement and an early incorporation filing.',
      'I am burning through personal savings while he takes zero financial risk right now.',
      'Whenever I bring up a timeline for him to go full-time, the goalpost moves by another quarter.',
      'Customers see me as the sole operator, yet on paper we own the exact same stake.'
    ],
    closings: [
      'Has anyone successfully reset a 50/50 split into vesting + milestone shares without breaking the friendship?',
      'What fair structure covers both past code and future full-time risk?',
      'Should I propose a clean salary/sweat-equity adjustment first?',
      'How do you start that conversation without sounding accusatory?'
    ],
    solutions: [
      'Put 4-year reverse vesting with a 1-year cliff on all shares immediately—for both of you—and tie full-time transition to a hard date or revenue milestone. If he stays part-time beyond that date, his equity vests at a part-time rate (e.g., 20-25%).',
      'Separate "cash/sweat value" from "equity": accrue a market-rate founder deferred salary for whoever is full-time without pay, payable from future profits or funding before dividends split.',
      'Open the talk around fairness to the company, not blame: "If an investor or key hire asks why two founders hold 50/50 when only one is full-time, we need an answer that protects both of us."'
    ],
    replies: [
      'Reverse vesting saved our startup in year one. My partner ended up stepping back gracefully with 12% vested instead of holding 50% hostage.',
      'Deferred salary ledger is super clean if neither side wants to touch the cap table yet.'
    ]
  },

  // ==================== TECHNOLOGY ====================
  {
    id: 'tech-postgres-slow',
    category: 'Technology',
    interests: ['technology', 'programming', 'software-development'],
    titles: [
      'Postgres dashboard queries suddenly taking 9+ seconds after hitting 400k rows',
      'Why does our feed endpoint crawl only when filtering by user + category?',
      'N+1 queries vs composite indexes — where should I look first in a slow Node API?',
      'Database CPU hits 95% every morning at 9am when users open analytics'
    ],
    openers: [
      'Everything felt instant in staging with 2,000 test records, and now in production the main feed endpoint times out under modest traffic.',
      'Inherited a Node/Express + Postgres codebase and our p95 latency jumped from 140ms to 8.4s over the last {months} weeks.',
      'Trying not to throw bigger cloud hardware at bad SQL if a proper index fixes it.',
      'Quick backend sanity check before I rewrite half the API layer.'
    ],
    contexts: [
      'We are running a `LEFT JOIN` across posts, comments, and user reactions, then sorting by `created_at DESC` with `OFFSET` pagination.',
      'Each request also fires a separate count query for unread items on every card.',
      'Using an ORM that generates pretty verbose subqueries whenever relations are eager-loaded.',
      'Memory looks fine on the Node container; all the waiting happens inside the database connection pool.'
    ],
    closings: [
      'Would keyset (cursor) pagination + a composite index solve most of this?',
      'How do you quickly spot which ORM query is actually doing the sequential scan?',
      'Better to pre-compute vote counts on the post row or use a materialized view?',
      'What is your go-to 20-minute checklist for taming a sluggish Postgres endpoint?'
    ],
    solutions: [
      'Run `EXPLAIN (ANALYZE, BUFFERS)` on the exact slow query first. Nine times out of ten, `ORDER BY created_at DESC` with `WHERE category = $1` needs a matching composite index `(category, created_at DESC)`—single-column indexes rarely save sorted filtered feeds.',
      'Ditch `OFFSET` pagination once pages go deep; switch to cursor pagination (`WHERE (created_at, id) < ($1, $2)`) and denormalize `votes_count` / `solutions_count` onto the posts table updated inside a transaction.',
      'Turn on `pg_stat_statements` for one afternoon and sort by `total_exec_time`. You will usually find 2 ugly queries accounting for 85% of the CPU spike.'
    ],
    replies: [
      'Adding the composite index `(category, created_at DESC)` + dropping `OFFSET` took our endpoint from 6.2s down to 19ms.',
      'Also check connection pooling (PgBouncer or pool max limits)—Node exhausting DB connections often looks like slow SQL.'
    ]
  },
  {
    id: 'tech-offline-first-mobile',
    category: 'Technology',
    interests: ['technology', 'software-development', 'programming'],
    allowLocationTag: true,
    titles: [
      'Building a field-data app where users lose 3G/4G for 4+ hours a day',
      'Best practical pattern for offline sync conflicts without building a CRDT engine?',
      'Our React PWA drops unsaved forms whenever mobile signal flickers',
      'How do you keep image uploads reliable on patchy rural connections?'
    ],
    openers: [
      'Testing apps on office fiber hides everything—out in the field around {city}, connections drop mid-POST every ten minutes.',
      'Field agents record inventory and maintenance photos offline, then hit sync once they reach town.',
      'Twice this week someone lost 40 minutes of form entries because the browser refreshed on an expired auth token.',
      'Trying to keep our architecture simple enough for a {teamSize}-person engineering team to maintain.'
    ],
    contexts: [
      'Right now we use `localStorage`, which hits size limits fast when someone queues 15 compressed photos.',
      'Sometimes two supervisors edit the same inspection ticket before either phone syncs.',
      'Retries also duplicate records on the backend when a timeout happens right after the server saved the row.',
      'The app runs as a React web app on mid-range Android phones with tight RAM.'
    ],
    closings: [
      'Is IndexedDB (via Dexie or idb) + an outbox queue with idempotency keys enough here?',
      'How do you compress photos client-side without freezing low-end Android browsers?',
      'Any tips for handling JWT expiration cleanly while an offline queue drains?',
      'What conflict rule feels fairest to field staff when two edits collide?'
    ],
    solutions: [
      'Use IndexedDB (Dexie.js is super ergonomic) with an explicit `syncOutbox` table. Generate a client UUID (`idempotencyKey`) for every mutation so backend retries are safe and never create duplicate rows.',
      'Resize images onto an offscreen canvas (max 1280px wide, JPEG quality 0.72) before storing Blobs in IndexedDB—keeps each photo under ~180KB instead of 6MB.',
      'For conflicts, avoid silent overwrites on critical fields: store `lastSyncedVersion`, apply last-write-wins for non-critical notes, and flag conflicting edits in a "Review 2 changes" queue.'
    ],
    replies: [
      'Idempotency keys + Dexie outbox solved 90% of our duplicate-submission headaches on patchy 3G.',
      'Remember to refresh the auth token *before* draining the outbox, and pause the queue on 401 rather than dropping items.'
    ]
  },
  {
    id: 'tech-ai-hallucinations-rag',
    category: 'Technology',
    interests: ['ai', 'technology', 'data-science'],
    titles: [
      'Our internal support bot sounds confident even when quoting outdated policy PDFs',
      'How are teams actually evaluating RAG accuracy before shipping to staff?',
      'Users stopped trusting our search assistant after two wrong pricing answers',
      'Fixing chunking bugs where tables and footnotes get ripped apart'
    ],
    openers: [
      'Built an internal Q&A assistant over ~1,400 SOP and pricing documents, and on clean questions it feels magical.',
      'The problem is edge cases: when a PDF has a 2024 price table and a 2026 addendum, the model blends both and sounds 100% certain.',
      'Leadership loves the demo, yet support agents quietly went back to Ctrl+F in Google Drive.',
      'Looking for boring, reliable engineering fixes rather than prompt magic.'
    ],
    contexts: [
      'Fixed 500-token chunking split our warranty tables right down the middle, losing column headers.',
      'Vector search alone struggles with exact SKU codes and policy numbers.',
      'We have zero automated eval suite right now—just people pasting screenshots in Slack when it messes up.',
      'Needs to stay cost-efficient since we handle a few thousand queries a week.'
    ],
    closings: [
      'Did hybrid search (BM25 keyword + vector) + metadata date filtering fix this for you?',
      'How do you force the UI to make source verification effortless for staff?',
      'What lightweight eval set size actually catches regressions?',
      'Any reliable parser recommendations for ugly multi-column PDFs?'
    ],
    solutions: [
      'Add hybrid search (BM25 + embeddings) with a reranker, and attach `effective_date` / `status: active` metadata so superseded docs are filtered out *before* retrieval—not left for the prompt to guess.',
      'Parse PDF tables into Markdown or JSON rows at ingestion time instead of blind 500-token slicing, and always return clickable page-level citations right under every claim.',
      'Collect 60 real failed questions from support logs as a regression test set. Run your pipeline on those 60 every time you touch chunking or prompts—it catches far more than synthetic tests.'
    ],
    replies: [
      'Filtering deprecated docs via metadata before retrieval was the single biggest win for us.',
      'Returning "I could not find an active policy for X" with the closest 3 docs beats guessing every single time.'
    ]
  },
  {
    id: 'tech-legacy-monolith',
    category: 'Technology',
    interests: ['technology', 'software-development', 'programming'],
    titles: [
      'Small team debating microservices vs keeping our messy monolith and cleaning modules',
      'Deployments take 45 minutes and break unrelated pages — where to start refactoring?',
      'Inherited a React + Express codebase with zero tests and 1,100-line components',
      'How do you pay down tech debt while shipping weekly customer requests?'
    ],
    openers: [
      'Every time a single feature breaks, someone on the team suggests splitting into six microservices.',
      'There are only {teamSize} developers here, and maintaining six repos + message queues sounds like a trap.',
      'At the same time, our main repo has 1,000-line files where changing billing somehow breaks profile uploads.',
      'Trying to pick the most pragmatic path over the next {months} months.'
    ],
    contexts: [
      'Zero integration tests on the critical checkout and auth flows right now.',
      'CI/CD takes forever mostly because every tiny CSS tweak triggers a full uncached rebuild.',
      'Product priorities change fast, so a two-month "code freeze to rewrite" is completely off the table.',
      'New hires take three weeks just to understand which folder holds the real source of truth.'
    ],
    closings: [
      'What worked best for modularizing a monolith without stopping feature work?',
      'Which tests give the highest confidence per hour spent writing them?',
      'How did you convince stakeholders to protect 20% engineering cleanup time?',
      'Monorepo / modular monolith tips from small teams?'
    ],
    solutions: [
      'Do NOT split into microservices with a small team—you will trade in-process bugs for distributed network bugs. Carve clear domain folders inside one modular monolith with strict import boundaries.',
      'Write 8–10 end-to-end smoke tests around money, login, and core writes first. Once those protect you in CI, refactor the worst 1,000-line files gradually whenever you touch them.',
      'Fix CI caching this week. Cutting build/deploy time from 45 minutes to 4 minutes immediately lowers stress and lets you ship smaller, safer PRs.'
    ],
    replies: [
      'Modular monolith + strict ESLint boundary rules gave us 90% of the cleanliness with zero DevOps overhead.',
      'Boy-scout rule only works once you have smoke tests—otherwise people are scared to touch old code.'
    ]
  },

  // ==================== LIFESTYLE ====================
  {
    id: 'life-screen-burnout',
    category: 'Lifestyle',
    interests: ['lifestyle', 'productivity', 'health-wellness'],
    titles: [
      'Checking work messages at 11pm even when nothing is actually urgent',
      'How did you actually break the habit of scrolling in bed for an hour?',
      'Days blur together when you work from the same room you sleep in',
      'Trying to reclaim quiet evenings without going off-grid completely'
    ],
    openers: [
      'Even on days when my actual work finished at 5:30, my brain still feels wired at midnight.',
      'Realized yesterday I unlocked my phone 70+ times just out of nervous habit.',
      'Working remotely in {city} is great for skipping traffic, yet my bedroom turned into an office annex.',
      'Not looking for a 4am ice-bath routine—just realistic ways to shut down after work.'
    ],
    contexts: [
      'If I leave my phone across the room, I catch myself grabbing my laptop "just to check one thing."',
      'Some clients are in different time zones, so notifications trickle in until late evening.',
      'By Saturday morning I feel mentally foggy before the weekend even starts.',
      'Tried willpower alone for {months} weeks and slid right back into old habits by Wednesday.'
    ],
    closings: [
      'What physical "end-of-workday" ritual actually tricked your brain into logging off?',
      'Anyone using dumb-phone hours or hardware locks that stuck long term?',
      'How do you separate workspace and rest space in a small apartment?',
      'What replaced evening scrolling so it did not feel like boring deprivation?'
    ],
    solutions: [
      'Give yourself a physical transition cue right at 6pm: close the laptop, put it inside a drawer/backpack out of sight, and take a 20-minute walk outside without headphones. Creating friction beats willpower.',
      'Charge your phone in the kitchen or hallway on a $12 alarm clock setup. Most late-night scrolling happens purely because the screen is within arm’s reach.',
      'Replace scrolling with something low-effort rather than "productive"—a physical paperback, cooking something warm, or calling one friend. If your evening alternative feels like another chore, you will default back to feeds.'
    ],
    replies: [
      'Putting the laptop inside a backpack instead of leaving it on the desk sounds tiny, yet my brain actually stopped thinking about work.',
      'Switched my phone to grayscale after 9pm—Instagram and news instantly became boring.'
    ]
  },
  {
    id: 'life-morning-commute-time',
    category: 'Lifestyle',
    interests: ['lifestyle', 'productivity'],
    allowLocationTag: true,
    titles: [
      'Losing 2.5 hours daily to city traffic — how to not arrive home drained?',
      'Making a long daily commute bearable without wasting every evening',
      'Should I pay 25% more rent to live 15 minutes from work?',
      'Balancing early mornings, traffic jams, and still cooking real food'
    ],
    openers: [
      'Between morning gridlock and the evening rush in {city}, I spend close to 13 hours a week stuck in transit.',
      'By the time I walk through the door at 7:30pm, I have zero energy left to cook, exercise, or read.',
      'Moving closer would eat a noticeable chunk of my monthly savings, so I am torn.',
      'Curious how other commuters protect their energy and time.'
    ],
    contexts: [
      'Public transit saves money compared to driving, though standing in crowded buses leaves me wiped out.',
      'On weekends I spend half of Sunday catching up on laundry and groceries just to survive Monday.',
      'Been doing this route for {months} months and my patience is wearing thin.',
      'Remote work is only allowed one day a week in my current role.'
    ],
    closings: [
      'For people who paid extra to live closer: was the rent jump worth it?',
      'What audio/learning or wind-down habits made transit feel less stolen?',
      'How do you handle weeknight meals when you get home after 7:30?',
      'Would negotiating shifted hours (7am-3:30pm) help beat the worst traffic?'
    ],
    solutions: [
      'Before paying 25% more rent, ask for shifted hours (starting 60–90 minutes earlier). Avoiding peak rush often cuts a 75-minute commute down to 25 minutes for free.',
      'Do the math on your hourly rate: 50 hours a month in transit is basically an extra part-time job. If moving closer lets you drop a car or reclaim 40 hours/month, the higher rent can actually break even.',
      'Batch-prep two base proteins and grains on Sunday so weeknight dinner takes 8 minutes of assembly, and keep commute time strictly for low-stress entertainment—never work email.'
    ],
    replies: [
      'Moving 12 minutes from work was the best quality-of-life decision I made in five years. I actually have evenings again.',
      'Shifting to 7:30–4:00 cut my drive in half without spending a dime.'
    ]
  },
  {
    id: 'life-sunday-reset',
    category: 'Lifestyle',
    interests: ['lifestyle', 'productivity', 'personal-development'],
    titles: [
      'Every Sunday night feels like panic prep for Monday instead of rest',
      'Simple weekly reset routine that takes under 45 minutes?',
      'Why do I keep over-planning my week on Sunday and abandoning it by Tuesday?',
      'Trying to organize errands, groceries, and deep work without rigid spreadsheets'
    ],
    openers: [
      'I spend half of Sunday procrastinating on chores, then feel guilty at 9pm that I did not rest OR get ready.',
      'Every time I try a detailed hour-by-hour calendar, one unexpected meeting on Monday blows the whole week up.',
      'Looking for something lightweight that actually sticks for more than {months} weeks.',
      'How do normal busy people keep their week from feeling reactive?'
    ],
    contexts: [
      'Mix of client deliverables, family errands, and trying to squeeze in 3 workouts.',
      'My task list currently has 40 items across sticky notes and two apps.',
      'By Wednesday I ignore the list completely and just answer whoever pings loudest.',
      'Would love a routine I can finish on Friday afternoon or Sunday morning and forget about.'
    ],
    closings: [
      'What does a realistic 30-minute weekly reset look like for you?',
      'Paper notebook vs digital app — what actually survived busy weeks?',
      'How many priorities do you pick per week so the list stays believable?',
      'Do you reset on Friday before logging off or Sunday?'
    ],
    solutions: [
      'Do your weekly reset on Friday at 4pm instead of Sunday evening—your work context is still fresh, and your weekend stays genuinely work-free.',
      'Cap your weekly list to just 3 "Must-Ship" outcomes and 1 personal admin errand. Everything else goes in a backlog. When a plan only takes 3 lines on an index card, Tuesday chaos will not break it.',
      'Pair errands into one fixed 90-minute block on Saturday morning so Sunday stays completely open.'
    ],
    replies: [
      'Friday 4pm reset changed my Sundays completely. No more Sunday Scaries.',
      'The 3 Must-Ship rule is the only thing that survived my busy season.'
    ]
  },

  // ==================== MONEY & FINANCE ====================
  {
    id: 'fin-emergency-fund-inflation',
    category: 'Money & Finance',
    interests: ['finance', 'investing', 'business'],
    allowLocationTag: true,
    titles: [
      'How do you protect emergency savings when local inflation eats cash value?',
      'Balancing a liquid cash buffer vs putting money into productive assets',
      'Saved 4 months of expenses, now unsure where to park it safely',
      'Smart ways to manage household savings across unstable currency periods'
    ],
    openers: [
      'Finally disciplined myself to build a {months}-month emergency cushion, and now watching grocery prices jump makes holding idle cash painful.',
      'Living in {city} makes textbook "just put it in a 4% HYSA" advice hard to apply directly.',
      'At the same time, locking everything into illiquid land or inventory bit me last year when an urgent medical bill hit.',
      'Trying to find the sensible middle ground between safety and inflation drag.'
    ],
    contexts: [
      'I support two family members alongside my own rent and bills.',
      'My income comes mostly in local currency, with occasional freelance invoices in USD/EUR.',
      'Not interested in risky crypto gambles or get-rich-quick schemes—just steady capital preservation.',
      'Want at least part of the buffer accessible within 24 hours if something breaks.'
    ],
    closings: [
      'How do people split true emergency cash vs medium-term inflation hedges?',
      'What percentage do you keep completely liquid regardless of yield?',
      'Any practical lessons learned from keeping multi-currency or treasury-backed buffers?',
      'How do you avoid over-investing your safety net?'
    ],
    solutions: [
      'Split your safety net into two tiers: keep 1–2 months of immediate living expenses in instant-access local cash/bank so you are never forced to sell assets at a loss, and put months 3–6 into short-term treasury bills, money market funds, or diversified liquid instruments.',
      'Never chase yield with your core emergency tier—its job is insurance, not growth. Once the 3-month base is locked, direct every *new* surplus birr/dollar into productive or inflation-hedged assets.',
      'If you earn occasional hard currency from remote clients, keep a portion of that strictly earmarked as long-term buffer rather than converting all of it immediately for routine spending.'
    ],
    replies: [
      'Two-tier buffer (1 month instant + 3 months short T-bills/money market) stopped me from panicking during a slow quarter.',
      'Treating the emergency fund as "insurance cost" rather than an investment fixed my mindset.'
    ]
  },
  {
    id: 'fin-freelance-taxes-pricing',
    category: 'Money & Finance',
    interests: ['finance', 'career', 'business'],
    titles: [
      'First year freelancing and realized I massively underpriced my hourly rate',
      'How much of every client invoice do you set aside for taxes & slow months?',
      'Switching from hourly billing to fixed project packages without losing deals',
      'Clients keep pushing scope creep on fixed-price contracts'
    ],
    openers: [
      'Six months into independent consulting and I am busy 50 hours a week, yet my take-home barely beats my old salaried job.',
      'Forgot to factor in unpaid admin time, software subscriptions, sick days, and tax set-asides.',
      'Also had two projects drag on {months} extra weeks because of "one tiny extra tweak" emails.',
      'Need to reset my pricing structure before Q2 contracts go out.'
    ],
    contexts: [
      'Currently charging around $30/hr equivalent and billing only hours spent in actual design/code.',
      'Have no dedicated business account yet, so personal groceries and tax money sit in the same balance.',
      'Scared that jumping straight to project pricing will scare off repeat local clients.',
      'Want a clean, predictable system I do not have to think about every time an invoice clears.'
    ],
    closings: [
      'What percentage split (tax / buffer / owner pay) do solo freelancers swear by?',
      'How do you word scope boundaries in a 1-page agreement so clients actually respect them?',
      'Best way to raise rates on legacy clients without burning bridges?',
      'Hourly vs fixed milestones — what worked better for you?'
    ],
    solutions: [
      'Open a separate bank sub-account immediately: the day an invoice lands, move 25–30% for taxes/buffer before touching the rest. Never spend out of your gross deposit.',
      'Multiply your target salaried hourly rate by at least 1.8x–2.2x to cover unbillable sales time, hardware, and dry spells. For legacy clients, give 45 days notice and grandfather them halfway on existing retainers while charging full new rates on new scopes.',
      'For fixed projects, define exact deliverables + "includes 2 rounds of consolidated feedback; additional requests billed at $X/hr" right above the signature line.'
    ],
    replies: [
      'Auto-transferring 28% into a separate tax/buffer account saved me from a nasty surprise in April.',
      '"Two rounds of consolidated feedback" stopped endless dribbled Slack tweaks immediately.'
    ]
  },
  {
    id: 'fin-family-support-budget',
    category: 'Money & Finance',
    interests: ['finance', 'relationships', 'lifestyle'],
    titles: [
      'Supporting extended family every month while trying to save for my own future',
      'How do you set kind, clear financial boundaries with relatives?',
      'Unexpected family requests keep wiping out my monthly savings goal',
      'Balancing generosity with not ending up broke yourself'
    ],
    openers: [
      'I genuinely want to help my parents and younger siblings, and culturally it is part of who we are.',
      'The hard part is that alongside regular monthly support, surprise urgent requests pop up every {months} weeks.',
      'Last month I had to pause my own savings and delay fixing my laptop just to cover an unplanned family expense.',
      'Feeling guilty saying "no" yet anxious watching my own account stay near zero.'
    ],
    contexts: [
      'Relatives assume because I have a stable tech/office job, I always have spare cash sitting around.',
      'I never told anyone what my actual fixed expenses or savings goals look like.',
      'When I send money ad-hoc, it feels bottomless because there is no predictable cap.',
      'Want to remain supportive and respectful without quietly sacrificing my 30s.'
    ],
    closings: [
      'How did you transition family support from open-ended requests to a fixed monthly budget?',
      'What phrasing sets a firm limit without hurting family relationships?',
      'Has anyone helped relatives build small self-sustaining income instead of endless transfers?',
      'How much of your net income is healthy to cap for family support?'
    ],
    solutions: [
      'Turn unpredictable ad-hoc transfers into a fixed, reliable monthly allowance sent on the 1st—and keep a small separate "family emergency cap" account. Once that cap is empty, you can honestly say "My family budget for this month is already allocated until the 1st."',
      'Never disclose your total salary or savings balance; share only what is allocated. People ask for less when they see structure rather than an open tap.',
      'Pay directly for high-leverage items (tuition, clinic bills, tools for a sibling’s trade) rather than pure unallocated cash where possible.'
    ],
    replies: [
      'Setting a fixed amount on the 1st actually reduced tension—my mom prefers knowing an exact date rather than having to ask.',
      'Paying school fees directly instead of general cash stretched the same money way further.'
    ]
  },

  // ==================== CAREER ====================
  {
    id: 'car-senior-promotion-stuck',
    category: 'Career',
    interests: ['career', 'leadership', 'communication'],
    titles: [
      'Doing senior-level work for 14 months with zero title or pay movement',
      'How to ask for a promotion without sounding like you are threatening to quit?',
      'Strong technical reviews, yet leadership says "we need more visibility"',
      'Should I keep pushing internally or just interview externally?'
    ],
    openers: [
      'My manager constantly praises my reliability and hands me the messiest cross-team projects.',
      'Yet when promotion cycle came around {months} weeks ago, the excuse was "budget freeze and need more executive visibility."',
      'Meanwhile they just hired an external senior at 25% more than I make, and I am the one onboarding him.',
      'Trying to play this smart rather than storming out impulsively.'
    ],
    contexts: [
      'I actually like my immediate teammates and the problem space.',
      'I am quiet in big all-hands meetings, so maybe higher-ups genuinely do not know how much I ship.',
      'Haven’t updated my CV or interviewed in three years, so the market feels intimidating.',
      'Give it one honest final push or start applying quietly this week?'
    ],
    closings: [
      'What concrete "brag doc" or meeting move finally got quiet builders promoted?',
      'If a manager says "wait 6 months" twice, is that always a polite no?',
      'How did you prep for external interviews while still working full-time?',
      'Worth asking for a clear written promotion rubric with dates?'
    ],
    solutions: [
      'Do both in parallel: ask your manager for a written 90-day promotion checklist ("If I hit X, Y, Z by October, are we aligned on the Senior title and band?") AND quietly take 2–3 external interviews to benchmark your real market value.',
      'For visibility, stop waiting for annual reviews: post concise Friday 3-bullet impact updates in your team/leadership channel linking problems solved to business outcomes (e.g., "cut onboarding time by 40%").',
      'If your manager refuses to put specific promotion criteria or dates in writing, believe the signal—external moves are usually the fastest reset.'
    ],
    replies: [
      'Getting an external offer wasn’t even about leaving at first—it just gave me the confidence to stop accepting vague "maybe next cycle" answers.',
      'A 1-page brag doc updated every Friday made my review conversation effortless.'
    ]
  },
  {
    id: 'car-switch-industry',
    category: 'Career',
    interests: ['career', 'education', 'personal-development'],
    titles: [
      'Switching from 6 years in operations/logistics into data analytics — realistic path?',
      'How do career switchers get past automated HR filters with no formal title?',
      'Too many online certificates, still zero callbacks on entry-level roles',
      'Building portfolio projects that hiring managers do not roll their eyes at'
    ],
    openers: [
      'Spent the last {months} months learning SQL, Python, and Power BI after work because I want out of repetitive operations.',
      'Applied to ~65 roles so far and got mostly instant automated rejections.',
      'Every tutorial tells you to build a Titanic survival notebook or Netflix dashboard, which recruiters clearly ignore.',
      'Looking for blunt advice from hiring managers who have actually hired career switchers.'
    ],
    contexts: [
      'In my current logistics job, I already clean messy CSVs and track delivery delays every week.',
      'Cannot afford to take a 50% pay cut for an unpaid internship.',
      'My resume reads like a warehouse supervisor at the top and hides the data work at the bottom.',
      'Willing to target hybrid "operations analyst" bridge roles rather than jumping straight to pure data science.'
    ],
    closings: [
      'What kind of domain-specific project actually stands out on a switcher’s CV?',
      'Is targeting "Ops Analyst" / "Supply Chain Analyst" inside logistics companies the smarter bridge?',
      'How did you rewrite non-tech experience to show measurable analytical impact?',
      'Cold messaging hiring leads vs applying on job boards?'
    ],
    solutions: [
      'Stop pitching yourself as a generic "junior data analyst"—pitch yourself as a **Logistics & Operations Analyst who writes SQL and Python**. Domain context is your unfair advantage over fresh CS grads.',
      'Build one portfolio case study using anonymized supply-chain or delivery-delay data (route bottlenecks, inventory stockout prediction) and rewrite your current job bullets to highlight metrics improved with spreadsheets/SQL.',
      'Target mid-sized logistics, e-commerce, and fintech companies where ops managers are desperate for someone who understands real-world fulfillment AND queries databases.'
    ],
    replies: [
      'Bridge roles are the secret. Went from warehouse coordinator -> ops analyst -> BI engineer in 2 years without a pay cut.',
      'Deleting the Kaggle Titanic project and putting a real inventory dashboard I built for my uncle’s shop got me 3 interviews in two weeks.'
    ]
  },
  {
    id: 'car-remote-isolation',
    category: 'Career',
    interests: ['career', 'relationships', 'lifestyle'],
    allowLocationTag: true,
    titles: [
      'Working remotely for an overseas team — great pay, creeping isolation',
      'How do solo remote workers build local professional community?',
      'Time zone overlap (4pm–midnight) is slowly wrecking my social life',
      'Missing spontaneous learning from sitting next to sharper colleagues'
    ],
    openers: [
      'Landed a remote role with an overseas company {months} months ago, and financially it changed my year.',
      'Unexpected downside: I work out of my room in {city} from 3pm to 11pm, and sometimes go four days without speaking out loud to anyone.',
      'Also noticing I learn slower when every quick question turns into a scheduled Slack thread.',
      'Anyone else navigating the quiet loneliness of cross-timezone remote work?'
    ],
    contexts: [
      'Coworking spaces nearby cost a fair bit, though I am considering going twice a week just to see humans.',
      'Most of my local friends work 9-to-5, so when they are free for dinner I am mid-standup.',
      'Company is fully distributed, so there is no local office to drop into.',
      'Love the flexibility and do not want to quit—just need a healthier rhythm.'
    ],
    closings: [
      'What local meetups, coworking setups, or morning routines kept you grounded?',
      'How do you keep learning fast when your senior peers are mostly async?',
      'Anyone found a good schedule for afternoon/evening US-overlap shifts?',
      'Worth splitting a coworking pass with 2-3 other remote devs/designers?'
    ],
    solutions: [
      'Flip your social clock to mornings and early afternoons: hit the gym, meet friends for coffee/lunch, and do deep personal errands between 9am and 2pm before your shift starts.',
      'Go to a coworking space or quiet café just 2–3 days a week—even passive human presence noticeably lifts energy, and you quickly spot other remote workers on the same hours.',
      'For faster skill growth, ask a senior teammate for one 25-minute "live pairing / code walkthrough" session every two weeks instead of trying to learn purely from async PR comments.'
    ],
    replies: [
      'Morning coffee clubs with other remote freelancers saved my sanity on US-timezone shifts.',
      'Splitting a small 4-desk office with three friends cost less than coworking hot-desks and gave us real camaraderie.'
    ]
  },

  // ==================== HEALTH & WELLNESS ====================
  {
    id: 'health-desk-back-pain',
    category: 'Health & Wellness',
    interests: ['health-wellness', 'fitness', 'lifestyle'],
    titles: [
      'Lower back stiffness after 9 hours at a laptop — quick fixes vs real habits',
      'Built a standing setup and now my feet and knees ache instead',
      'Neck tension headaches almost every Thursday afternoon',
      'Best 10-minute mobility routine you can actually do between meetings?'
    ],
    openers: [
      'Been ignoring mild lower-back tightness for {months} months and this week it caught up with me.',
      'Bought a lumbar pillow and a laptop stand, yet I still end up hunched like a shrimp by 4pm.',
      'Do not have 90 minutes a day for elaborate gym sessions right now.',
      'Looking for realistic desk fixes and strength movements that actually helped desk workers.'
    ],
    contexts: [
      'Working mostly off a 14-inch laptop at a dining table in a small apartment.',
      'Usually sit 3–4 hours straight without noticing when I get into deep work.',
      'No sharp radiating nerve pain—mostly dull stiffness and tight hips.',
      'Walking helps, though winter/rainy weeks cut my step count in half.'
    ],
    closings: [
      'Did raising your monitor + external keyboard actually fix neck strain?',
      'Which 2 or 3 strength exercises gave the fastest relief?',
      'Standing desk mat vs alternating every 45 minutes?',
      'How do you remember to move during flow state without annoying alarms?'
    ],
    solutions: [
      'An external keyboard + mouse so your laptop sits on a stack of books at eye level is the single highest-ROI ergonomic fix—looking down at a laptop screen all day wrecks your neck and upper back.',
      'Weak glutes and core usually drive desk lower-back tightness more than "bad posture." Adding 3 sets of glute bridges, dead bugs, and brisk 15-minute walks twice a day helped me far more than static stretching.',
      'Drink from a small glass of water instead of a 1.5L bottle—natural bathroom refills force you to stand up and walk every 60–90 minutes automatically.'
    ],
    replies: [
      'The small water glass trick sounds silly, yet it actually breaks my 4-hour sitting streaks naturally.',
      'Eye-level external monitor + dead bugs eliminated my Thursday tension headaches within three weeks.'
    ]
  },
  {
    id: 'health-sleep-inconsistent',
    category: 'Health & Wellness',
    interests: ['health-wellness', 'lifestyle', 'science'],
    titles: [
      'Wide awake at 1:30am despite feeling exhausted all afternoon',
      'Afternoon coffee at 3pm vs cutting caffeine at noon — did it actually help?',
      'Waking up groggy even after 8 hours in bed',
      'Fixing a wrecked sleep schedule without sleeping in on weekends'
    ],
    openers: [
      'I hit a wall around 2:30pm every day, power through, and then somehow get a second wind at 11pm.',
      'Even when I force myself into bed early, my brain runs through tomorrow’s to-do list for an hour.',
      'Tried melatonin a few nights and woke up feeling weirdly hungover.',
      'Curious what behavioral tweaks genuinely fixed deep sleep quality for people here.'
    ],
    contexts: [
      'Heavy screen exposure right up until bedtime and late dinners around 9:30pm.',
      'Usually drink 2–3 cups of strong coffee or buna between 8am and 3pm.',
      'Bedroom gets decent morning light, though noise outside wakes me around 5:30am.',
      'Been stuck in this tired-at-day / wired-at-night loop for {months} months.'
    ],
    closings: [
      'How big of a difference did moving your caffeine cutoff to 11am make?',
      'Does eating dinner 3 hours before sleep actually improve deep rest?',
      'What do you do with racing "don’t forget tomorrow" thoughts at midnight?',
      'Fixed wake-up time 7 days a week — brutal at first or worth it?'
    ],
    solutions: [
      'Keep a pen and small notepad right on your nightstand. Doing a 3-minute "brain dump" of tomorrow’s tasks before turning off the lamp stops your brain from looping on them at midnight.',
      'Move your last caffeine before 11:30am for 10 straight days as an experiment—caffeine has a 5–7 hour half-life, so 3pm coffee is still active at 10pm and silently wrecks deep sleep even if you fall asleep.',
      'Anchor your wake-up time within a 30-minute window (even weekends) and get 10 minutes of outdoor daylight within 30 minutes of waking.'
    ],
    replies: [
      'Cutting afternoon coffee and shifting dinner earlier dropped my midnight wake-ups from 3 times a night to zero.',
      'Nightstand notepad works surprisingly well—half the reason I stayed awake was worrying I’d forget something.'
    ]
  },
  {
    id: 'health-consistent-fitness',
    category: 'Health & Wellness',
    interests: ['fitness', 'health-wellness', 'personal-development'],
    titles: [
      'Great for 2 weeks, then one busy week kills my workout streak for a month',
      'Home bodyweight routine vs paying for a crowded gym 30 minutes away',
      'How to stay active when work runs late and energy is at 20%?',
      'Trying to build strength without turning fitness into a second full-time job'
    ],
    openers: [
      'I always design an ambitious 5-day gym plan, crush week one, miss Wednesday in week two due to work, and quit until next month.',
      'All-or-nothing perfectionism is clearly my real problem here.',
      'Commuting 30 minutes each way to the nearest gym also kills my motivation on rainy evenings.',
      'Looking for the minimum effective routine that busy people actually keep up for a year.'
    ],
    contexts: [
      'Goal is steady energy, better posture, and functional strength—not competing on stage.',
      'Have space at home for a mat, pull-up bar, and maybe a pair of adjustable dumbbells.',
      'Some weeks I only realistically have two 30-minute windows.',
      'Want to break the start-stop cycle I have repeated for the last {months} months.'
    ],
    closings: [
      'Did switching to 2–3 short home sessions beat the gym membership for consistency?',
      'What is your "minimum viable workout" on exhausted days so the streak stays alive?',
      'Morning before work vs lunch break — which stuck better?',
      'Best simple progression for dumbbells + bodyweight?'
    ],
    solutions: [
      'Drop from 5 days to **2 non-negotiable 30-minute full-body sessions** a week, and treat a 3rd day as a bonus. Consistency on 2 days/week beats a 5-day plan you quit every 14 days.',
      'Build a "10-minute floor rule": on tired days, commit to just 10 minutes of pushups, squats, and planks at home. Removing the 60-minute commute barrier keeps the habit unbroken.',
      'Keep a pull-up bar and adjustable dumbbells visible in your hallway—friction decides 80% of workouts.'
    ],
    replies: [
      'Switching to two 35-minute kettlebell/dumbbell sessions at home broke my 3-year start-stop loop.',
      'The 10-minute minimum rule saved me—most days once I start, I finish 25 minutes anyway.'
    ]
  },

  // ==================== EDUCATION ====================
  {
    id: 'edu-language-plateau',
    category: 'Education',
    interests: ['languages', 'education', 'communication'],
    allowLocationTag: true,
    titles: [
      'Stuck at intermediate level — I can read articles, yet freeze in real conversation',
      'Why do 200 days on language apps still leave me unable to follow native speed?',
      'Best daily practice for speaking confidently when you live outside the country?',
      'Trying to learn Arabic / English / Amharic phrasing that sounds natural, not textbook'
    ],
    openers: [
      'I have been studying consistently for {months} months—flashcards, grammar notes, podcasts—and my reading comprehension is decent.',
      'The moment someone speaks at normal conversational speed or asks an unexpected question, my brain blanks for five seconds.',
      'Realizing that tapping multiple-choice bubbles on an app is training recognition, not real-time speaking.',
      'How did intermediate learners here push past the awkward plateau?'
    ],
    contexts: [
      'I get maybe 30–40 minutes a day on weekdays to practice.',
      'Self-consciousness about making basic grammar mistakes makes me speak slower and overthink.',
      'Textbook dialogues sound super stiff compared to how colleagues actually talk at lunch.',
      'Would love low-cost speaking habits I can run from {city}.'
    ],
    closings: [
      'Did shadowing audio (repeating aloud 0.5s behind a speaker) help speed up recall?',
      'How do you structure 1-on-1 tutor chats so they are not just awkward small talk?',
      'Worth pausing flashcards completely for a month to focus purely on listening + speaking?',
      'What helped you stop translating word-for-word in your head?'
    ],
    solutions: [
      'Pause pure vocabulary apps for 3 weeks and try **shadowing**: take a 2-minute conversational clip with a transcript, listen, and speak *alongside* the speaker out loud matching rhythm and pauses. It trains mouth muscle memory and speed.',
      'Find a language partner or affordable 30-minute tutor twice a week with a strict rule: pick one short YouTube clip or news topic beforehand and summarize/argue about it for 15 minutes without switching to your native language.',
      'Record a 2-minute voice note to yourself every morning summarizing your day—zero audience pressure, and you immediately notice which everyday phrases you are missing.'
    ],
    replies: [
      'Two-minute daily voice notes exposed all my gap words in week one—super uncomfortable at first, huge jump by week four.',
      'Shadowing natural podcasts beat flashcards by a mile for listening speed.'
    ]
  },
  {
    id: 'edu-self-study-math-cs',
    category: 'Education',
    interests: ['education', 'mathematics', 'programming'],
    titles: [
      'Watching 10 hours of lectures feels productive until I face a blank problem',
      'How do working adults actually retain technical concepts without cramming?',
      'Tutorial hell while learning linear algebra & probability for ML',
      'Balancing evening university coursework with a demanding 9-to-5'
    ],
    openers: [
      'I keep taking neat notes during video lectures, nodding along like I understand everything, and then freezing on exercise #2.',
      'With a full day job, I only have ~75 minutes each evening before my focus drops off.',
      'Been spinning my wheels for {months} weeks and want to study smarter rather than passively rewatching videos.',
      'How did self-taught engineers or part-time students here actually make concepts stick?'
    ],
    contexts: [
      'Struggling most with translating word problems into equations or clean code.',
      'Looking up the solution too quickly gives me false comfort until the next quiz.',
      'Weekend catch-up marathons leave me burned out by Monday morning.',
      'Want a repeatable 60-minute evening study structure.'
    ],
    closings: [
      'What ratio of lecture time vs struggling on blank-page problems worked for you?',
      'How long do you wrestle with a stuck problem before peeking at a hint?',
      'Do spaced-repetition flashcards (Anki) work for math/code concepts or only facts?',
      'Best advice for studying when your brain is already tired after work?'
    ],
    solutions: [
      'Flip the ratio to **25% input / 75% active recall**: watch only 15 minutes of explanation, close the video, and spend the next 45 minutes solving 3–5 problems cold on paper.',
      'Use a 20-minute struggle timer: wrestle genuinely for 20 minutes, write down *where* you got stuck, read only the first step of the solution, then close it again and finish the rest yourself.',
      'At the end of your session, write a 3-sentence plain-English explanation of what you learned as if texting a friend—if you cannot explain it simply, you found tomorrow’s exact review target.'
    ],
    replies: [
      'Reading only the *first hint* instead of the whole solution broke my tutorial-hell habit.',
      'Studying 45 minutes *before* work instead of 9pm after work doubled my retention.'
    ]
  },
  {
    id: 'edu-teaching-engagement',
    category: 'Education',
    interests: ['education', 'communication', 'science'],
    allowLocationTag: true,
    titles: [
      'Teaching a class of 45 students where half tune out after 15 minutes',
      'How do practical instructors turn dry theory lectures into active sessions?',
      'Students memorize formulas for the test and forget everything two weeks later',
      'Preparing interactive exercises without spending 6 hours prepping every lesson'
    ],
    openers: [
      'Teaching foundational STEM/business courses in {city}, and watching half the room glaze over mid-slide is disheartening.',
      'Our syllabus is packed, so I feel pressured to lecture fast just to cover all chapters before exams.',
      'Yet racing through slides clearly isn’t working when students struggle to apply basics {months} weeks later.',
      'Looking for low-prep classroom habits from fellow teachers and trainers.'
    ],
    contexts: [
      'Large class size (40–50 students) with mixed background levels.',
      'Limited lab equipment and short 50-minute class blocks.',
      'Quiet students rarely raise hands when confused because they do not want to look slow in front of peers.',
      'Need techniques that fit normal prep hours.'
    ],
    closings: [
      'What 3-minute check-in technique actually gets quiet students participating?',
      'How do you handle mixed skill levels without boring the top third or losing the bottom third?',
      'Think-pair-share or live polling — what worked cleanly in larger rooms?',
      'Any favorite way to start a class with a real-world puzzle before showing formulas?'
    ],
    solutions: [
      'Pause every 12–15 minutes for a 2-minute **Think-Pair-Share** problem: put one tricky multiple-choice trap on the board, have everyone pick silently, debate with their neighbor for 60 seconds, then raise hands together. Nobody feels singled out.',
      'Start each topic with a broken real-world example ("Why did this bridge/budget/app fail?") before introducing the formula—giving them a puzzle to solve turns passive note-taking into curiosity.',
      'End class 3 minutes early with an anonymous "muddiest point" slip or quick QR poll so you know in 30 seconds what to clarify at the start of next session.'
    ],
    replies: [
      'Think-Pair-Share changed my 50-student lectures—even the quietest back-row students start arguing about the answer with their neighbor.',
      'Starting with a broken example first is huge; formulas make sense when they answer a question students already care about.'
    ]
  },

  // ==================== CREATIVITY ====================
  {
    id: 'cre-perfectionism-shipping',
    category: 'Creativity',
    interests: ['creativity', 'writing', 'design'],
    titles: [
      'Folder full of 80%-finished designs and drafts that I never publish',
      'How do creators get past "my taste is better than my current output"?',
      'Over-editing one article/video for 3 weeks until I hate looking at it',
      'Building a consistent creative habit without chasing viral metrics'
    ],
    openers: [
      'I have at least a dozen solid essays, UI case studies, and short videos sitting unfinished on my hard drive.',
      'Every time I get close to hitting publish, I notice tiny flaws, decide it needs "one more weekend of polish," and abandon it.',
      'Meanwhile creators with rougher work are shipping weekly, getting real feedback, and improving twice as fast.',
      'Been stuck in this private perfection loop for {months} months.'
    ],
    contexts: [
      'Not trying to become an overnight influencer—I just want a body of public work I am proud of.',
      'Part of it is fear of peers nitpicking minor details.',
      'Whenever I try to force daily output, quality tanks and I burn out.',
      'Looking for a healthy cadence and a clean "done" rule.'
    ],
    closings: [
      'What forced deadline or rule actually got you hitting publish consistently?',
      'How do you separate drafting/creating mode from ruthless editing mode?',
      'Did sharing small "work-in-progress" notes feel less scary than polished launches?',
      'What mindset shift helped you release imperfect early pieces?'
    ],
    solutions: [
      'Adopt a strict **"2-session publish rule"**: one session to draft/build messy, one separate session to edit/polish, and publish at the end of session two—no third polish pass allowed.',
      'Remind yourself that nobody inspects your work as closely as you do; what looks "80% rough" to your eye looks thoughtful and useful to someone struggling with that topic today.',
      'Publish to a smaller, trusted circle or niche forum first rather than chasing massive reach—real comments from 5 practitioners beat silence on your hard drive.'
    ],
    replies: [
      'Separating "create day" from "edit + publish day" stopped me from deleting paragraphs mid-sentence.',
      'My most helpful feedback came from the posts I almost didn’t share because I thought they were too basic.'
    ]
  },
  {
    id: 'cre-client-design-feedback',
    category: 'Creativity',
    interests: ['design', 'creativity', 'business'],
    titles: [
      'Client keeps saying "make it pop more" after 4 rounds of revisions',
      'How to get actionable design feedback from non-technical stakeholders?',
      'Separating subjective color taste from actual usability goals',
      'Protecting creative energy when agency client work feels like pixel-pushing'
    ],
    openers: [
      'Delivered three distinct brand/UI concepts that directly solved the brief, and the feedback came back: "Can we make it feel more modern and energetic?"',
      'Four revision cycles later, we are basically moving buttons 4 pixels left and right based on whoever spoke last in the call.',
      'Happened on {teamSize} client projects over the last {months} months and it drains all joy from the craft.',
      'How do experienced designers steer vague feedback into concrete decisions?'
    ],
    contexts: [
      'Clients are smart founders in non-design fields—they just lack vocabulary to explain what feels off.',
      'Often a new executive joins on round 3 and reverses everything approved in round 1.',
      'Still want clients thrilled with the outcome without turning into a 12-round nightmare.',
      'Working mostly solo or with a small studio.'
    ],
    closings: [
      'What questions do you ask before presenting mockups so clients give useful feedback?',
      'How do you handle a late stakeholder walking in on round 3?',
      'Do short Loom walkthroughs before the meeting cut down knee-jerk reactions?',
      'Best contract clause for capping revision rounds?'
    ],
    solutions: [
      'Send a 4-minute Loom video walking through *why* each layout choice serves their customer goal *before* the live meeting—giving them 24 hours to digest prevents defensive gut reactions.',
      'Ban presenting bare Figma links with "What do you think?" Instead ask three framed questions: "1) Is the primary call-to-action unmistakable in 3 seconds? 2) Does any section feel confusing to a first-time buyer? 3) What feels off-brand?"',
      'Require one designated decision-maker on the client side in the agreement, and state clearly that late stakeholder reversals count as a scoped change order.'
    ],
    replies: [
      'Sending a short Loom walkthrough before calls cut our revision rounds in half. Clients mirror the rationale you give them.',
      'Never asking "What do you think?" open-endedly was a game changer.'
    ]
  },
  {
    id: 'cre-audio-video-gear',
    category: 'Creativity',
    interests: ['video-creation', 'photography', 'creativity'],
    titles: [
      'Small room echo ruins every voiceover even with a decent USB mic',
      'Spending hours color-grading clips that people watch on 30% phone brightness',
      'Faster editing workflow for weekly 8-minute educational videos?',
      'Shooting clean product photos near a window without studio strobes'
    ],
    openers: [
      'Spent money upgrading my mic last month and my recordings in {city} still sound like I am speaking from inside a bathroom.',
      'Also noticing I spend 6 hours tweaking transitions and LUTs while story pacing gets rushed at the end.',
      'Trying to cut my weekly production turnaround from 14 hours down to something sustainable.',
      'Any practical low-budget fixes from indie video creators or podcasters?'
    ],
    contexts: [
      'Recording in a tiled apartment room with bare walls and street noise outside.',
      'Editing on a mid-range laptop where 4K timelines stutter during playback.',
      'Audience watches 80% on mobile phones over normal data connections.',
      'Running this solo alongside a regular day job.'
    ],
    closings: [
      'Did heavy curtains/rugs/closet recording beat expensive foam panels?',
      'What editing shortcut or proxy setup saved you the most hours?',
      'How close do you keep the mic to cut room echo cleanly?',
      'Best budget bounce-card trick for natural window lighting?'
    ],
    solutions: [
      'Audio quality is 80% mic distance and soft furnishings: put the mic 4–5 inches from your mouth off-axis, record facing an open closet or heavy curtain, and throw a thick rug on the floor. Cheap thin acoustic foam barely touches echo.',
      'Generate 1080p ProRes/DNxHR proxies before cutting—your timeline will scrub instantaneously even on a modest laptop.',
      'Lock story structure with a rough A-roll assembly first; never touch color grading or sound polish until the narrative cut feels tight.'
    ],
    replies: [
      'Recording facing an open wardrobe full of coats made my $60 mic sound like a real studio.',
      'Turning on editing proxies saved me from throwing my laptop out the window.'
    ]
  },

  // ==================== SCIENCE ====================
  {
    id: 'sci-reproducibility-data',
    category: 'Science',
    interests: ['science', 'research', 'data-science'],
    titles: [
      'Lab notebooks & Python scripts getting out of sync six months into a study',
      'Simple reproducible folder structure for field research & small lab teams?',
      'Spent 2 days figuring out which CSV version generated Figure 3',
      'Balancing quick exploratory analysis with clean documentation for peer review'
    ],
    openers: [
      'We have `analysis_final_v2_REAL.ipynb` sitting next to three undocumented CSV exports, and nobody remembers which filter was applied.',
      'Just wasted two full days re-deriving summary stats for a manuscript revision because raw and cleaned files got mixed.',
      'Our {teamSize}-person research group in {city} needs a lightweight workflow that grad students will actually follow.',
      'Not looking for heavy enterprise MLOps—just clean sanity.'
    ],
    contexts: [
      'Mix of R, Python notebooks, Excel field logs, and instrument exports.',
      'Half the team barely uses Git beyond occasional zip backups.',
      'Raw sensor/survey data is around a few hundred MB—small enough for local laptops.',
      'Need to keep everything traceable for journal submission in {months} months.'
    ],
    closings: [
      'What minimal folder + naming convention actually survives busy lab deadlines?',
      'How do you keep raw data strictly read-only without slowing down quick charts?',
      'Any lightweight Git / DVC / Quarto tips for non-CS researchers?',
      'Worth enforcing script-only figures instead of manual Excel edits?'
    ],
    solutions: [
      'Enforce a strict 3-folder rule on every project: `01_raw/` (strictly read-only, never edited by hand), `02_scripts/` (numbered `01_clean.py`, `02_model.py`, `03_figures.py`), and `03_outputs/` (disposable, regenerated from scripts).',
      'Use ISO dates (`2026-12-13_sensor_batchA.csv`) instead of `final_v2`, and save a tiny `README.md` at the root listing which script builds each manuscript figure.',
      'Move any manual Excel edits into a 10-line cleaning script or lookup CSV—future-you during peer review will thank present-you endlessly.'
    ],
    replies: [
      'Treating `03_outputs/` as 100% disposable (delete anytime and rerun `make figures`) eliminated our "which version is Figure 3?" chaos.',
      'Numbered scripts + ISO dates is simple enough that even Excel-first teammates stick to it.'
    ]
  },
  {
    id: 'sci-literature-overload',
    category: 'Science',
    interests: ['science', 'research', 'education'],
    titles: [
      'Drowning in 60 open PDF tabs and forgetting why I downloaded half of them',
      'How do researchers actually organize paper notes so you can find claims fast?',
      'Reading papers end-to-end takes hours — smarter triage workflow?',
      'Keeping up with weekly preprints without feeling constantly behind'
    ],
    openers: [
      'My Zotero library has 400+ unread PDFs and my browser currently has 48 paper tabs open.',
      'When it is time to write the literature review, I remember reading a relevant experiment somewhere, then spend an hour hunting for which PDF had it.',
      'Trying to clean up my reading system before starting a new {months}-month project.',
      'What note-taking and triage system actually works in real research?'
    ],
    contexts: [
      'Downloading whole papers whenever a title looks mildly relevant.',
      'Highlighting PDFs in yellow without writing a single sentence in my own words.',
      'Working across biology/engineering overlap where terminology shifts between journals.',
      'Need something fast I can maintain alongside lab hours.'
    ],
    closings: [
      'How do you triage a paper in 5 minutes before committing an hour?',
      'One-line summary per paper in Obsidian/Notion vs Zotero notes?',
      'Do you stop saving PDFs unless you immediately write 3 bullets about why it matters?',
      'Best weekly cadence for scanning new papers without burning Sunday?'
    ],
    solutions: [
      'Use the **3-pass triage method**: Pass 1 (5 minutes) — read ONLY title, abstract, section headings, figures, and conclusion. Most papers fail Pass 1 and get archived immediately instead of clogging your tabs.',
      'Adopt an iron rule: never add a paper to your reference folder without typing a **3-bullet card** in your own words: (1) Main claim, (2) Method/sample limitation, (3) Exactly which section of your work it supports.',
      'Batch preprint/alert scanning to one 45-minute block on Friday morning instead of checking feeds daily.'
    ],
    replies: [
      'Writing 3 bullets in my own words immediately beat highlighting 40 yellow sentences I never reread.',
      'Figures-first Pass 1 saves hours—you spot weak sample sizes or noisy plots in 90 seconds.'
    ]
  },
  {
    id: 'sci-solar-battery-sizing',
    category: 'Science',
    interests: ['science', 'technology', 'research'],
    allowLocationTag: true,
    titles: [
      'Estimating real-world battery backup loss for small clinic/office solar setups',
      'Why do inverter idle draw numbers ruin overnight runtime estimates?',
      'Comparing LiFePO4 vs deep-cycle lead-acid lifecycle costs in warm climates',
      'Practical logging tools for tracking solar yield vs actual hourly load'
    ],
    openers: [
      'Helping a small community lab near {city} size a reliable backup system so cold-chain fridges and routers stay up through outages.',
      'On paper the watt-hours looked generous, yet after {months} months the batteries hit low-voltage cutoff two hours before sunrise.',
      'Suspecting inverter standby draw and ambient afternoon heat are eating far more capacity than the spec sheet promised.',
      'Anyone here sizing off-grid or hybrid micro-installations in practice?'
    ],
    contexts: [
      'Mostly critical DC/AC loads: vaccine fridge, LED lighting, two laptops, and fiber/LTE router.',
      'Daytime ambient temperatures regularly hit 30-35C in the equipment room.',
      'Budget allows upgrading one bottleneck at a time rather than replacing everything.',
      'Need reliable math we can verify with a simple clamp meter or smart shunt.'
    ],
    closings: [
      'How much extra headroom do you budget for inverter idle consumption over 14-hour nights?',
      'Is moving router/LEDs directly onto 12V/24V DC worth the wiring effort?',
      'Which battery chemistry held up best in high heat for you?',
      'Favorite inexpensive shunt or logger to catch phantom overnight loads?'
    ],
    solutions: [
      'Measure actual overnight watt-hours with a smart DC shunt for 48 hours first—many 3kW inverters burn 35–55W *just sitting idle*, which silently eats 600+ Wh every single night before you plug anything in.',
      'Shift routers, switches, and lighting to a small direct 12V/24V DC bus so you can shut the main inverter off overnight unless a heavy AC load runs.',
      'In warm climates, LiFePO4 with proper ventilation vastly outlasts lead-acid on cost-per-cycle because lead-acid capacity degrades fast above 25C and hates deep discharges.'
    ],
    replies: [
      'Inverter idle draw surprised us too—turning off the big inverter overnight and running telecoms on direct 24V DC added 4 hours of autonomy.',
      'A $35 smart shunt revealed a faulty fridge relay pulling 2x normal draw.'
    ]
  },

  // ==================== RELATIONSHIPS ====================
  {
    id: 'rel-adult-friendships',
    category: 'Relationships',
    interests: ['relationships', 'communication', 'lifestyle'],
    allowLocationTag: true,
    titles: [
      'Moved to a new city 8 months ago and making real adult friends is surprisingly hard',
      'How do you turn polite "we should grab coffee sometime" acquaintances into real friends?',
      'Everyone in their late 20s/30s seems permanently booked 3 weeks out',
      'Maintaining long-distance friendships without 45-minute catch-up calls feeling like chores'
    ],
    openers: [
      'Relocated to {city} {months} months ago for work, and while coworkers are pleasant, everyone goes straight home to their families at 5pm.',
      'Had plenty of easy friendships in university because we saw each other three times a week without scheduling.',
      'Now I have nice chats at events, exchange numbers, and then both of us get busy and never follow up.',
      'Looking for practical ways people actually built a tight circle as adults.'
    ],
    contexts: [
      'I am not much for loud bars or networking mixers where people swap job titles.',
      'Works best for me around shared activities—running, board games, language exchange, volunteering, or weekend coffee.',
      'Occasionally feel awkward being the one who always initiates plans first.',
      'Willing to put in steady effort over a few months if I pick the right habits.'
    ],
    closings: [
      'What recurring weekly group or third place actually led to real friendships?',
      'How do you follow up after meeting someone cool without making it feel formal?',
      'For long-distance best friends: voice notes vs scheduled calls?',
      'How many times do you initiate before accepting someone is just too busy?'
    ],
    solutions: [
      'Friendships form from **unplanned repeated proximity**, not one-off coffee interviews. Pick ONE weekly recurring thing (a Saturday running club, community pottery/coding group, volunteer shift, or pickup football) and show up to the same spot for 8 straight weeks.',
      'When you click with someone, invite them to something concrete already on your calendar ("I’m checking out that food market / gallery on Saturday at 11—want to tag along?") rather than vague "let’s catch up sometime."',
      'For old long-distance friends, 2-minute casual voice notes while walking beat trying to align calendars for an hour-long video call.'
    ],
    replies: [
      'Showing up to the same Saturday morning run club for two months gave me my closest circle in a new city.',
      '"I am already going to X, feel free to join" takes all the pressure off both sides.'
    ]
  },
  {
    id: 'rel-difficult-conversation',
    category: 'Relationships',
    interests: ['relationships', 'communication'],
    titles: [
      'Close friend constantly vents for an hour and never asks how I am doing',
      'How to bring up a recurring boundary issue without triggering defensiveness?',
      'Roommate / sibling conflict over shared chores and quiet hours',
      'Dealing with passive-aggressive comments in a family group chat'
    ],
    openers: [
      'I care about this person a lot, and for years our relationship felt mutual and easy.',
      'Over the past {months} months though, every hangout or call turns into a 60-minute monologue about their drama, and the moment I mention anything in my week, they check their phone.',
      'I started dreading their calls, which makes me feel like a bad friend—so I know I need to say something honest soon.',
      'Looking for grounded ways to raise this kindly and directly.'
    ],
    contexts: [
      'They are going through genuine stress at work, which is why I tolerated it for so long.',
      'I tend to bottle things up until I snap or quietly drift away—trying to break that pattern.',
      'Want to protect the relationship if possible, not score points.',
      'Prefer an honest 1-on-1 chat in person or over coffee rather than a long text essay.'
    ],
    closings: [
      'What exact opening sentence works without sounding like an attack?',
      'How do you tell the difference between a temporary rough patch and a one-sided dynamic?',
      'Ever successfully reset expectations with a longtime friend?',
      'In-person talk vs brief honest voice note?'
    ],
    solutions: [
      'Keep it about your bandwidth and desire to stay close, not a scorecard: "I value our friendship a lot, and lately I leave our chats feeling drained because I don’t get much space to share what’s going on with me too. Can we make sure we both have room to check in?"',
      'Use practical time boundaries in the moment: "Hey, I have 20 minutes before I need to jump into work—let’s catch up on both of our weeks!"',
      'Watch how they respond to gentle honesty once. A real friend might feel embarrassed for a second and adjust; someone who gets angry at a kind boundary tells you where things stand.'
    ],
    replies: [
      'Telling my friend honestly that I felt invisible lately was awkward for five minutes, and then she apologized because she genuinely hadn’t noticed.',
      'Setting the time container upfront ("I have 25 mins") saved me from hours of unplanned venting.'
    ]
  },
  {
    id: 'rel-partner-career-timing',
    category: 'Relationships',
    interests: ['relationships', 'communication', 'career'],
    titles: [
      'Partner wants to move abroad for grad school while my local business is taking off',
      'Navigating two ambitious careers without one person quietly resenting the compromise',
      'How do couples decide whose opportunity gets priority for the next 2 years?',
      'Long-distance for 18 months — what communication habits actually kept it healthy?'
    ],
    openers: [
      'We have been together {months} months and genuinely want the same long-term future.',
      'Right now though, her fellowship opportunity is in another country while my local operations in {city} finally turned profitable.',
      'Every discussion starts warm and ends tense because neither of us wants to ask the other to sacrifice hard-won momentum.',
      'Looking for honest stories from couples who navigated mismatched career timing.'
    ],
    contexts: [
      'A 12–18 month temporary long-distance stretch with planned visits every 8 weeks is on the table.',
      'My business still requires physical presence here twice a week until I train a reliable manager.',
      'Both of us fear unspoken resentment more than temporary distance.',
      'Trying to plan with concrete dates rather than vague "we will figure it out later."'
    ],
    closings: [
      'Did setting a hard end-date on long distance make it way more bearable?',
      'How did you decide when it was "Partner A’s turn" vs "Partner B’s turn"?',
      'What weekly ritual kept long-distance feeling connected without 2-hour nightly FaceTime?',
      'Has anyone built a hybrid travel schedule that worked for a small business owner?'
    ],
    solutions: [
      'Long distance is dramatically easier when it has a **concrete expiration date and a clear shared plan** for month 18—uncertainty burns couples out faster than miles.',
      'Start training a trusted deputy/manager in your business *now* for the next 4 months anyway; whether you relocate later or visit for 3 weeks at a time, reducing single-point dependency on yourself gives you both options.',
      'Use "who gains more / loses more permanently" rather than 50/50 scorekeeping: grad school fellowships have strict admission windows, whereas an established business can often be structured for periodic visits.'
    ],
    replies: [
      'Having an exact return/reunite month on the calendar made 14 months of distance feel totally manageable.',
      'Training a site lead so I could travel 2 weeks every two months saved both my shop and my relationship.'
    ]
  },

  // ==================== ENTERTAINMENT ====================
  {
    id: 'ent-creator-burnout-gaming',
    category: 'Entertainment',
    interests: ['entertainment', 'gaming', 'video-creation'],
    titles: [
      'Stopped enjoying games and movies because every hobby feels like "content"',
      'Co-op / story games you can finish in 10–15 hours without 100-hour grind?',
      'Looking for smart sci-fi / mystery books & films that respect your time',
      'Organizing a casual weekend game/movie night for friends across 3 time zones'
    ],
    openers: [
      'Realized I have 40 unplayed titles and half-watched series sitting in my backlog, and I still end up doom-scrolling trailers instead of picking one.',
      'Everything modern feels engineered to stretch into 80 hours of daily quests or 6 padded seasons.',
      'Tried starting a weekly movie/co-op group with {teamSize} old friends {months} weeks ago, and picking something takes longer than watching it.',
      'Looking for tight, memorable picks and simple group-night rules.'
    ],
    contexts: [
      'Only have ~3–4 hours on weekends for pure fun.',
      'Prefer tight pacing, clever writing, or cooperative teamwork over endless grinding.',
      'Friends have mixed tastes—some love thrillers, others prefer light comedy or strategy.',
      'Want entertainment that feels refreshing rather than another checklist.'
    ],
    closings: [
      'How does your friend group pick movies/games in under 2 minutes without endless debate?',
      'Best tight 10-hour games or single-season miniseries you actually finished recently?',
      'Anyone else cured "choice paralysis" by limiting themselves to one pick at a time?',
      'Tips for keeping a remote watch-party fun and punctual?'
    ],
    solutions: [
      'Use **rotating dictator rule** for group nights: one person picks each week from a 3-item shortlist, zero veto voting allowed. Watching something imperfect together beats arguing over menus for 45 minutes.',
      'For backlog paralysis, hide everything except 2 items—one tight story game/book and one light comedy—and give yourself permission to drop anything after 45 minutes if it doesn’t hook you.',
      'Stick to tight single-season miniseries or indie titles under 12 hours; respecting your weekend time makes hobbies fun again.'
    ],
    replies: [
      '"Rotating dictator" saved our Friday watch party. Zero 40-minute Netflix scrolling.',
      'Dropping books/shows cleanly at 25% if I’m bored made me actually finish way more good ones.'
    ]
  },
  {
    id: 'ent-local-reading-club',
    category: 'Entertainment',
    interests: ['books', 'entertainment', 'communication'],
    allowLocationTag: true,
    titles: [
      'Starting a casual neighborhood book & coffee swap that does not feel like homework',
      'Why do book clubs turn into wine nights where nobody read past chapter 2?',
      'Best non-fiction & fiction reads that sparked actual debate in your group?',
      'Picking shorter books (under 250 pages) so busy people actually finish them'
    ],
    openers: [
      'Started a small reading meetup in {city} with {teamSize} friends {months} weeks ago, and attendance already dipped on our second 500-page pick.',
      'Nobody wants another assignment after a 45-hour workweek.',
      'At the same time, the nights when everyone actually finished the piece were the best conversations I have had all year.',
      'How do long-running reading groups keep things fun and low-pressure?'
    ],
    contexts: [
      'Mix of engineers, teachers, and founders with wildly different reading speeds.',
      'Meeting once a month on a Saturday morning over coffee works way better than late weeknights.',
      'Trying short essays, novellas, or audiobooks alongside full novels.',
      'Want new folks to feel welcome even if they only read half.'
    ],
    closings: [
      'Did switching to under-250-page books or 2 long-form essays per meetup boost completion?',
      'What 3 discussion prompts actually spark lively talk instead of awkward silence?',
      'Do you rotate hosts picking 2 options to vote on?',
      'How do you keep a monthly meetup alive past month 3?'
    ],
    solutions: [
      'Cap book length strictly under 240 pages—or do **"Short Story / Long Essay" nights** where everyone reads two 20-minute pieces. Completion jumps from 30% to 90%, and even busy people show up ready.',
      'Skip school-style "What did the author symbolize?" prompts. Ask: "Which character or choice annoyed you most, and what would you have done differently in their shoes?"',
      'Set the next meetup date *before* leaving the café so scheduling never dies in a group chat.'
    ],
    replies: [
      'Switching to novellas + 2 long essays kept our monthly coffee club alive for 2+ years now.',
      'Booking the next Saturday right at the table saved us from dead group chats.'
    ]
  },

  // ==================== GENERAL / CONNECTIONS / GROWTH ====================
  {
    id: 'gen-accountability-circle',
    category: 'General',
    interests: ['personal-development', 'communication', 'productivity'],
    allowLocationTag: true,
    poll: {
      question: 'What keeps you most consistent on a 30-day goal?',
      options: [
        'Daily 2-minute check-in with 1-2 peers',
        'Weekly Sunday reflection & score',
        'Public milestone commitment',
        'Simple habit tracker on paper'
      ]
    },
    titles: [
      'Looking for 2–3 peers doing a quiet 30-day focus sprint this month',
      'Why do big accountability groups go dead after day 6?',
      'Starting a tiny weekly check-in thread for builders and learners in {city}',
      'How do you track personal progress without obsessing over streaks?'
    ],
    openers: [
      'Every time I join a 200-person Discord for accountability, it floods with intros on Monday and goes silent by Friday.',
      'What actually works for me is a tiny 3-person check-in where you share one concrete target for the week and report honestly on Friday.',
      'Working on shipping a small side project and keeping my study hours steady over the next {months} weeks.',
      'Curious what check-in format other solo builders here found genuinely motivating.'
    ],
    contexts: [
      'Not looking for hype or daily motivational speeches—just honest "did I do the 4 hours I promised myself?"',
      'Helpful when peers are working on totally different fields so there is zero petty comparison.',
      'Missing a day should trigger a quick adjustment, not shame or quitting.',
      'Open to people across time zones as long as weekly check-ins happen consistently.'
    ],
    closings: [
      'What size and cadence made an accountability group actually last past month one?',
      'Anyone else prefer async Friday recaps over live weekly calls?',
      'What one rule keeps check-ins focused instead of turning into small talk?',
      'Drop your goal for this week if you want to compare notes on Friday!'
    ],
    solutions: [
      'Keep the group strictly at **3–4 people max** and use one boring template every Friday: (1) What I shipped this week, (2) What got in the way, (3) One target for next week. Any group larger than 5 loses personal ownership.',
      'Measure weekly hours or completed deliverables rather than brittle daily streaks—life happens on Tuesdays, and a weekly target lets you recover on Thursday without breaking the whole run.',
      'Pair up with people at a similar commitment level rather than similar topics; consistency is contagious.'
    ],
    replies: [
      'A 3-person Friday template has kept us going for 9 straight months now. Simple and zero pressure.',
      'Weekly deliverables > daily streaks for sure. One sick day used to derail my whole month.'
    ]
  },
  {
    id: 'gen-decision-paralysis',
    category: 'General',
    interests: ['personal-development', 'career', 'lifestyle'],
    titles: [
      'Overthinking a big move/job decision until the deadline almost decides for me',
      'Practical framework for choosing between a safe option and an uncertain leap?',
      'Pros-and-cons lists just reflect whichever mood I woke up in',
      'How do you test a big life change in small low-risk steps first?'
    ],
    openers: [
      'Been staring at the exact same two choices for {months} weeks and my pros/cons sheet has 30 rows that basically cancel each other out.',
      'Option A is predictable, comfortable, and slowly feeling too small. Option B is exciting, uncertain, and stretches my finances.',
      'The longer I stall, the more mental energy leaks into second-guessing.',
      'How do grounded people break deadlocks when spreadsheets stop helping?'
    ],
    contexts: [
      'Have enough savings for a modest runway, yet zero desire to be reckless.',
      'Asking friends gives mixed answers because half project their own risk tolerance onto me.',
      'Notice I keep researching minor details as a disguised form of procrastination.',
      'Need to give a firm answer in the next two weeks.'
    ],
    closings: [
      'What single question finally made a tough decision obvious for you?',
      'Is there a 2-week micro-test to try Option B before burning bridges with Option A?',
      'Regret minimization vs worst-case survival math — which actually calmed your nerves?',
      'How do you spot fear disguising itself as "being prudent"?'
    ],
    solutions: [
      'Run the **"2-way door + worst-case cost" check**: write down concretely what happens if Option B fails after 6 months—could you get a comparable Option A role again? Most career and city moves are reversible, even though they feel permanent.',
      'Run a 14-day pilot before deciding: spend 5 evenings actually doing the core work of Option B (shadowing someone, shipping one freelance deliverable, or budgeting on the lower pay) to replace imagination with real data.',
      'Ask: "If a close friend brought me this exact dilemma, what would I tell them in 30 seconds?" Distance cuts through emotional noise fast.'
    ],
    replies: [
      'Doing a 2-week micro-test showed me I actually hated the day-to-day of the "exciting" option—saved me from a massive leap.',
      'Writing down the concrete 6-month recovery plan made the risk look way smaller than it felt in my head.'
    ]
  }
];
