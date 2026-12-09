
document.addEventListener('DOMContentLoaded', () => {
    const doctorSelect = document.getElementById('doctor');
    const appointmentForm = document.getElementById('appointmentForm');
    const appointmentList = document.getElementById('appointmentList');

    const appointmentMessage = document.getElementById('appointmentMessage');
    const bookingMessage = document.getElementById('bookingMessage');

    const refreshButton = document.getElementById('refreshAppointments');
    const bookButton = document.getElementById('bookButton');

    const dateInput = document.getElementById('appointmentDate');

    // Set minimum appointment date to today
    const today = new Date();
    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split('T')[0];

    dateInput.min = localDate;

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
            throw new Error(data.message || 'Something went wrong');
        }

        return data;
    }

    // Load available doctors
    async function loadDoctors() {
        try {
            doctorSelect.innerHTML = '<option value="">Select a doctor</option>';

            const data = await apiRequest('/api/doctors');

            const doctors = (data.doctors || [])
                .filter(doctor => doctor.isAvailable !== false);

            if (doctors.length === 0) {
                doctorSelect.innerHTML =
                    '<option value="">No doctors available</option>';
                return;
            }

            doctors.forEach(doctor => {
                const option = document.createElement('option');

                option.value = doctor._id;
                option.textContent =
                    `${doctor.name} - ${doctor.specialization}`;

                doctorSelect.appendChild(option);
            });

        } catch (error) {
            doctorSelect.innerHTML =
                '<option value="">Unable to load doctors</option>';

            console.error('Doctor loading error:', error.message);
        }
    }

    // Display appointments
    function displayAppointments(appointments) {
        appointmentList.innerHTML = '';

        if (!appointments || appointments.length === 0) {
            appointmentList.textContent = 'You have no appointments yet.';
            return;
        }

        appointments.forEach(appointment => {
            const card = document.createElement('div');
            card.className = 'appointment-item';

            const heading = document.createElement('h3');
            heading.textContent =
                appointment.doctor?.name || 'Doctor information unavailable';

            const specialization = document.createElement('p');
            specialization.textContent =
                `Specialization: ${appointment.doctor?.specialization || 'N/A'}`;

            const date = document.createElement('p');
            date.textContent =
                `Date: ${new Date(appointment.appointmentDate).toLocaleDateString()}`;

            const time = document.createElement('p');
            time.textContent = `Time: ${appointment.appointmentTime}`;

            const reason = document.createElement('p');
            reason.textContent = `Reason: ${appointment.reason}`;

            const status = document.createElement('p');
            const safeStatus = [
                'pending',
                'approved',
                'cancelled',
                'completed'
            ].includes(appointment.status)
                ? appointment.status
                : 'pending';

            status.textContent = `Status: ${safeStatus}`;
            status.className = `status-${safeStatus}`;

            card.append(
                heading,
                specialization,
                date,
                time,
                reason,
                status
            );

            // Allow cancellation unless already completed or cancelled
            if (!['completed', 'cancelled'].includes(safeStatus)) {
                const cancelButton = document.createElement('button');

                cancelButton.type = 'button';
                cancelButton.textContent = 'Cancel Appointment';
                cancelButton.className = 'cancel-button';

                cancelButton.addEventListener('click', () => {
                    cancelAppointment(appointment._id, cancelButton);
                });

                card.appendChild(cancelButton);
            }

            appointmentList.appendChild(card);
        });
    }

    // Load patient's appointments
    async function loadAppointments() {
        appointmentMessage.textContent = 'Loading appointments...';

        try {
            const data = await apiRequest('/api/appointments/my');

            displayAppointments(data.appointments || []);

            appointmentMessage.textContent = '';

        } catch (error) {
            appointmentMessage.textContent = error.message;
            console.error('Appointment loading error:', error.message);
        }
    }

    // Book appointment
    appointmentForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        bookingMessage.textContent = '';

        const appointmentData = {
            doctor: doctorSelect.value,
            appointmentDate: dateInput.value,
            appointmentTime: document.getElementById('appointmentTime').value,
            reason: document.getElementById('reason').value.trim()
        };

        if (!appointmentData.doctor) {
            bookingMessage.textContent = 'Please select a doctor.';
            return;
        }

        bookButton.disabled = true;
        bookButton.textContent = 'Booking...';

        try {
            const data = await apiRequest('/api/appointments', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(appointmentData)
            });

            bookingMessage.textContent =
                data.message || 'Appointment booked successfully!';

            appointmentForm.reset();
            dateInput.min = localDate;

            await loadAppointments();

        } catch (error) {
            bookingMessage.textContent = error.message;
        } finally {
            bookButton.disabled = false;
            bookButton.textContent = 'Book Appointment';
        }
    });

    // Cancel appointment
    async function cancelAppointment(id, button) {
        if (!confirm('Are you sure you want to cancel this appointment?')) {
            return;
        }

        button.disabled = true;
        button.textContent = 'Cancelling...';

        try {
            const data = await apiRequest(`/api/appointments/${encodeURIComponent(id)}`, {
                method: 'DELETE'
            });

            appointmentMessage.textContent =
                data.message || 'Appointment cancelled successfully.';

            await loadAppointments();

        } catch (error) {
            appointmentMessage.textContent = error.message;
            button.disabled = false;
            button.textContent = 'Cancel Appointment';
        }
    }

    // Refresh appointments
    refreshButton.addEventListener('click', loadAppointments);

    // Initial loading
    loadDoctors();
    loadAppointments();
});
