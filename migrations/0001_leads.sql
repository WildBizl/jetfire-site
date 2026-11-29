-- Project requests from the website form.
-- status moves new -> quoted -> won -> done (or lost).
CREATE TABLE IF NOT EXISTS leads (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  name         TEXT    NOT NULL,
  email        TEXT    NOT NULL,
  phone        TEXT,
  business     TEXT,
  project_type TEXT    NOT NULL,
  features     TEXT,
  budget       TEXT,
  timeline     TEXT,
  idea         TEXT,
  source_page  TEXT,
  status       TEXT    NOT NULL DEFAULT 'new',
  notified     INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS leads_created_at ON leads (created_at);
CREATE INDEX IF NOT EXISTS leads_status ON leads (status);
