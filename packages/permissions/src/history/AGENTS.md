# Review history

- Commands and answers are stored verbatim and may contain secrets. Store no keys, questions, thresholds, or user and session identity.
- Open the database file only through SQLite. Closing it any other way drops the locks this process holds.
- History trouble leaves the review unchanged, and the next write recovers from a crash, a full disk, or an update by itself.
- The smokes expect exactly one row per review. Treat a missing row as a bug in the store.
