# TODO

## Done

- Button that works like a stopwatch
- User can add a new button, same functionality as previous one
- Stopwatch timer is global
- Clicking the button opens the panel
- Title of the task is displayed as the button text
- Architecture: each button has its own internal timer, the global timer is the sum of all the timers
- Button timers have a list of start and end dates, when they were started and stopped respectively
- Buttons sum up the total time spent
- Containers for buttons and being able to move buttons between containers (containers represent the state of the task)
- Different color when the task is being worked on
- There is a global overview of all the buttons when they were started, stopped and the total time spent, per day
- Import & export functionality with JSON
- User can set the background
- Full on markdown support for the description, just like in Trello, with the images, links and lists and so on.
- Start the app with a single command: `trackify init`
- Style and restructure:
  - Columns styled like Trello, done
  - Tasks styled like Trello, done
  - Improve task panel, done
  - Tasks have a hover button which can start/stop the task, done
  - Improve settings panel, done
  - Match daily summary to the rest of the app, done
  - Markdown editor shenanigans, legit this bro `enableScroll={false}`
  - Details, done
  - Color palette, done
  - CSS gradient tryouts, done
- Improve the timing calculations, done
- Only 1 task can be started at a time, done
- Column name input stays focused when entering a column that already exists, done
- Fix the markdown editor.... again, done
- Save project to local database after every change, done
- Export project to a file, done
  - This file gets updated/written to every `x` minutes if the data is modified, or when user clicks Ctrl+S, done
  - Make a toast notification for save events, done
- On startup try to load from local database, done
  - If there is no data (because it was evicted by the browser), notify the user and remind them of the import functionality, done

## To Do

- Update readme

# Notes

- Brave users will have to enable the feature flag: brave://flags/#file-system-access-api
- To make it globally available, run `npm link`
