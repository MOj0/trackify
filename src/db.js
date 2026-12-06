import Dexie from "dexie";

export const db = new Dexie("TrackifyDB");

db.version(1).stores({
    appState: "key"
});