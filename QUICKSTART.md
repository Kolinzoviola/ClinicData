# Quick Start Guide

## Installation & Setup (3 Steps)

### Step 1: Install Dependencies
Open terminal in the OrthoData folder and run:
```bash
npm install
```

### Step 2: Start the Server
```bash
npm start
```

You should see: `Server running on http://localhost:3000`

### Step 3: Open in Browser
Navigate to: `http://localhost:3000`

## Your First Patient Registration

1. Click **"Register Patient"** tab
2. Fill in the form:
   - Patient ID: `OP-2024-001`
   - Name: `John Doe`
   - Age: `45`
   - Gender: `Male`
   - Contact: `1234567890`
   - Address: `123 Main Street`
3. Click **"Register Patient"** button

## Recording a Clinic Visit

1. Click **"Record Visit"** tab
2. Fill in the form:
   - Patient ID: `OP-2024-001` (the patient you just registered)
   - Visit Date: Select today's date
   - Clinic Type: Choose `Trauma/Fracture (Tuesday)` or `Orthopaedic (Friday)`
   - Case Type: `New` (for first visit) or `Old` (for follow-up)
   - Diagnosis: Enter the medical diagnosis
   - Treatment: Enter treatment plan
3. Click **"Record Visit"** button

## Viewing Data

- **Dashboard**: See statistics and clinic schedule
- **All Patients**: View complete patient list
- **All Visits**: Browse all clinic visits with filters

## Clinic Schedule

- **Tuesday**: Trauma/Fracture Clinic
- **Friday**: Orthopaedic Clinic

## Tips

- Patient ID must be unique for each patient
- Use consistent naming convention (e.g., OP-2024-001, OP-2024-002)
- Mark first-time patients as "New Case"
- Mark returning patients as "Old Case"
- Use filters in "All Visits" to view specific clinic types or case types

## Stopping the Server

Press `Ctrl+C` in the terminal where the server is running.

## Need Help?

See the full README.md for detailed documentation.
