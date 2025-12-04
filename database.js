const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'ortho_clinic.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Patients table
  db.run(`
    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL,
      contact TEXT NOT NULL,
      address TEXT,
      clinical_history TEXT,
      registration_date DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Clinic visits table
  db.run(`
    CREATE TABLE IF NOT EXISTS clinic_visits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id TEXT NOT NULL,
      visit_date DATE NOT NULL,
      clinic_type TEXT NOT NULL,
      case_type TEXT NOT NULL,
      clinical_history TEXT,
      diagnosis TEXT NOT NULL,
      treatment_so_far TEXT,
      treatment_plan TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
    )
  `);

  // Clinic schedule table
  db.run(`
    CREATE TABLE IF NOT EXISTS clinic_schedule (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day_of_week TEXT NOT NULL,
      clinic_type TEXT NOT NULL,
      description TEXT
    )
  `);

  // Medical files table (X-rays, investigations, reports)
  db.run(`
    CREATE TABLE IF NOT EXISTS medical_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id TEXT NOT NULL,
      visit_id INTEGER,
      file_type TEXT NOT NULL,
      file_name TEXT NOT NULL,
      original_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER,
      mime_type TEXT,
      description TEXT,
      upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id),
      FOREIGN KEY (visit_id) REFERENCES clinic_visits(id)
    )
  `);

  // Insert default clinic schedule
  db.run(`
    INSERT OR IGNORE INTO clinic_schedule (id, day_of_week, clinic_type, description)
    VALUES
      (1, 'Tuesday', 'Trauma/Fracture', 'Trauma and Fracture Clinic'),
      (2, 'Friday', 'Orthopaedic', 'Orthopaedic Clinic')
  `);
});

module.exports = db;
