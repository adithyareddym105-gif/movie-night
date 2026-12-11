# Notes

## Lab 1 — Understanding the Next.js Project

1. **Where are `<html>` and `<body>` defined?**
   They are both in `app/layout.tsx`. This is the main layout that wraps all the pages in the application.

2. **Which file is responsible for the homepage (`/`)?**
   The homepage is created using `app/page.tsx`. Next.js automatically uses this file for the root URL.

3. **Where should we put static files?**
   Static files like images and icons go inside the `public/` folder. For example, `public/next.svg` can be accessed through `/next.svg`.

4. **What is the purpose of `tsconfig.json`?**
   It contains the TypeScript settings for the project. It also helps configure things like file paths and the compiler.

5. **What does `@/*` mean in imports?**
   It is a shortcut for importing files from the project root. For example, instead of writing a long relative path, I can use `@/lib/movies`.

6. **What does `layout.tsx` import from `next/font/google`?**
   It imports the Geist and Geist Mono fonts. Next.js downloads and serves these fonts with the application, so the browser doesn't need to request them directly from Google.

7. **What is the difference between `layout.tsx` and `page.tsx`?**
   A layout is shared between pages, so common elements stay the same when navigating. A page contains the actual content for a particular URL.

8. **Where would we add a navbar that appears on every page?**
   I would add it to `app/layout.tsx`, inside the body and above `{children}`, so it appears across the whole application.

9. **What is `globals.css` used for?**
   It contains the styles that apply across the application. It also imports Tailwind CSS and is loaded through the root layout.

10. **What is `AGENTS.md`?**
    It contains instructions for AI coding tools working on the project. It helps them follow the correct conventions, but the application itself does not depend on this file to run.

## Lab 2 — Server and Client Rendering

1. **Are the movie titles visible in the page source?**
   On `/movies`, yes. The movie data is loaded on the server, so the titles are already included in the HTML. On `/movies-client`, the initial page source only shows the loading message because the data is fetched later in the browser using `useEffect`.

2. **What happens if we build the project again tomorrow without changing anything?**
   The `/movies` page will get a new timestamp from the time of that build. After the build, the timestamp stays the same when we refresh the page because the content is already generated.

3. **When would `force-dynamic` be useful?**
   I would use it when a page needs to show fresh information every time someone visits it. For example, a page showing live stock availability or account-specific information.

4. **A classmate sees `[movies] rendered 6 movies` in the browser console and thinks the code runs in the browser. What would you explain?**
   I would explain that the log comes from the server, not the browser. We can check the terminal running Next.js to see it. The movie titles also appear in the page source, which shows that the server generated the HTML.

5. **Which version would you choose for a public movie catalogue that changes once a week?**
   I would choose the static server-rendered version. It loads quickly and doesn't need to fetch the same data on every visit. We can simply rebuild and redeploy the application whenever the movie list changes.

## Lab 3 — Navigation, Static Generation and Layouts

1. **NavLink uses `usePathname`, which is a Client Component feature. Why is `aria-current="true"` already visible in the page source?**

   Next.js can pre-render Client Components on the server to generate the initial HTML. This means the navigation links and their active state can already appear in the page source before the browser hydrates the component.

2. **Why does `generateStaticParams` return `String(movie.id)` instead of a number? Why does `/movies/42` return 404 without checking the page code?**

   Dynamic route parameters are strings because they come from the URL. `String(movie.id)` converts each numeric movie ID into a string. Also, `dynamicParams = false` tells Next.js to allow only the IDs returned by `generateStaticParams`. Since 42 is not in the generated list, Next.js returns a 404.

3. **Why does the Notes input persist between `/movies` and `/movies/2`, but disappear when visiting `/about`?**

   The Notes input is inside `app/movies/layout.tsx`, which is shared by the Movies page and its nested movie pages. Next.js keeps this layout mounted when navigating between those pages, so its state is preserved. When I navigate to `/about`, I leave the Movies section, so the nested layout is unmounted and its state is lost.

4. **In the production error test, where can we see the real error message, and why doesn't Next.js send it to the browser?**

   In development, the browser displays the detailed error message. In production, Next.js displays a generic error instead. The original error details are available in the server logs. This prevents sensitive internal information from being exposed to users.

5. **Why does the loading message appear for `/movies/2` in development but not with `npm start`, while it still appears for `/movies`?**

   In development, Next.js can show the loading UI while the page waits for its data. In production, `/movies/2` is statically generated during the build, so its HTML is already available and the loading UI is not needed. The `/movies` route uses `force-dynamic`, so it is rendered on demand and can still show the loading UI while its data loads.

## Lab 4, Part 1 — API Integration and Client Components

1. **Why did the build fail when the API was stopped?**
   The Next.js application fetches movie data from the external API during the build. When the API was stopped, the connection was refused (`ECONNREFUSED 127.0.0.1:4001`). Starting the API again allowed the build to succeed.

2. **Why did the API terminal show only 7 calls during the build?**
   There was one request to get the movie list and six requests to get individual movies. `generateMetadata` and the movie page both request the same movie. Next.js memoizes identical fetch requests during rendering, so the duplicate request is reused.

3. **What would happen if a secret API key were rendered in a Client Component?**
   The secret could appear in the generated HTML or browser-visible output and could be read by users. Secret API keys should remain on the server and must not be exposed through Client Components.

4. **Why can't we pass a normal function from a Server Component to a Client Component?**
   Functions cannot be serialized into the React Server Component payload. Props passed across the server-client boundary must be serializable, except for supported Server Actions.

5. **Why can't a Client Component import a module containing `server-only`?**
   The `server-only` package prevents server-only code from being included in the Client Component module graph. This protects server-side code and secrets from being exposed to the browser.

## Lab 4, Part 2 — Caching, Streaming and Client-Side Fetching

### Part E — Caching Strategies

1. **What caching strategy is used for `/movies`?**

   The `/movies` page uses Incremental Static Regeneration (ISR) with `revalidate: 10`. Next.js can serve the cached page and regenerate it in the background after the revalidation period.

2. **What caching strategy is used for `/movies/[id]`?**

   The movie detail pages use static generation (SSG). Their paths are generated using `generateStaticParams`, and their movie data uses `force-cache`.

3. **Why did the first build make 8 API calls?**

   After clearing the cache, the build made requests for the movie list and individual movie details. The total was 8 calls: two list requests and six detail requests.

4. **What happened when the build was repeated?**

   Cached data was reused, so the API received fewer requests. The movie list was requested again, but the six detail requests were not repeated.

5. **What happened when `force-dynamic` was temporarily added to `/movies`?**

   The route changed from static/ISR (`?`) to dynamic (`ƒ`). Removing `force-dynamic` and rebuilding restored ISR with a 10-second revalidation period.

### Part F — Streaming and Parallel Data Fetching

1. **What is the purpose of Suspense on the homepage?**

   Suspense allows the homepage shell to appear while the top movies and vote data are still loading. The fallback displays "Counting the votes..." until the data is ready.

2. **What were the measured timings?**

   - Sequential fetching: TTFB approximately 2.73 seconds; total approximately 2.73 seconds.
   - With Suspense: TTFB approximately 0.24 seconds; total approximately 2.81 seconds.
   - With Suspense and `Promise.all`: TTFB approximately 0.16 seconds; total approximately 1.67 seconds.

3. **Why did Suspense improve the response?**

   Suspense allowed the initial page shell and fallback to stream before the slower data-dependent component finished rendering. This reduced the time to first byte.

4. **Why did `Promise.all` improve performance?**

   The movies and votes are independent requests. `Promise.all` runs them concurrently instead of waiting for one request to finish before starting the other. This reduced the total response time.

### Part G — Client-Side Fetching

1. **How does `/movies-client` load its data?**

   It is a Client Component. It uses `useEffect` to fetch `/api/movies` directly from the browser and stores the returned movies in React state.

2. **How did I verify that the request came from the browser?**

   I opened `/movies-client` in the browser and checked the API terminal. It showed a GET request to `/api/movies` with the browser's Mozilla user agent.

3. **Why is the API URL visible in the JavaScript bundle?**

   The URL uses the `NEXT_PUBLIC_` environment variable prefix, so Next.js includes it in browser-side JavaScript. This is expected for a public API URL, but secrets must never use this prefix.

4. **What did the static bundle scan show?**

   The URL `http://127.0.0.1:4001/api/movies` was found in the generated client-side JavaScript bundle, confirming that the browser has the API endpoint.

5. **Why does `/movies` behave differently?**

   `/movies` uses server-side data fetching with ISR. Its generated HTML can be served without the browser making a direct request to the Movie API.

### Part H — API Outage Testing

1. **What happened when the API was stopped?**

   I tested all four routes while the API was offline:

   | Route | Result |
   |---|---|
   | `/movies` | Previously generated movie list remained available |
   | `/movies/2` | Previously generated movie details remained available |
   | `/` | Homepage shell and Suspense fallback appeared, followed by an error |
   | `/movies-client` | Loading message appeared, followed by the API error message |

2. **Why did `/movies` and `/movies/2` still work?**

   Their content had already been generated and cached. They did not need to fetch the API again for those requests.

3. **What happened when I ran `npm run build` with the API stopped?**

   The build failed while prerendering `/movies`. The error was `ECONNREFUSED 127.0.0.1:4001`, because the build needed to fetch movie data from the API.

4. **What happened after restarting the API?**

   I ran `npm run build` again. It completed successfully and generated all 13 static pages.

### Final Route Rendering Summary

| Route | Rendering strategy |
|---|---|
| `/` | Dynamic server rendering with Suspense streaming |
| `/movies` | ISR with 10-second revalidation |
| `/movies/[id]` | Static Site Generation (SSG) |
| `/movies-client` | Static page shell with client-side data fetching |
| `/about` | Static rendering |

## Lab 5 - Part 2: Votes and Reviews

1. **Why validate on the server?** Browser-side form limits can be bypassed. The API must validate every request independently. For example, sending a rating of 7 directly to the reviews API should return HTTP 422.

2. **Why use revalidatePath?** Movie detail pages are statically generated. After creating, updating, or deleting a review, `revalidatePath` invalidates the affected page so the next request can show updated data. `router.refresh()` refreshes the current client view but does not replace server-side cache invalidation.

3. **What changes when Prisma is introduced?** The data access layer in `lib/movies.ts` changes from reading and writing JSON files to querying the database. The API routes and UI should continue using the same data-layer functions, so most route and component code does not need to change.

## Lab 6 – PostgreSQL and Prisma

### Atomic vote increments
The vote operation uses Prisma's atomic increment instead of reading the current count, adding one, and writing it back. This prevents race conditions and lost updates when multiple requests arrive simultaneously.

### Fresh clone setup
To set up the project after cloning, start PostgreSQL with `docker compose up -d`, copy `.env.example` to `.env`, install dependencies with `npm ci`, apply migrations with `npx prisma migrate deploy`, seed the database with `npm run reset-data`, and start the application with `npm run build` followed by `npm start`. The local `.env` file must contain the PostgreSQL connection string and must never be committed.

