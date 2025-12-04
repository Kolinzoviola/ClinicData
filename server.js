const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const fileType = req.body.file_type || 'reports';
    const uploadPath = path.join(__dirname, 'uploads', fileType);

    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|dicom|dcm/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only images, PDFs, and medical files (DICOM) are allowed'));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Get all patients
app.get('/api/patients', (req, res) => {
  db.all('SELECT * FROM patients ORDER BY registration_date DESC', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ patients: rows });
  });
});

// Get patient by ID
app.get('/api/patients/:patientId', (req, res) => {
  const { patientId } = req.params;
  db.get('SELECT * FROM patients WHERE patient_id = ?', [patientId], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }
    res.json({ patient: row });
  });
});

// Add new patient
app.post('/api/patients', (req, res) => {
  const { patient_id, name, age, gender, contact, address, clinical_history } = req.body;

  if (!patient_id || !name || !age || !gender || !contact) {
    res.status(400).json({ error: 'Missing required fields' });
    return;
  }

  db.run(
    'INSERT INTO patients (patient_id, name, age, gender, contact, address, clinical_history) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [patient_id, name, age, gender, contact, address, clinical_history],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, patient_id });
    }
  );
});

// Get all clinic visits
app.get('/api/visits', (req, res) => {
  const { clinic_type, case_type, date } = req.query;
  let query = `
    SELECT cv.*, p.name, p.age, p.gender, p.contact
    FROM clinic_visits cv
    JOIN patients p ON cv.patient_id = p.patient_id
    WHERE 1=1
  `;
  const params = [];

  if (clinic_type) {
    query += ' AND cv.clinic_type = ?';
    params.push(clinic_type);
  }
  if (case_type) {
    query += ' AND cv.case_type = ?';
    params.push(case_type);
  }
  if (date) {
    query += ' AND cv.visit_date = ?';
    params.push(date);
  }

  query += ' ORDER BY cv.visit_date DESC, cv.created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ visits: rows });
  });
});

// Get visits for a specific patient
app.get('/api/patients/:patientId/visits', (req, res) => {
  const { patientId } = req.params;
  db.all(
    'SELECT * FROM clinic_visits WHERE patient_id = ? ORDER BY visit_date DESC',
    [patientId],
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ visits: rows });
    }
  );
});

// Add new clinic visit
app.post('/api/visits', (req, res) => {
  const { patient_id, visit_date, clinic_type, case_type, clinical_history, diagnosis, treatment_so_far, treatment_plan, notes } = req.body;

  if (!patient_id || !visit_date || !clinic_type || !case_type || !diagnosis) {
    res.status(400).json({ error: 'Missing required fields' });
    return;
  }

  db.run(
    `INSERT INTO clinic_visits (patient_id, visit_date, clinic_type, case_type, clinical_history, diagnosis, treatment_so_far, treatment_plan, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [patient_id, visit_date, clinic_type, case_type, clinical_history, diagnosis, treatment_so_far, treatment_plan, notes],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID });
    }
  );
});

// Get clinic schedule
app.get('/api/schedule', (req, res) => {
  db.all('SELECT * FROM clinic_schedule', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ schedule: rows });
  });
});

// Get statistics
app.get('/api/statistics', (req, res) => {
  const stats = {};

  db.get('SELECT COUNT(*) as total FROM patients', [], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    stats.totalPatients = row.total;

    db.get('SELECT COUNT(*) as total FROM clinic_visits', [], (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      stats.totalVisits = row.total;

      db.get('SELECT COUNT(*) as total FROM clinic_visits WHERE case_type = "New"', [], (err, row) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        stats.newCases = row.total;

        db.get('SELECT COUNT(*) as total FROM clinic_visits WHERE case_type = "Old"', [], (err, row) => {
          if (err) {
            res.status(500).json({ error: err.message });
            return;
          }
          stats.oldCases = row.total;

          res.json(stats);
        });
      });
    });
  });
});

// Upload medical file (X-ray, investigation, report)
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded' });
    return;
  }

  const { patient_id, visit_id, file_type, description } = req.body;

  if (!patient_id || !file_type) {
    res.status(400).json({ error: 'Missing required fields (patient_id, file_type)' });
    return;
  }

  const fileData = {
    patient_id,
    visit_id: visit_id || null,
    file_type,
    file_name: req.file.filename,
    original_name: req.file.originalname,
    file_path: req.file.path.replace(/\\/g, '/'),
    file_size: req.file.size,
    mime_type: req.file.mimetype,
    description: description || ''
  };

  db.run(
    `INSERT INTO medical_files (patient_id, visit_id, file_type, file_name, original_name, file_path, file_size, mime_type, description)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [fileData.patient_id, fileData.visit_id, fileData.file_type, fileData.file_name, fileData.original_name, fileData.file_path, fileData.file_size, fileData.mime_type, fileData.description],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        id: this.lastID,
        message: 'File uploaded successfully',
        file: fileData
      });
    }
  );
});

// Get all files for a patient
app.get('/api/patients/:patientId/files', (req, res) => {
  const { patientId } = req.params;
  const { file_type } = req.query;

  let query = 'SELECT * FROM medical_files WHERE patient_id = ?';
  let params = [patientId];

  if (file_type) {
    query += ' AND file_type = ?';
    params.push(file_type);
  }

  query += ' ORDER BY upload_date DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ files: rows });
  });
});

// Get all files for a visit
app.get('/api/visits/:visitId/files', (req, res) => {
  const { visitId } = req.params;
  db.all(
    'SELECT * FROM medical_files WHERE visit_id = ? ORDER BY upload_date DESC',
    [visitId],
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ files: rows });
    }
  );
});

// Delete a file
app.delete('/api/files/:fileId', (req, res) => {
  const { fileId } = req.params;

  db.get('SELECT * FROM medical_files WHERE id = ?', [fileId], (err, file) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!file) {
      res.status(404).json({ error: 'File not found' });
      return;
    }

    // Delete file from filesystem
    fs.unlink(file.file_path, (unlinkErr) => {
      if (unlinkErr) {
        console.error('Error deleting file from disk:', unlinkErr);
      }

      // Delete from database
      db.run('DELETE FROM medical_files WHERE id = ?', [fileId], (deleteErr) => {
        if (deleteErr) {
          res.status(500).json({ error: deleteErr.message });
          return;
        }
        res.json({ message: 'File deleted successfully' });
      });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
