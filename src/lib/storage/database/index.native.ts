import * as SQLite from 'expo-sqlite';

const DB_NAME = 'pregnancy_nutrition.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
    await runMigrations(dbInstance);
  }
  return dbInstance;
}

async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY NOT NULL,
      trimester INTEGER NOT NULL DEFAULT 1,
      due_date TEXT,
      week_of_pregnancy INTEGER NOT NULL DEFAULT 8,
      phase TEXT NOT NULL DEFAULT 'pregnancy',
      capacity_level TEXT NOT NULL DEFAULT 'normal',
      dietary_restrictions TEXT NOT NULL DEFAULT '[]',
      settings TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS prescriptions (
      id TEXT PRIMARY KEY NOT NULL,
      profile_id TEXT NOT NULL,
      name TEXT NOT NULL,
      dosage TEXT,
      notes TEXT,
      FOREIGN KEY (profile_id) REFERENCES profiles(id)
    );

    CREATE TABLE IF NOT EXISTS lab_results (
      id TEXT PRIMARY KEY NOT NULL,
      profile_id TEXT NOT NULL,
      name TEXT NOT NULL,
      value TEXT NOT NULL,
      unit TEXT,
      reference_range TEXT,
      date TEXT,
      plain_language_explanation TEXT,
      FOREIGN KEY (profile_id) REFERENCES profiles(id)
    );

    CREATE TABLE IF NOT EXISTS meal_logs (
      id TEXT PRIMARY KEY NOT NULL,
      profile_id TEXT NOT NULL,
      source TEXT NOT NULL,
      inferred_items TEXT NOT NULL DEFAULT '[]',
      symptom_notes TEXT,
      emotional_tone TEXT,
      logged_at TEXT NOT NULL,
      meal_slot TEXT,
      image_uri TEXT,
      macros_json TEXT,
      title TEXT,
      FOREIGN KEY (profile_id) REFERENCES profiles(id)
    );

    CREATE TABLE IF NOT EXISTS symptom_logs (
      id TEXT PRIMARY KEY NOT NULL,
      profile_id TEXT NOT NULL,
      symptom TEXT NOT NULL,
      severity TEXT,
      logged_at TEXT NOT NULL,
      FOREIGN KEY (profile_id) REFERENCES profiles(id)
    );
  `);

  await ensureMealLogColumns(db);
}

async function ensureMealLogColumns(db: SQLite.SQLiteDatabase): Promise<void> {
  const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(meal_logs)');
  const names = new Set(columns.map((column) => column.name));
  if (!names.has('meal_slot')) {
    await db.execAsync('ALTER TABLE meal_logs ADD COLUMN meal_slot TEXT');
  }
  if (!names.has('image_uri')) {
    await db.execAsync('ALTER TABLE meal_logs ADD COLUMN image_uri TEXT');
  }
  if (!names.has('macros_json')) {
    await db.execAsync('ALTER TABLE meal_logs ADD COLUMN macros_json TEXT');
  }
  if (!names.has('title')) {
    await db.execAsync('ALTER TABLE meal_logs ADD COLUMN title TEXT');
  }
  if (!names.has('recipe_id')) {
    await db.execAsync('ALTER TABLE meal_logs ADD COLUMN recipe_id TEXT');
  }
  if (!names.has('nutrients_json')) {
    await db.execAsync('ALTER TABLE meal_logs ADD COLUMN nutrients_json TEXT');
  }
}

export async function resetDatabase(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync(`
    DELETE FROM symptom_logs;
    DELETE FROM meal_logs;
    DELETE FROM lab_results;
    DELETE FROM prescriptions;
    DELETE FROM profiles;
  `);
}
