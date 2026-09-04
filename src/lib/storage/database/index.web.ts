import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'pnai_web_db';

type Row = Record<string, unknown>;

interface WebStore {
  profiles: Row[];
  prescriptions: Row[];
  lab_results: Row[];
  meal_logs: Row[];
  symptom_logs: Row[];
}

const emptyStore = (): WebStore => ({
  profiles: [],
  prescriptions: [],
  lab_results: [],
  meal_logs: [],
  symptom_logs: [],
});

class WebDatabase {
  private store: WebStore = emptyStore();
  private loaded = false;

  private async ensureLoaded() {
    if (this.loaded) return;
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    this.store = raw ? (JSON.parse(raw) as WebStore) : emptyStore();
    this.loaded = true;
  }

  private async persist() {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.store));
  }

  async execAsync(sql: string): Promise<void> {
    await this.ensureLoaded();
    const normalized = sql.replace(/\s+/g, ' ').trim().toUpperCase();

    if (normalized.includes('CREATE TABLE')) {
      return;
    }

    if (normalized.includes('DELETE FROM SYMPTOM_LOGS')) this.store.symptom_logs = [];
    if (normalized.includes('DELETE FROM MEAL_LOGS')) this.store.meal_logs = [];
    if (normalized.includes('DELETE FROM LAB_RESULTS')) this.store.lab_results = [];
    if (normalized.includes('DELETE FROM PRESCRIPTIONS')) this.store.prescriptions = [];
    if (normalized.includes('DELETE FROM PROFILES')) this.store.profiles = [];

    await this.persist();
  }

  async getFirstAsync<T>(sql: string, _params: unknown[] = []): Promise<T | null> {
    const rows = await this.getAllAsync<T>(sql, _params);
    return rows[0] ?? null;
  }

  async getAllAsync<T>(sql: string, params: unknown[] = []): Promise<T[]> {
    await this.ensureLoaded();
    const q = sql.replace(/\s+/g, ' ').trim();

    if (q.startsWith('SELECT * FROM profiles')) {
      return (this.store.profiles.slice(0, 1) as T[]) ?? [];
    }

    if (q.includes('FROM prescriptions WHERE profile_id = ?')) {
      return this.store.prescriptions.filter((r) => r.profile_id === params[0]) as T[];
    }

    if (q.includes('FROM lab_results WHERE profile_id = ?')) {
      return this.store.lab_results.filter((r) => r.profile_id === params[0]) as T[];
    }

    if (q.includes('FROM meal_logs WHERE profile_id = ?')) {
      return [...this.store.meal_logs]
        .filter((r) => r.profile_id === params[0])
        .sort((a, b) => String(b.logged_at).localeCompare(String(a.logged_at))) as T[];
    }

    if (q.includes('FROM symptom_logs WHERE profile_id = ?')) {
      return [...this.store.symptom_logs]
        .filter((r) => r.profile_id === params[0])
        .sort((a, b) => String(b.logged_at).localeCompare(String(a.logged_at))) as T[];
    }

    return [];
  }

  async runAsync(sql: string, params: unknown[] = []): Promise<void> {
    await this.ensureLoaded();
    const q = sql.replace(/\s+/g, ' ').trim();

    if (q.startsWith('UPDATE profiles SET')) {
      const id = params[params.length - 1];
      const idx = this.store.profiles.findIndex((r) => r.id === id);
      if (idx >= 0) {
        this.store.profiles[idx] = {
          ...this.store.profiles[idx],
          trimester: params[0],
          due_date: params[1],
          week_of_pregnancy: params[2],
          phase: params[3],
          capacity_level: params[4],
          dietary_restrictions: params[5],
          settings: params[6],
          updated_at: params[7],
        };
      }
    } else if (q.startsWith('INSERT INTO profiles')) {
      this.store.profiles.push({
        id: params[0],
        trimester: params[1],
        due_date: params[2],
        week_of_pregnancy: params[3],
        phase: params[4],
        capacity_level: params[5],
        dietary_restrictions: params[6],
        settings: params[7],
        created_at: params[8],
        updated_at: params[9],
      });
    } else if (q.startsWith('INSERT INTO prescriptions')) {
      this.store.prescriptions.push({
        id: params[0],
        profile_id: params[1],
        name: params[2],
        dosage: params[3],
        notes: params[4],
      });
    } else if (q.startsWith('INSERT INTO lab_results')) {
      this.store.lab_results.push({
        id: params[0],
        profile_id: params[1],
        name: params[2],
        value: params[3],
        unit: params[4],
        reference_range: params[5],
        date: params[6],
        plain_language_explanation: params[7],
      });
    } else if (q.startsWith('INSERT INTO meal_logs')) {
      this.store.meal_logs.push({
        id: params[0],
        profile_id: params[1],
        source: params[2],
        inferred_items: params[3],
        symptom_notes: params[4],
        emotional_tone: params[5],
        logged_at: params[6],
        meal_slot: params[7] ?? null,
        image_uri: params[8] ?? null,
        macros_json: params[9] ?? null,
        title: params[10] ?? null,
        recipe_id: params[11] ?? null,
        nutrients_json: params[12] ?? null,
      });
    } else if (q.startsWith('UPDATE meal_logs SET meal_slot = ?, logged_at')) {
      const id = params[7];
      const idx = this.store.meal_logs.findIndex((r) => r.id === id);
      if (idx >= 0) {
        this.store.meal_logs[idx] = {
          ...this.store.meal_logs[idx],
          meal_slot: params[0],
          logged_at: params[1],
          inferred_items: params[2],
          image_uri: params[3],
          macros_json: params[4],
          title: params[5],
          nutrients_json: params[6],
        };
      }
    } else if (q.startsWith('UPDATE meal_logs SET meal_slot')) {
      const id = params[1];
      const idx = this.store.meal_logs.findIndex((r) => r.id === id);
      if (idx >= 0) {
        this.store.meal_logs[idx] = {
          ...this.store.meal_logs[idx],
          meal_slot: params[0],
        };
      }
    } else if (q.startsWith('INSERT INTO symptom_logs')) {
      this.store.symptom_logs.push({
        id: params[0],
        profile_id: params[1],
        symptom: params[2],
        severity: params[3],
        logged_at: params[4],
      });
    } else if (q.startsWith('DELETE FROM symptom_logs WHERE id = ?')) {
      this.store.symptom_logs = this.store.symptom_logs.filter((r) => r.id !== params[0]);
    } else if (q.startsWith('DELETE FROM meal_logs WHERE id = ?')) {
      this.store.meal_logs = this.store.meal_logs.filter((r) => r.id !== params[0]);
    } else if (q.startsWith('DELETE FROM prescriptions WHERE profile_id = ?')) {
      this.store.prescriptions = this.store.prescriptions.filter((r) => r.profile_id !== params[0]);
    } else if (q.startsWith('DELETE FROM lab_results WHERE profile_id = ?')) {
      this.store.lab_results = this.store.lab_results.filter((r) => r.profile_id !== params[0]);
    }

    await this.persist();
  }
}

let dbInstance: WebDatabase | null = null;

export async function getDatabase(): Promise<WebDatabase> {
  if (!dbInstance) {
    dbInstance = new WebDatabase();
    await dbInstance.execAsync(`
      CREATE TABLE IF NOT EXISTS profiles (id TEXT PRIMARY KEY NOT NULL);
      CREATE TABLE IF NOT EXISTS prescriptions (id TEXT PRIMARY KEY NOT NULL);
      CREATE TABLE IF NOT EXISTS lab_results (id TEXT PRIMARY KEY NOT NULL);
      CREATE TABLE IF NOT EXISTS meal_logs (id TEXT PRIMARY KEY NOT NULL);
      CREATE TABLE IF NOT EXISTS symptom_logs (id TEXT PRIMARY KEY NOT NULL);
    `);
  }
  return dbInstance;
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

export type WebDatabaseType = WebDatabase;
