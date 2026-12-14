prepared a clearly defined plan with 16 phases and 101 tasks. 

in phase 2, tried to add a soft delete feature. 
I couldnt modify the existing tasks, but after several prompts, 
the agent eventually added those features outside the task executions. 
I manually verified it. 

ran all the rest api development tasks. 
server will validate all requests, handle invalid or missing ids, and centralize error handling. 
added search, filter and sort functionality for query support. 
database backed analytics such as total tasks, status based counts, overdue tasks, etc. 
codezero wouldnt run npm install, reasoning it wasnt mentioned specifically in the plan. 
ran manually, found 2 security issues. 
ignore them for now, as this project is for demonstration purpose. 

manually tested server and database using thunder client plugin. 
validated all base CRUD operations work. 
soft delete logic works. 
tested dashboard analytics, works. 

added frontend foundations, with vite and tailwind. 
created a commit with backend logic and basic frontend structure. 

added axios for http requests and port forwarding for api services. 
added loading screens and error messages. 
Tested the app by launching both client and server manually. Adding tasks from browser worked. 

Reusable components such as logos and UI elements created in client/src/components. 
Basic QoL frontend improvements. 
Dashboard as the frontpage setup. 
Loading screen for dashboard. 
Searching, filtering, sorting and grouping functions. 

Visual refinements such as navigation side bar, spacing adjustments, mobile-friendly layout. 
More refinements for filtering, sorting and grouping menus. 
Color standardization asked but not much change was observed. 

Keyboard Tab-key focus added. 

The tasks page was tested manually for possible bugs. 
Everything was working fine. 
Disconnected the server and checked the response of page. 
Errors are handled but some suggestions displayed are too vague, such as try after server responds. 
No bugs detected when manually validated. 

Encountered problem with codex being able to run "npm run build --workspace client"
Troubleshooted it to find esbuild config bundling causing the problem. 
Used configLoader runner instead, which solved the problem. 


Through codezero recommendations: 
Added six automated tests covering task creation, validation, filtering/sorting, trash isolation, 
restore behavior, and model defaults/enums. 
Added tests for reading, updating, soft deletion, permanent deletion, and both pending/completed status transitions.
Added tests for invalid IDs, invalid filters/date/sort values, and missing resources across task retrieval, 
updates, deletion, restoration, and permanent deletion. 
Added tests for default createdAt sorting and priority sorting in both ascending and descending order. 
Existing due-date sorting coverage remains intact. 
Added analytics edge-case tests for empty datasets, zero counts, active-task filtering, recent-task limits, 
and ignoring unknown priority buckets. 

All tests ran with 0 failed. 

Tool limit reached — this organisation has used its Code0 allowance. 







