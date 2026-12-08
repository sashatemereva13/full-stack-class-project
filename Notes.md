## Lab 1

#### In which file are the <html> and <body> tags?

it's in the app/layout.tsx

#### Which file renders the page at /?

the app/page.tsx

#### Which folder is for images and other static files, and how do you reference them?

public/

#### What is tsconfig.json doing in your project?

details the typescript compiler dev dependency

#### What does @/\* mean in tsconfig.json? Write an import that uses it.

it's an import alias for the project root. lets to avoid long relative paths.
import {getMovies} from "@/lib/movies"

#### What does app/layout.tsx import from next/font/google, and what does Next.js do with it at build time?

Geist, Geist_Mono.
uses them to load the fonts.
at build time, nextJS downloads and hosts fonts so no need to fetch from google.

#### What’s the difference between layout.tsx and page.tsx?

page.tsx defines the content for a specific route like /.
layout.tsx wraps pages in its folder and its subfolders.

#### Where would you put a navbar that appears on every page?

in layout.tsc since the root layout wraps every page.

#### What is globals.css for, and where is it imported?

contains global styles accross the app. it's imported in layout.tsx.

#### What is AGENTS.md, and does your app need it to run?

gives Ai conding agents guidance about the project.

## Lab 2

#### In the page source, are the movie titles present for /movies? For /movies-client? Why?

yes for /movies - it is rendered on the server so movie titles are included in HTML.
no for /movies-client - useEffect fetches the movie data in the browser after the page loads.

#### Without the force-dynamic line of Part E, you run npm run build again tomorrow, then npm start, without changing anything else. What does the "Rendered at" timestamp of /movies show, and why?

it shows the time of the tomorrow's build.
without force-dynamic, /movies is prerendered during npm run build so npm start serves that HTML and timestamp. each new build = new timestamp.

#### Part E made every request to /movies about one second slower. Give one situation where force-dynamic is still the right choice, and explain why.

when the page absolutely must show fresh, request-specific data, such as banking app showing current account balance.

#### A classmate sees [movies] rendered 6 movies in the browser console and says: "So this code runs in the browser." What do you answer, and how can you prove it?

that log isn't a total proof.
in development, nextJS may show a copy of Server Component logs in the browser console for debugging.
it's possible to check the terminal running npm run dev, where the server prints the message.
alternatively, we could disable JS and reload /movies - if a movie list is visible then it was rendered on the sever.

#### Which version would you choose for a public movie catalogue that changes once a week, and why?

perhaps, a statically rendered /movies page would be my preference.
a weekly catalog wouldn't need fresh data on eeeevery request.... so rebuilding after updates serves fast pages without making each visitor wait for the one-second fetch.

## Lab 3

#### NavLink uses usePathname, a hook that only works in Client Components. Yet the page source of /movies/2 already contains aria-current="true" on the Movies link. How is this possible?

NavLink is a Client Component (CC). NextJS can very well render CCs on the server for the initial page load, and only then hydrate them in the browser. During the render, the path name is /movies/2 indeed, so the link gets the aria current attribute in the HTML sent to the browser. Yes, the hook needs a CC but that doesn't imply that initial render only happens in the browser.

#### Why does generateStaticParams return String(movie.id) and not movie.id? And why does /movies/42 give a 404 in Part C without running the code of the page?

Route params come from URL segments, so the generateStaticParams returns strings. the is is the string and getMovie expects a string, so string(movie.id) gives the generated param the type it expects. while with dynamicParams = false, nextJS wants only IDs listed by the generateStaticParams soo "42" isn't listed and NextJS returns 404.

#### In Part D, why is the note kept between /movies and /movies/2, and lost when you go through /about?

if the layout stays mounted, the note survives navigation. layout.tsx in this case wraps both movies and movies/2, so the page beneath the layout changes but the input and state are preserved.

#### In Part E, step 4, where is the real message of the error, and why does Next.js not send it to the browser?

in prod, nextJS would hide the original error and send a generic one - that's toprevent sensitive data from leaking out.

#### Under npm run dev, "Loading the movies..." appears when you open /movies/2. Under npm start it does not, but it still appears on /movies. Why?

it depends on whether nextJS has to wait for server data. in development, /movies/2 runs the page's data lookup which waits a second. in prod, /movies/2 is pre-rendered from generateStaticParams, so the ready page can be served immediately. while /movies is force-dynamic, so its data lookup runs on each request even under npm start.

## Lab 4 part 1

#### After npm run build with the API running, the terminal of the API shows 7 calls. Which calls are they? generateMetadata and the page of a movie both call getMovie: why does the API receive only one call for each movie?

```bash
Movie API on http://127.0.0.1:4001/api/movies
08:20:34  #1  GET /api/movies  (user agent: node)
08:20:36  #2  GET /api/movies/1  (user agent: node)
08:20:36  #3  GET /api/movies/3  (user agent: node)
08:20:36  #4  GET /api/movies/2  (user agent: node)
08:20:37  #5  GET /api/movies/4  (user agent: node)
08:20:37  #6  GET /api/movies/6  (user agent: node)
08:20:37  #7  GET /api/movies/5  (user agent: node)
```

the metadata function and page bpth call getMovie(id), but nextJS memorises identical fetch requests during a render/build. Both calls use the same URL and options, so they share one request per movie.

#### In break 3, where did the value of MOVIES_API_KEY end up, who can read it, and where should the key be used instead?

the value of MOVIES_API_KEY is rendered into the prerendered movie page HTML, which isn't in the growse JS, but anyone who receives that HTML can read it- visitors can just view source. a secret should never be rendered into the page like that.

#### Explain in your own words why Next.js refuses a function as a prop (break 1) and a server-only import in a Client Component (break 2).

a function passed from the server component to a client component is executable behaviour and nextJS cant serialise a functoin into data. so instead it shall be passed as strings or numbers.
a server-only import marks code that must stay on the server because it uses secrets. a client component code is sent to and run in the browser so importing that module would cross a boundary.

## Lab 4 part 2

| Page           | `fetch` option             | Build output you expect                              | Real build output                                                                               |
| -------------- | -------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `/movies`      | `next: { revalidate: 10 }` | ISR: prerendered, then revalidated after 10 seconds. | Not captured: `next build` stops in Tailwind/Turbopack CSS processing before the route summary. |
| `/movies/[id]` | `cache: "force-cache"`     | SSG: one page per ID from `generateStaticParams`.    | Not captured: same build failure, before the route summary.                                     |

Each page's rendering strategy: `/` is SSR with streamed vote results (the shell can arrive before the slow data); `/about` is SSG because its content is fixed; `/movies` is ISR because the catalogue can be prerendered and refreshed every 10 seconds; `/movies/[id]` is SSG for the known movie IDs because the details are cached at build time; `/movies-client` is CSR because its `useEffect` fetches after the browser loads the page.

After `rm -rf .next/cache`, the expected eight build-time API calls are `GET /api/movies` for `/movies` ISR; `GET /api/movies` for `generateStaticParams`; and `GET /api/movies/1` through `/api/movies/6` for the six movie pages. For each ID, `generateMetadata` and the page use the same URL and `force-cache` options, so the fetch is reused. This workspace's build currently fails before collecting these calls due to `@tailwindcss/turbopack` requiring ESM `magic-string` from CommonJS.

Adding `<Suspense>` improves the first byte/first visible response: Next.js can send the home-page shell and fallback before the slow top-movies data is ready, but the complete page still takes about 2.5 seconds. Using `Promise.all` improves total time as well: the independent 1-second movie request and 1.5-second vote request run together, so the data section completes in about 1.5 seconds instead of 2.5; with Suspense, the first byte remains fast too.

For Part H, with the API stopped under `npm start`: `/movies` fails because ISR refresh is required after its 10-second revalidation window; `/movies/2` still shows its generated page because cached SSG output is served without a live API call; `/` shows its streamed shell/fallback but the top-vote section errors because its data is uncached; `/movies-client` shows the API error message because its browser fetch cannot connect.

### Lab 4 part 2: API stopped while `npm start` is running

| Page             | What you see                                                                                                | Why, with the strategy of the page                                                                                                                                                         |
| ---------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/movies`        | The cached catalogue is served while fresh; after its 10-second revalidation period, refresh needs the API. | ISR serves the last generated page and revalidates after 10 seconds. If the API is still down when revalidation is attempted, Next.js keeps serving stale content while the refresh fails. |
| `/movies/2`      | The movie page still loads with its movie details.                                                          | The route was statically generated at build time with cached movie data, so serving it does not need to contact the API.                                                                   |
| `/`              | The home page loads, but the top movies section cannot show vote results (it may show an error).            | The home page is rendered with a streamed `TopMovies` section that fetches vote data at request time; that request fails when the API is stopped.                                          |
| `/movies-client` | “The movies could not be loaded. Is the Movie API running?”                                                 | This page fetches from the API in the browser after it loads, so the browser request fails when the API is stopped.                                                                        |

## Lab 5 part 1

#### Why does `/api/movies/abc` answer 400, while `/api/movies/99` answers 404? What does that tell the client?

`abc` is not a valid positive whole-number ID, so the request is malformed and gets 400 Bad Request. `99` is a valid ID format, but no movie has that ID, so it gets 404 Not Found. The client can tell whether it should correct its request or handle a missing resource.

#### Why does `TopMovies` call `getVotes()` from `lib/` instead of fetching `http://localhost:3000/api/votes`?

`TopMovies` is a Server Component, so it can call the server-only data function directly. That avoids making an HTTP request from the Next.js server back to itself and avoids hard-coding a host or port; the API route is useful for external or browser clients that need HTTP access.

#### Why does `/movies-client` no longer need `NEXT_PUBLIC_MOVIES_API_URL` or CORS, and what does `curl -i -X POST http://localhost:3000/api/movies` answer?

The browser now requests the relative same-origin URL `/api/movies`, which Next.js handles, so there is no cross-origin request and no separate API host exposed to the browser. The POST gets `405 Method Not Allowed` because the route exports a `GET` handler only; the framework rejects unsupported methods.

## Lab 5, part 2

#### The review form only sends a rating from 1 to 5. Why does the API validate it too? Give a command that sends 7 without the form.

Clients can bypass the form and send any request, so the server must validate every field before writing data. For example, `curl -i -X POST -H "Content-Type: application/json" -d '{"author":"Sam","rating":7,"text":"A sufficiently long review."}' http://localhost:3000/api/movies/2/reviews` sends a rating of 7 directly and should receive 422.

#### `/movies/2` is static. What happens to a new review without `revalidatePath`, and what does `router.refresh()` do and not do?

Without `revalidatePath`, the review is written to `data/reviews.json`, but the static page can keep serving its cached version without that review. `router.refresh()` requests a fresh server-rendered payload for the current route and updates the page without a full reload; it does not invalidate the server's cached static page by itself, so the write handler must call `revalidatePath` first.

#### In session 9, Prisma replaces `data/*.json`. Which files change, and which do not?

The data access implementation in `lib/movies.ts` changes to use Prisma instead of reading and writing JSON files, with the Prisma schema/client setup added as needed. The route handlers, pages, and components can keep calling the same functions from `lib/movies.ts`, so their files do not need to change.

## Lab 6

### Why does addVote not read the count, add one, then write it?

It uses Prisma's upsert with an atomic increment in lib/movies.ts.
If there is already a vote row for that movie, the DB increments its count. If there isn't, it creates one with count 1, which avoids two or more requests arriving together and reading stale data.

#### After git clone on a new computer, which commands create the database and fill it, and in which order?

```bash
cp .env.example .env #copy
docker compose up -d db # start postgres
npm install # installs dependencies
npm run db:migrate #creates tables
npm run reset-data #inserts movies
npm run dev
```
