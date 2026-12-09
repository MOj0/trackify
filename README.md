# Trackify

This is a free version of [Trello](https://trello.com/) and [Clockify](https://app.clockify.me/) platforms for project management.

# How to run

In order to run the project locally - currently the only supported way of running the project, execute the following commands:

- `npm install`
- `npm run dev`

## Add to path

In order to add the app to the path and make it available globally, execute `npm link`.
This will add a script in `nodejs/bin` to run a local server, wherever `nodejs` is installed on your system.
The full path of `nodejs/bin` directory should of course be in the environment path, in order for the script to work.
Note that it currently only works on Windows.
In order to make it work on Linux, you have to modify the first line (she-bang) in the `bin/trackify.cjs` file to something that will work on Linux.

You can then execute `trackify init` from anywhere.

# Usage

App starts of with a template of the following containers/statuses `To Do`, `In Progress` and `Done`.
You can change these however you like and add new ones or even delete them.
The app stores the changes along with the data (tasks) in the local database (DB) of the browser.

## Syncing with local files

However, the browser can decide to evict the data if need be.
In order to work around that you can save (export) the project to a file under settings.
Later on you can sync (import) the project from the file.
When syncing with a local file, the data will also be stored in the file, as well as the local DB.

### Brave users have to enable the feature flag

In order to sync the project with local files, Brave users will have to enable the file system access API flag under: brave://flags/#file-system-access-api.

### Persisting the data in the local DB is not guaranteed

There is functionality to [persist](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist) the data in the local DB.
However, Chrome based browsers automatically determine if the data should be persisted or not, without prompting the user.
So generally, there is no way to guarantee persistence of data on local DB, therefore it should only be relied upon as a cache.
