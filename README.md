# Orthopaedic Clinic Management System

A comprehensive web-based database management system for orthopaedic clinics to track patient registrations, clinic visits, diagnoses, and treatment plans.

## Features

- **Patient Registration**: Register new patients with complete demographic information
- **Visit Tracking**: Record clinic visits with diagnosis and treatment details
- **Clinic Scheduling**: Separate tracking for Tuesday (Trauma/Fracture) and Friday (Orthopaedic) clinics
- **Case Classification**: Distinguish between new and old (follow-up) cases
- **Dashboard**: View statistics including total patients, visits, new cases, and old cases
- **Patient Management**: View all registered patients with their details
- **Visit History**: Track all clinic visits with filtering options
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## Database Schema

### Patients Table
- `patient_id` (TEXT, UNIQUE): Unique patient identifier
- `name` (TEXT): Patient's full name
- `age` (INTEGER): Patient's age
- `gender` (TEXT): Patient's gender
- `contact` (TEXT): Phone number
- `address` (TEXT): Full address
- `registration_date` (DATETIME): Auto-generated timestamp

### Clinic Visits Table
- `patient_id` (TEXT): Reference to patient
- `visit_date` (DATE): Date of clinic visit
- `clinic_type` (TEXT): Trauma/Fracture or Orthopaedic
- `case_type` (TEXT): New or Old case
- `diagnosis` (TEXT): Medical diagnosis
- `treatment` (TEXT): Treatment plan
- `notes` (TEXT): Additional notes

### Clinic Schedule Table
- Tuesday: Trauma/Fracture Clinic
- Friday: Orthopaedic Clinic

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **API**: RESTful API architecture

## Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (version 14 or higher)
- npm (comes with Node.js)

## Installation

1. Navigate to the project directory:
```bash
cd OrthoData
```

2. Install dependencies:
```bash
npm install
```

This will install:
- express
- sqlite3
- body-parser
- cors
- nodemon (for development)

## Running the Application

### Production Mode
```bash
npm start
```

### Development Mode (with auto-restart)
```bash
npm run dev
```

The server will start on `http://localhost:3000`

## Usage

1. Open your web browser and navigate to `http://localhost:3000`

2. **Dashboard**: View overall statistics and clinic schedule

3. **Register Patient**:
   - Enter patient ID (e.g., OP-2024-001)
   - Fill in patient details (name, age, gender, contact, address)
   - Click "Register Patient"

4. **Record Visit**:
   - Enter existing patient ID
   - Select visit date
   - Choose clinic type (Trauma/Fracture or Orthopaedic)
   - Select case type (New or Old)
   - Enter diagnosis and treatment details
   - Click "Record Visit"

5. **View All Patients**: See complete list of registered patients

6. **View All Visits**: Browse all clinic visits with filtering options

## API Endpoints

### Patients
- `GET /api/patients` - Get all patients
- `GET /api/patients/:patientId` - Get specific patient
- `POST /api/patients` - Register new patient
- `GET /api/patients/:patientId/visits` - Get patient visit history

### Visits
- `GET /api/visits` - Get all visits (supports filtering)
- `POST /api/visits` - Record new visit

### Statistics
- `GET /api/statistics` - Get dashboard statistics

### Schedule
- `GET /api/schedule` - Get clinic schedule

## Project Structure

```
OrthoData/
├── public/
│   ├── index.html      # Main HTML file
│   ├── styles.css      # Styling
│   └── app.js          # Frontend JavaScript
├── database.js         # Database configuration
├── server.js           # Express server and API routes
├── package.json        # Node.js dependencies
├── ortho_clinic.db     # SQLite database (auto-generated)
└── README.md           # This file
```

## Features in Detail

### Patient Registration
- Unique patient ID system
- Complete demographic information
- Validation for required fields
- Automatic timestamp for registration

### Clinic Visit Recording
- Link visits to existing patients
- Clinic type selection (Tuesday Trauma or Friday Orthopaedic)
- New vs Old case classification
- Comprehensive diagnosis and treatment tracking
- Additional notes field

### Filtering and Search
- Filter visits by clinic type
- Filter by case type (New/Old)
- Real-time data updates

### Dashboard Statistics
- Total registered patients
- Total clinic visits
- Count of new cases
- Count of old cases

## Database File

The SQLite database file `ortho_clinic.db` will be automatically created when you first run the application. The database is stored in the project root directory.

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, you can change it by setting the PORT environment variable:
```bash
PORT=8080 npm start
```

### Database Issues
If you encounter database errors, delete the `ortho_clinic.db` file and restart the server. The database will be recreated automatically.

### CORS Errors
If you're accessing the API from a different domain, ensure CORS is properly configured in `server.js`.

## Future Enhancements

Potential features for future versions:
- User authentication and authorization
- Advanced search and filtering
- Patient appointment scheduling
- Medical reports generation (PDF)
- Data export functionality (Excel/CSV)
- Email/SMS notifications
- Multi-user support with role-based access
- Image upload for X-rays and medical documents
- Treatment history timeline
- Prescription management

## Security Considerations

For production deployment:
- Add authentication and authorization
- Implement input validation and sanitization
- Use HTTPS
- Add rate limiting
- Implement database backup strategy
- Use environment variables for sensitive configuration

## License

MIT License

## Support

For issues or questions, please create an issue in the project repository.

## Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Acknowledgments

Built for orthopaedic clinic management to streamline patient registration and visit tracking.
