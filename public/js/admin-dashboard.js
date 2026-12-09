document.addEventListener('DOMContentLoaded', () => {

    // Prevent accidental double initialization
    if (window.carePointAdminInitialized) return;
    window.carePointAdminInitialized = true;

    const appointmentTableBody =
        document.getElementById('appointmentTableBody');

    const doctorTableBody =
        document.getElementById('doctorTableBody');

    const appointmentMessage =
        document.getElementById('appointmentMessage');

    const doctorMessage =
        document.getElementById('doctorMessage');

    const doctorForm =
        document.getElementById('doctorForm');

    const addDoctorButton =
        document.getElementById('addDoctorButton');

    let appointmentRequestId = 0;

    // API helper
    async function apiRequest(url, options = {}) {
        const response = await fetch(url, {
            credentials: 'same-origin',
            ...options,
            headers: {
                ...(options.headers || {})
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Request failed');
        }

        return data;
    }

    // Check admin authentication
    async function checkAdmin() {
        try {
            const data = await apiRequest('/api/auth/me');

            if (!data.user || data.user.role !== 'admin') {

                if (data.user?.role === 'patient') {
                    window.location.replace('/dashboard.html');
                } else if (data.user?.role === 'doctor') {
                    window.location.replace('/doctor-dashboard.html');
                } else {
                    window.location.replace('/login.html');
                }

                return false;
            }

            document.getElementById('adminName').textContent =
                data.user.name;

            document.getElementById('adminEmail').textContent =
                data.user.email;

            document.getElementById('adminRole').textContent =
                data.user.role;

            document.getElementById('adminMessage').textContent =
                'Administrator profile loaded successfully.';

            return true;

        } catch (error) {
            window.location.replace('/login.html');
            return false;
        }
    }

    // Create table cells safely
    function createCell(value) {
        const cell = document.createElement('td');
        cell.textContent = value ?? 'N/A';
        return cell;
    }

    // Update appointment status
    async function updateStatus(id, status, button) {
        button.disabled = true;

        try {
            const data = await apiRequest(
                `/api/appointments/${encodeURIComponent(id)}/status`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ status })
                }
            );

            appointmentMessage.textContent =
                data.message || 'Appointment status updated.';

            await loadAppointments();

        } catch (error) {
            appointmentMessage.textContent = error.message;
            button.disabled = false;
        }
    }

    // Load all appointments
    async function loadAppointments() {

        // Give each request a unique number
        const currentRequestId = ++appointmentRequestId;

        appointmentMessage.textContent = 'Loading appointments...';

        appointmentTableBody.replaceChildren();

        try {
            const data = await apiRequest('/api/appointments');

            // Ignore an older request if a newer one has started
            if (currentRequestId !== appointmentRequestId) {
                return;
            }

            const receivedAppointments = data.appointments || [];

            // Remove repeated database IDs from the response
            const uniqueAppointments = new Map();

            receivedAppointments.forEach(appointment => {
                if (appointment._id) {
                    uniqueAppointments.set(
                        String(appointment._id),
                        appointment
                    );
                }
            });

            const appointments = Array.from(
                uniqueAppointments.values()
            );

            document.getElementById('totalAppointments').textContent =
                appointments.length;

            document.getElementById('pendingAppointments').textContent =
                appointments.filter(item =>
                    item.status === 'pending'
                ).length;

            if (appointments.length === 0) {
                const row = document.createElement('tr');
                const cell = createCell('No appointments found.');

                cell.colSpan = 7;
                row.appendChild(cell);
                appointmentTableBody.appendChild(row);
            }

            appointments.forEach(appointment => {

                const row = document.createElement('tr');

                row.append(
                    createCell(appointment.patient?.name),
                    createCell(appointment.doctor?.name),
                    createCell(
                        appointment.appointmentDate
                            ? new Date(
                                appointment.appointmentDate
                            ).toLocaleDateString()
                            : 'N/A'
                    ),
                    createCell(appointment.appointmentTime),
                    createCell(appointment.reason),
                    createCell(appointment.status)
                );

                const actionCell = document.createElement('td');

                if (appointment.status === 'pending') {

                    const approveButton =
                        document.createElement('button');

                    approveButton.textContent = 'Approve';
                    approveButton.className = 'approve-button';

                    approveButton.addEventListener('click', () => {
                        updateStatus(
                            appointment._id,
                            'approved',
                            approveButton
                        );
                    });

                    const cancelButton =
                        document.createElement('button');

                    cancelButton.textContent = 'Cancel';
                    cancelButton.className = 'cancel-button';

                    cancelButton.addEventListener('click', () => {
                        updateStatus(
                            appointment._id,
                            'cancelled',
                            cancelButton
                        );
                    });

                    actionCell.append(
                        approveButton,
                        cancelButton
                    );

                } else {
                    actionCell.textContent =
                        'No actions available';
                }

                row.appendChild(actionCell);
                appointmentTableBody.appendChild(row);
            });

            appointmentMessage.textContent =
                'Appointments loaded successfully.';

        } catch (error) {

            if (currentRequestId !== appointmentRequestId) {
                return;
            }

            appointmentMessage.textContent = error.message;

            const row = document.createElement('tr');
            const cell = createCell(error.message);

            cell.colSpan = 7;
            row.appendChild(cell);
            appointmentTableBody.appendChild(row);
        }
    }

    // Load all doctors
    async function loadDoctors() {

        doctorMessage.textContent = 'Loading doctors...';
        doctorTableBody.replaceChildren();

        try {
            const data = await apiRequest('/api/doctors');
            const doctors = data.doctors || [];

            document.getElementById('totalDoctors').textContent =
                doctors.length;

            if (doctors.length === 0) {
                const row = document.createElement('tr');
                const cell = createCell('No doctors found.');

                cell.colSpan = 6;
                row.appendChild(cell);
                doctorTableBody.appendChild(row);
            }

            doctors.forEach(doctor => {

                const row = document.createElement('tr');

                row.append(
                    createCell(doctor.name),
                    createCell(doctor.email),
                    createCell(doctor.specialization),
                    createCell(`${doctor.experience} years`),
                    createCell(doctor.consultationFee)
                );

                const actionCell = document.createElement('td');

                const editButton =
                    document.createElement('button');

                editButton.textContent = 'Edit';
                editButton.className = 'edit-button';

                editButton.addEventListener('click', () => {
                    editDoctor(doctor);
                });

                const deleteButton =
                    document.createElement('button');

                deleteButton.textContent = 'Delete';
                deleteButton.className = 'delete-button';

                deleteButton.addEventListener('click', () => {
                    deleteDoctor(doctor._id, deleteButton);
                });

                actionCell.append(editButton, deleteButton);
                row.appendChild(actionCell);

                doctorTableBody.appendChild(row);
            });

            doctorMessage.textContent =
                'Doctors loaded successfully.';

        } catch (error) {

            doctorMessage.textContent = error.message;

            const row = document.createElement('tr');
            const cell = createCell(error.message);

            cell.colSpan = 6;
            row.appendChild(cell);
            doctorTableBody.appendChild(row);
        }
    }

    // Add a new doctor
    doctorForm.addEventListener('submit', async event => {

        event.preventDefault();

        addDoctorButton.disabled = true;
        addDoctorButton.textContent = 'Adding Doctor...';

        const doctor = {
            name: document.getElementById('doctorName').value.trim(),

            email: document.getElementById('doctorEmail').value.trim(),

            specialization:
                document.getElementById('specialization').value.trim(),

            qualifications:
                document.getElementById('qualifications').value.trim(),

            experience:
                Number(document.getElementById('experience').value),

            consultationFee:
                Number(document.getElementById('consultationFee').value),

            availability:
                document.getElementById('availability').value
                    .split(',')
                    .map(day => day.trim())
                    .filter(Boolean)
        };

        try {
            const data = await apiRequest('/api/doctors', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(doctor)
            });

            doctorMessage.textContent =
                data.message || 'Doctor added successfully.';

            doctorForm.reset();

            await loadDoctors();

        } catch (error) {
            doctorMessage.textContent = error.message;

        } finally {
            addDoctorButton.disabled = false;
            addDoctorButton.textContent = 'Add Doctor';
        }
    });

    // Edit doctor
    async function editDoctor(doctor) {

        const name = prompt('Doctor name:', doctor.name);
        if (name === null) return;

        const specialization = prompt(
            'Specialization:',
            doctor.specialization
        );
        if (specialization === null) return;

        const qualifications = prompt(
            'Qualifications:',
            doctor.qualifications
        );
        if (qualifications === null) return;

        const experience = prompt(
            'Experience in years:',
            doctor.experience
        );
        if (experience === null) return;

        const consultationFee = prompt(
            'Consultation fee:',
            doctor.consultationFee
        );
        if (consultationFee === null) return;

        const availability = prompt(
            'Available days (comma separated):',
            (doctor.availability || []).join(', ')
        );
        if (availability === null) return;

        const updatedDoctor = {
            name: name.trim(),
            specialization: specialization.trim(),
            qualifications: qualifications.trim(),
            experience: Number(experience),
            consultationFee: Number(consultationFee),

            availability: availability
                .split(',')
                .map(day => day.trim())
                .filter(Boolean)
        };

        if (
            !updatedDoctor.name ||
            !updatedDoctor.specialization ||
            !updatedDoctor.qualifications ||
            !Number.isFinite(updatedDoctor.experience) ||
            updatedDoctor.experience < 0 ||
            !Number.isFinite(updatedDoctor.consultationFee) ||
            updatedDoctor.consultationFee < 0 ||
            updatedDoctor.availability.length === 0
        ) {
            alert('Please enter valid doctor information.');
            return;
        }

        try {
            const data = await apiRequest(
                `/api/doctors/${encodeURIComponent(doctor._id)}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(updatedDoctor)
                }
            );

            doctorMessage.textContent =
                data.message || 'Doctor updated successfully.';

            await loadDoctors();

        } catch (error) {
            doctorMessage.textContent = error.message;
        }
    }

    // Delete doctor
    async function deleteDoctor(id, button) {

        if (!confirm('Are you sure you want to delete this doctor?')) {
            return;
        }

        button.disabled = true;

        try {
            const data = await apiRequest(
                `/api/doctors/${encodeURIComponent(id)}`,
                { method: 'DELETE' }
            );

            doctorMessage.textContent =
                data.message || 'Doctor deleted successfully.';

            await loadDoctors();

        } catch (error) {
            doctorMessage.textContent = error.message;
            button.disabled = false;
        }
    }

    // Refresh buttons
    document.getElementById('refreshAppointments')
        .addEventListener('click', loadAppointments);

    document.getElementById('refreshDoctors')
        .addEventListener('click', loadDoctors);

    // Initialize dashboard
    async function initializeDashboard() {

        const isAdmin = await checkAdmin();

        if (!isAdmin) return;

        await Promise.all([
            loadAppointments(),
            loadDoctors()
        ]);
    }

    initializeDashboard();

});