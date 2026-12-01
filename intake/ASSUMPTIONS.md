# Assumptions log

Append-only. One row per unanswered or ambiguous intake item. Never edit or delete a row;
change only the Status cell, and add a new row to supersede an assumption.

Rule: any assumption rated high-risk blocks the oracle lock until the owner confirms it.
The rest ship as assumed and are listed in the release note.

| ID | Question # | Assumption | Why this default | Risk if wrong | Affects (scenario IDs) | Status |
|----|-----------|------------|------------------|---------------|------------------------|--------|
| A-000 EXAMPLE | 6 | Edits persist per user in the database, not per browser | Spec says "saved estimates" | Rework of store layer (high) | EST-04, EST-07 | open / confirmed by <owner> <date> / overturned |
