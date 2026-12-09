
document.addEventListener('DOMContentLoaded', () => {
    const doctorName = document.getElementById('doctorName');
    const doctorEmail = document.getElementById('doctorEmail');
    const doctorSpecialization = document.getElementById('doctorSpecialization');
    const doctorQualifications = document.getElementById('doctorQualifications');
    const doctorExperience = document.getElementById('doctorExperience');
    const doctorAvailability = document.getElementById('doctorAvailability');

    const totalAppointments = document.getElementById('totalAppointments');
    const pendingAppointments = document.getElementById('pendingAppointments');
    const approvedAppointments = document.getElementById('approvedAppointments');

    const appointmentTableBody = document.getElementById('appointmentTableBody');
    const appointmentMessage = document.getElementById('appointmentMessage');
    const doctorMessage = document.getElementById('doctorMessage');
    const refreshButton = document.getElementById('refreshAppointments');

    let appointments = [];

    async function fetchDoctorProfile() {
        try {
            const response = await fetch('/api/doctors/me', {
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to load doctor profile');
            }

            const doctor = data.doctor;

            doctorName.textContent = doctor.name || 'Not available';
            doctorEmail.textContent = doctor.email || 'Not available';
            doctorSpecialization.textContent = doctor.specialization || 'Not available';
            doctorQualifications.textContent = doctor.qualifications || 'Not available';

            doctorExperience.textContent =
                doctor.experience != null
                    ? `${doctor.experience} years`
                    : 'Not available';

            doctorAvailability.textContent =
                Array.isArray(doctor.availability)
                    ? doctor.availability.join(', ') || 'Not specified'
                    : doctor.availability || (doctor.isAvailable ? 'Available' : 'Not available');

        } catch (error) {
            doctorMessage.textContent = error.message;
        }
    }

    function formatDate(dateValue) {
        if (!dateValue) return 'Not available';

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) return 'Not available';

        return date.toLocaleDateString();
    }

    function renderAppointments() {
        appointmentTableBody.replaceChildren();

        if (appointments.length === 0) {
            const row = document.createElement('tr');
            const cell = document.createElement('td');

            cell.colSpan = 6;
            cell.textContent = 'No appointments found.';

            row.appendChild(cell);
            appointmentTableBody.appendChild(row);
            return;
        }

        appointments.forEach(appointment => {
            const row = document.createElement('tr');
            const patient = appointment.patient || {};

            const values = [
                patient.name || 'Unknown patient',
                patient.email || 'Not available',
                formatDate(appointment.appointmentDate),
                appointment.appointmentTime || 'Not available',
                appointment.reason || 'Not specified'
            ];

            values.forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.appendChild(cell);
            });

            // Colored appointment status
            const statusCell = document.createElement('td');
            const statusBadge = document.createElement('span');

            const status = String(appointment.status || 'pending').toLowerCase();

            statusBadge.textContent =
                status.charAt(0).toUpperCase() + status.slice(1);

            const allowedStatuses = [
                'pending',
                'approved',
                'cancelled',
                'completed'
            ];

            statusBadge.className = allowedStatuses.includes(status)
                ? `status-badge status-${status}`
                : 'status-badge status-default';

            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            appointmentTableBody.appendChild(row);
        });
    }

    function updateSummary() {
        totalAppointments.textContent = appointments.length;

        pendingAppointments.textContent =
            appointments.filter(item => item.status === 'pending').length;

        approvedAppointments.textContent =
            appointments.filter(item => item.status === 'approved').length;
    }

    async function fetchAppointments() {
        appointmentMessage.textContent = 'Loading appointments...';
        refreshButton.disabled = true;

        try {
            const response = await fetch('/api/appointments/doctor/my', {
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to load appointments');
            }

            appointments = data.appointments || [];

            updateSummary();
            renderAppointments();

            appointmentMessage.textContent =
                `${appointments.length} appointment(s) loaded successfully.`;

        } catch (error) {
            appointments = [];
            updateSummary();
            renderAppointments();
            appointmentMessage.textContent = error.message;

        } finally {
            refreshButton.disabled = false;
        }
    }

    refreshButton.addEventListener('click', fetchAppointments);

    async function initializeDashboard() {
        try {
            const authResponse = await fetch('/api/auth/me', {
                credentials: 'include'
            });

            if (!authResponse.ok) {
                window.location.assign('/login.html');
                return;
            }

            const authData = await authResponse.json();

            if (!authData.user || authData.user.role !== 'doctor') {
                window.location.assign('/login.html');
                return;
            }

            await Promise.all([
                fetchDoctorProfile(),
                fetchAppointments()
            ]);

        } catch (error) {
            doctorMessage.textContent = 'Unable to initialize dashboard.';
            appointmentMessage.textContent = error.message;
        }
    }

    initializeDashboard();
});
