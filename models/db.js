// models/db.js
// Lightweight persistence layer for Adinexis using sql.js (WASM SQLite).
// Chosen specifically because it needs NO native compilation step, which
// makes this app deployable on any free Node host (Render, Railway, Cyclic,
// Replit, etc.) without build failures.
//
// The DB is loaded into memory on boot and flushed to disk (data/adinexis.sqlite)
// after every write, so leads survive restarts/deploys as long as the disk
// (or a mounted volume) persists. For a small consultancy capturing a handful
// of leads per week, this is more than sufficient. If/when Adinexis outgrows
// this, the upgrade path is to point DATABASE_URL at Postgres (e.g. on
// Railway/Supabase) — the query functions below are isolated in this one
// file specifically so that swap is contained.

const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'adinexis.sqlite');

let SQL = null;
let db = null;

function persist() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_FILE, Buffer.from(data));
}

async function init() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

  SQL = await initSqlJs({});

  if (fs.existsSync(DB_FILE)) {
    const fileBuffer = fs.readFileSync(DB_FILE);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      company TEXT,
      service TEXT,
      message TEXT,
      source TEXT DEFAULT 'website',
      status TEXT DEFAULT 'new',
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS roi_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hours_per_week REAL,
      hourly_cost REAL,
      task_description TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  persist();
  console.log('[db] Initialized. Lead count:', countLeads());
}

function run(sql, params = []) {
  db.run(sql, params);
  persist();
}

function get(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  let result = null;
  if (stmt.step()) result = stmt.getAsObject();
  stmt.free();
  return result;
}

function all(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

function insertLead({ name, phone, email, company, service, message, source }) {
  db.run(
    `INSERT INTO leads (name, phone, email, company, service, message, source)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, phone, email || '', company || '', service || '', message || '', source || 'website']
  );
  const row = get('SELECT last_insert_rowid() as id');
  persist();
  return row ? row.id : null;
}

function listLeads() {
  return all('SELECT * FROM leads ORDER BY id DESC');
}

function countLeads() {
  const row = get('SELECT COUNT(*) as c FROM leads');
  return row ? row.c : 0;
}

function updateLeadStatus(id, status) {
  run('UPDATE leads SET status = ? WHERE id = ?', [status, id]);
}

function insertRoiSubmission({ hoursPerWeek, hourlyCost, taskDescription }) {
  run(
    `INSERT INTO roi_submissions (hours_per_week, hourly_cost, task_description) VALUES (?, ?, ?)`,
    [hoursPerWeek, hourlyCost, taskDescription || '']
  );
}

module.exports = {
  init,
  insertLead,
  listLeads,
  countLeads,
  updateLeadStatus,
  insertRoiSubmission,
};
