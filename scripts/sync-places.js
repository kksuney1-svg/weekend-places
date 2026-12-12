const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const dataFolder = join(__dirname, "..", "data");
const places = JSON.parse(readFileSync(join(dataFolder, "places.json"), "utf8"));

if (!Array.isArray(places.regions) || !Array.isArray(places.places)) {
  throw new TypeError("places.json must contain regions and places arrays.");
}

const localData = "// Generated from places.json by scripts/sync-places.js.\n"
  + "const localPlaces = " + JSON.stringify(places, null, 2) + ";\n";

writeFileSync(join(dataFolder, "places-local.js"), localData, "utf8");
