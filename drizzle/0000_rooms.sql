CREATE TABLE rooms (code TEXT PRIMARY KEY, revision INTEGER NOT NULL, open INTEGER NOT NULL, updated INTEGER NOT NULL, state TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX matchmaking ON rooms(open,updated);
--> statement-breakpoint
CREATE UNIQUE INDEX one_waiting_room ON rooms(open) WHERE open=1;
