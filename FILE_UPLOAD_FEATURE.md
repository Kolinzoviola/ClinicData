# File Upload Feature - X-Rays and Investigations

## Overview

The Orthopaedic Clinic Database now supports uploading, viewing, and managing medical files including X-rays, investigation reports, and other medical documents.

## Features

### File Types Supported
1. **X-Rays**: Upload X-ray images and scans
2. **Investigation/Lab Reports**: Upload lab results, blood tests, MRI reports, etc.
3. **Medical Reports**: Upload doctor reports, prescriptions, and other documents

### Supported File Formats
- **Images**: JPG, JPEG, PNG, GIF
- **Documents**: PDF, DOC, DOCX
- **Medical Files**: DICOM (.dcm) - for X-rays and medical imaging
- **File Size Limit**: 50MB per file

## Database Schema

### Medical Files Table
```sql
CREATE TABLE medical_files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id TEXT NOT NULL,
  visit_id INTEGER (optional),
  file_type TEXT NOT NULL (xrays/investigations/reports),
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
```

## File Storage

Files are stored in organized directories:
```
uploads/
├── xrays/           # X-ray images
├── investigations/  # Lab reports and test results
└── reports/         # Medical reports and documents
```

## API Endpoints

### 1. Upload File
```
POST /api/upload
Content-Type: multipart/form-data

Body (FormData):
- file: File (required)
- patient_id: string (required)
- visit_id: number (optional)
- file_type: string (required) - xrays|investigations|reports
- description: string (optional)

Response:
{
  "id": 1,
  "message": "File uploaded successfully",
  "file": {
    "patient_id": "OP-2024-001",
    "file_type": "xrays",
    "file_name": "file-1234567890.jpg",
    "original_name": "xray-chest.jpg",
    "file_path": "uploads/xrays/file-1234567890.jpg",
    "file_size": 1048576,
    "mime_type": "image/jpeg"
  }
}
```

### 2. Get Patient Files
```
GET /api/patients/:patientId/files?file_type=xrays

Query Parameters:
- file_type (optional): Filter by type (xrays/investigations/reports)

Response:
{
  "files": [
    {
      "id": 1,
      "patient_id": "OP-2024-001",
      "visit_id": 5,
      "file_type": "xrays",
      "file_name": "file-1234567890.jpg",
      "original_name": "xray-chest.jpg",
      "file_path": "uploads/xrays/file-1234567890.jpg",
      "file_size": 1048576,
      "mime_type": "image/jpeg",
      "description": "Chest X-ray PA view",
      "upload_date": "2024-12-04 10:30:00"
    }
  ]
}
```

### 3. Get Visit Files
```
GET /api/visits/:visitId/files

Response: Same as patient files endpoint
```

### 4. Delete File
```
DELETE /api/files/:fileId

Response:
{
  "message": "File deleted successfully"
}
```

### 5. View/Download File
```
GET /uploads/{file_type}/{filename}

Example: http://localhost:3000/uploads/xrays/file-1234567890.jpg
```

## Frontend Usage

### Upload Files Tab

1. **Navigate** to the "Upload Files" tab
2. **Enter** patient ID (e.g., OP-2024-001)
3. **Optionally** enter visit ID to link file to specific visit
4. **Select** file type (X-Ray, Investigation, or Report)
5. **Add** optional description
6. **Choose** file from your computer
7. **Click** "Upload File"

### View Patient Files

1. **Enter** patient ID in the search box
2. **Click** "Load Files"
3. **View** all uploaded files with details:
   - File name and type
   - File size
   - Upload date
   - Description (if provided)
4. **Actions**:
   - **View**: Opens file in new tab
   - **Delete**: Removes file from system

## File Card Display

Each file is displayed in a card showing:
- 📷 Icon (camera for images)
- 📄 Icon (document for PDFs)
- 📝 Icon (notepad for Word docs)
- 📁 Icon (folder for other files)

File information:
- Original filename
- File type category
- File size (formatted in B, KB, or MB)
- Upload date
- Optional description

## Security Features

### File Validation
- **File type checking**: Only allowed extensions accepted
- **MIME type validation**: Verifies actual file content
- **Size limit**: 50MB maximum per file
- **Naming**: Unique filenames prevent overwrites

### Storage Security
- Files stored outside public web directory
- Access controlled through API endpoints
- Patient ID required for all operations
- Soft delete option (keeps file metadata)

## Use Cases

### 1. X-Ray Management
```
Patient comes for follow-up
→ Upload new X-ray via "Upload Files"
→ Select file type: "X-Ray"
→ Link to current visit
→ Compare with previous X-rays
```

### 2. Lab Reports
```
Blood test results received
→ Upload PDF report via "Upload Files"
→ Select file type: "Investigation/Lab Report"
→ Add description: "Complete Blood Count - Dec 2024"
→ View alongside patient history
```

### 3. Treatment Documentation
```
Doctor creates treatment plan
→ Upload document via "Upload Files"
→ Select file type: "Medical Report"
→ Link to today's visit
→ Patient can access for reference
```

## Technical Implementation

### Backend (server.js)
- **Multer middleware**: Handles multipart/form-data uploads
- **Storage configuration**: Organizes files by type
- **File filtering**: Validates file types
- **Database tracking**: Records file metadata

### Frontend (index.html + app.js)
- **Upload form**: File input with validation
- **File viewer**: Grid display with cards
- **File actions**: View and delete operations
- **Progress feedback**: Notifications for success/error

### Styling (styles.css)
- **Responsive grid**: Adapts to screen size
- **File cards**: Visual file representation
- **Hover effects**: Interactive feedback
- **Mobile friendly**: Single column on small screens

## Future Enhancements

Potential improvements:
1. **Image preview**: Thumbnail generation for images
2. **DICOM viewer**: Built-in medical image viewer
3. **File categories**: Sub-categorize investigation types
4. **Bulk upload**: Multiple files at once
5. **File compression**: Automatic image optimization
6. **Access logs**: Track who viewed which files
7. **Encryption**: File encryption at rest
8. **Cloud storage**: Integration with AWS S3 or similar
9. **OCR**: Text extraction from scanned documents
10. **Annotations**: Draw on X-rays and images

## Examples

### Example 1: Upload X-Ray
```
Patient ID: OP-2024-001
Visit ID: 5
File Type: X-Ray
File: chest-xray-lateral.jpg
Description: Chest X-ray - Lateral view, post-treatment
```

### Example 2: Upload Lab Report
```
Patient ID: OP-2024-001
Visit ID: (leave blank)
File Type: Investigation/Lab Report
File: blood-test-results.pdf
Description: CBC and ESR - December 2024
```

### Example 3: View All Patient Files
```
Search Patient ID: OP-2024-001
Results:
- 2 X-rays
- 3 Investigation reports
- 1 Medical report
Total: 6 files
```

## Troubleshooting

### File Upload Fails
- Check file size is under 50MB
- Verify file format is supported
- Ensure patient ID exists in system
- Check server has write permissions to uploads folder

### File Not Displaying
- Verify file was uploaded successfully
- Check uploads folder contains the file
- Ensure file path in database is correct
- Try refreshing the page

### Cannot View File
- Check file still exists on server
- Verify browser can display file type
- For DICOM files, may need special viewer
- Try downloading instead of viewing

## Maintenance

### Backup Files
```bash
# Backup uploads directory
tar -czf uploads-backup-$(date +%Y%m%d).tar.gz uploads/
```

### Clean Orphaned Files
Periodically check for files in filesystem not in database:
```sql
-- Find files in database
SELECT file_path FROM medical_files;

-- Compare with filesystem
-- Remove orphaned files
```

### Monitor Storage
```bash
# Check uploads directory size
du -sh uploads/

# Check by file type
du -sh uploads/xrays/
du -sh uploads/investigations/
du -sh uploads/reports/
```

---

## Quick Reference

**Upload URL**: `POST /api/upload`
**View Files URL**: `GET /api/patients/:patientId/files`
**Delete File URL**: `DELETE /api/files/:fileId`
**Access File**: `http://localhost:3000/uploads/{type}/{filename}`

**Supported Types**: xrays, investigations, reports
**Max Size**: 50MB
**Formats**: jpg, jpeg, png, pdf, doc, docx, dcm
