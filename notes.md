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

## To Do

- Style and restructure:
  - Columns styled like Trello, done
  - Tasks styled like Trello, done
  - Improve task panel, done
  - Tasks have a hover button which can start/stop the task, done
  - Improve settings panel, done
  - Match daily summary to the rest of the app, done
  - Markdown editor shenanigans, legit this bro `enableScroll={false}`
  - Details
    - TODO: When clicking the time moves a second behind for a short while; this is because we are constantly summing up the time of all the tasks... we would need a state for the timer and then propagate it... but it's too late for this now maaan
  - Color palette
  - CSS gradient tryouts

- Only 1 task can be started at a time
- When executing `trackify init` it should also try to autoload the todo.json
- In the todo.json, there should also be the name of the project
- Writing (and reading) from/into the JSON in the background, like saving a project.
- Could also try to choose a folder where we keep/link the todo.jsons, so that we have it all it one place. We could then also make a project picker, just like Trello.
