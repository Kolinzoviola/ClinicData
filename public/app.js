const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
    loadPatients();
    loadVisits();

    document.getElementById('patientForm').addEventListener('submit', registerPatient);
    document.getElementById('visitForm').addEventListener('submit', recordVisit);

    const today = new Date().toISOString().split('T')[0];
    document.getElementById('visit_date').value = today;
});

function showTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    document.getElementById(tabId).classList.add('active');
    event.target.classList.add('active');

    if (tabId === 'dashboard') loadDashboard();
    if (tabId === 'patients') loadPatients();
    if (tabId === 'visits') loadVisits();
}

async function loadDashboard() {
    try {
        const response = await fetch(`${API_URL}/statistics`);
        const stats = await response.json();

        document.getElementById('totalPatients').textContent = stats.totalPatients || 0;
        document.getElementById('totalVisits').textContent = stats.totalVisits || 0;
        document.getElementById('newCases').textContent = stats.newCases || 0;
        document.getElementById('oldCases').textContent = stats.oldCases || 0;
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

async function registerPatient(e) {
    e.preventDefault();

    const patientData = {
        patient_id: document.getElementById('patient_id').value.trim(),
        name: document.getElementById('name').value.trim(),
        age: parseInt(document.getElementById('age').value),
        gender: document.getElementById('gender').value,
        contact: document.getElementById('contact').value.trim(),
        address: document.getElementById('address').value.trim(),
        clinical_history: document.getElementById('clinical_history').value.trim()
    };

    try {
        const response = await fetch(`${API_URL}/patients`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(patientData)
        });

        if (response.ok) {
            const result = await response.json();

            // Upload files if any selected
            const fileInput = document.getElementById('patient_files');
            if (fileInput.files.length > 0) {
                await uploadPatientFiles(patientData.patient_id, fileInput.files);
            }

            showNotification('Patient registered successfully!', 'success');
            document.getElementById('patientForm').reset();
            loadDashboard();
            loadPatients();
        } else {
            const error = await response.json();
            showNotification(`Error: ${error.error}`, 'error');
        }
    } catch (error) {
        showNotification('Failed to register patient', 'error');
        console.error('Error:', error);
    }
}

async function recordVisit(e) {
    e.preventDefault();

    const visitData = {
        patient_id: document.getElementById('visit_patient_id').value.trim(),
        visit_date: document.getElementById('visit_date').value,
        clinic_type: document.getElementById('clinic_type').value,
        case_type: document.getElementById('case_type').value,
        clinical_history: document.getElementById('visit_clinical_history').value.trim(),
        diagnosis: document.getElementById('diagnosis').value.trim(),
        treatment_so_far: document.getElementById('treatment_so_far').value.trim(),
        treatment_plan: document.getElementById('treatment_plan').value.trim(),
        notes: document.getElementById('notes').value.trim()
    };

    try {
        const response = await fetch(`${API_URL}/visits`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(visitData)
        });

        if (response.ok) {
            const result = await response.json();

            // Upload files if any selected
            const fileInput = document.getElementById('visit_files');
            const fileType = document.querySelector('input[name="visit_file_type"]:checked').value;

            if (fileInput.files.length > 0) {
                await uploadVisitFiles(visitData.patient_id, result.id, fileInput.files, fileType);
            }

            showNotification('Visit recorded successfully!', 'success');
            document.getElementById('visitForm').reset();
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('visit_date').value = today;
            loadDashboard();
            loadVisits();
        } else {
            const error = await response.json();
            showNotification(`Error: ${error.error}`, 'error');
        }
    } catch (error) {
        showNotification('Failed to record visit', 'error');
        console.error('Error:', error);
    }
}

async function loadPatients() {
    try {
        const response = await fetch(`${API_URL}/patients`);
        const data = await response.json();

        const tbody = document.getElementById('patientsTableBody');
        tbody.innerHTML = '';

        if (data.patients && data.patients.length > 0) {
            data.patients.forEach(patient => {
                const row = tbody.insertRow();
                row.innerHTML = `
                    <td>${patient.patient_id}</td>
                    <td>${patient.name}</td>
                    <td>${patient.age}</td>
                    <td>${patient.gender}</td>
                    <td>${patient.contact}</td>
                    <td>${formatDate(patient.registration_date)}</td>
                `;
            });
        } else {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">No patients registered yet</td></tr>';
        }
    } catch (error) {
        console.error('Error loading patients:', error);
    }
}

async function loadVisits() {
    const clinicType = document.getElementById('filterClinicType')?.value || '';
    const caseType = document.getElementById('filterCaseType')?.value || '';

    let url = `${API_URL}/visits?`;
    if (clinicType) url += `clinic_type=${encodeURIComponent(clinicType)}&`;
    if (caseType) url += `case_type=${encodeURIComponent(caseType)}&`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        const tbody = document.getElementById('visitsTableBody');
        tbody.innerHTML = '';

        if (data.visits && data.visits.length > 0) {
            data.visits.forEach(visit => {
                const row = tbody.insertRow();
                row.innerHTML = `
                    <td>${formatDate(visit.visit_date)}</td>
                    <td>${visit.patient_id}</td>
                    <td>${visit.name}</td>
                    <td>${visit.clinic_type}</td>
                    <td><span class="badge ${visit.case_type.toLowerCase()}">${visit.case_type}</span></td>
                    <td>${visit.clinical_history || '-'}</td>
                    <td>${visit.diagnosis}</td>
                    <td>${visit.treatment_so_far || '-'}</td>
                    <td>${visit.treatment_plan || '-'}</td>
                `;
            });
        } else {
            tbody.innerHTML = '<tr><td colspan="9" class="no-data">No visits recorded yet</td></tr>';
        }
    } catch (error) {
        console.error('Error loading visits:', error);
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

function showNotification(message, type) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

async function uploadPatientFiles(patientId, files) {
    for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append('file', files[i]);
        formData.append('patient_id', patientId);
        formData.append('file_type', 'reports');
        formData.append('description', 'Uploaded during patient registration');

        try {
            await fetch(`${API_URL}/upload`, {
                method: 'POST',
                body: formData
            });
        } catch (error) {
            console.error('Error uploading file:', error);
        }
    }
}

async function uploadVisitFiles(patientId, visitId, files, fileType) {
    for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append('file', files[i]);
        formData.append('patient_id', patientId);
        formData.append('visit_id', visitId);
        formData.append('file_type', fileType);
        formData.append('description', 'Uploaded during clinic visit');

        try {
            await fetch(`${API_URL}/upload`, {
                method: 'POST',
                body: formData
            });
        } catch (error) {
            console.error('Error uploading file:', error);
        }
    }
}

