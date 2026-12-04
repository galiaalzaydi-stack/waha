//
// Presence
//

//
// Local - sqlite3 engine
//
let KNEX_SQLITE_CLIENT = process.env.BASIQA_SQLITE_ENGINE;
if (KNEX_SQLITE_CLIENT != 'sqlite3' && KNEX_SQLITE_CLIENT != 'better-sqlite3') {
  KNEX_SQLITE_CLIENT = 'sqlite3';
}
export { KNEX_SQLITE_CLIENT };

//
// Client config
//
export const BASIQA_CLIENT_DEVICE_NAME =
  process.env.BASIQA_CLIENT_DEVICE_NAME || null;
export const BASIQA_CLIENT_BROWSER_NAME =
  process.env.BASIQA_CLIENT_BROWSER_NAME || null;
