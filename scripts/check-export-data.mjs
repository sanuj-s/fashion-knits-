import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const filePath = resolve(process.env.EXPORT_DATA_PATH ?? 'data/export-data.json');
const errors = [];
let data;

try {
  data = JSON.parse(await readFile(filePath, 'utf8'));
} catch (error) {
  console.error(`Could not read ${filePath}: ${error.message}`);
  process.exit(1);
}

const countries = data.countries ?? {};
const lanes = data.lanes ?? {};

function checkPoint(point, label) {
  if (!point || !Number.isFinite(point.lat) || !Number.isFinite(point.lon)) {
    errors.push(`${label} must include numeric latitude and longitude.`);
    return;
  }
  if (point.lat < -90 || point.lat > 90) errors.push(`${label} latitude is out of range: ${point.lat}.`);
  if (point.lon < -180 || point.lon > 180) errors.push(`${label} longitude is out of range: ${point.lon}.`);
}

function checkDays(days, label) {
  if (!Array.isArray(days) || days.length !== 2 || !days.every(Number.isFinite)
    || days[0] < 0 || days[1] < days[0]) {
    errors.push(`${label} must be a valid two-value day range.`);
  }
}

for (const [iso2, country] of Object.entries(countries)) {
  if (!/^[A-Z]{2}$/.test(iso2)) errors.push(`Country key ${iso2} is not an ISO 3166-1 alpha-2 code.`);

  if (country.status === 'open') {
    if (!country.lane) errors.push(`${iso2} is open but has no lane.`);
    if (!country.seaGateway) errors.push(`${iso2} is open but has no seaGateway.`);
    if (!country.airport) errors.push(`${iso2} is open but has no airport.`);
  }

  if (country.lane && !lanes[country.lane]) errors.push(`${iso2} references missing lane ${country.lane}.`);
  if (country.lane && lanes[country.lane]) {
    checkDays(lanes[country.lane].sea?.days, `Lane ${country.lane} sea.days`);
    checkDays(lanes[country.lane].air?.days, `Lane ${country.lane} air.days`);
  }
  if (country.seaGateway) checkPoint(country.seaGateway, `${iso2} seaGateway`);
  if (country.airport) checkPoint(country.airport, `${iso2} airport (${country.airport.iata ?? 'no IATA'})`);
}

for (const [laneId, lane] of Object.entries(lanes)) {
  checkDays(lane.sea?.days, `Lane ${laneId} sea.days`);
  checkDays(lane.air?.days, `Lane ${laneId} air.days`);
}

checkPoint(data.global?.origin, 'global.origin');

if (errors.length) {
  console.error(`Export data validation failed with ${errors.length} issue${errors.length === 1 ? '' : 's'}:`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

const openCount = Object.values(countries).filter((country) => country.status === 'open').length;
console.log(`Export data validation passed: ${Object.keys(countries).length} countries, ${openCount} open, ${Object.keys(lanes).length} lanes.`);
