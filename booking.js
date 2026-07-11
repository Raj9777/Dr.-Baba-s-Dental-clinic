/**
 * Dr. Baba's Dental clinic - Booking & Scheduling Engine
 * Handles appointment scheduling, localStorage database management, and UI wizard.
 */

// Clinic Services Data
const SERVICES = [
  { id: 'cleaning', name: 'Dental Cleaning & Exam', category: 'preventive', duration: 45, price: '₹1,200', desc: 'Routine hygiene check, scale, and polish for a fresh smile.' },
  { id: 'rootcanal', name: 'Root Canal Therapy', category: 'restorative', duration: 60, price: '₹4,500', desc: 'Painless nerve treatment to save damaged or infected teeth.' },
  { id: 'cosmetic', name: 'Smile Makeover / Veneers', category: 'cosmetic', duration: 90, price: '₹12,000', desc: 'Premium aesthetic enhancement for gaps, chips, and discoloration.' },
  { id: 'implants', name: 'Dental Implants', category: 'surgical', duration: 120, price: '₹25,000', desc: 'Permanent titanium root replacement with natural-looking crowns.' },
  { id: 'pediatric', name: 'Kids Dental Care', category: 'pediatric', duration: 30, price: '₹1,000', desc: 'Gentle, friendly treatment and cavity prevention for children.' },
  { id: 'whitening', name: 'Professional Whitening', category: 'cosmetic', duration: 60, price: '₹6,000', desc: 'Laser-activated whitening for instant shades-lighter smile.' }
];

// Clinic Dentist Data
const DENTISTS = [
  { id: 'dr-priya', name: 'Dr. Priya Mohanty', title: 'MDS - Prosthodontist & Implantologist', experience: '12+ Years Exp', img: 'assets/images/hero_dentist.png' },
  { id: 'dr-soumya', name: 'Dr. Soumya Ranjan', title: 'BDS - Chief Dental Surgeon', experience: '8+ Years Exp', img: 'assets/images/hero_dentist.png' } // Reusing hero dentist for simplicity, or we can use generic avatars.
];

class DentistScheduler {
  constructor() {
    this.currentStep = 1;
    this.selectedService = null;
    this.selectedDentist = null;
    this.selectedDate = '';
    this.selectedTime = '';
    
    this.initDatabase();
  }

  // Initializing LocalStorage database with some mockup appointments
  initDatabase() {
    if (!localStorage.getItem('fng_bookings')) {
      const mockBookings = [
        {
          id: 'FNG-7281',
          patientName: 'Amit Mishra',
          patientPhone: '9876543210',
          patientEmail: 'amit.mishra@example.com',
          serviceId: 'cleaning',
          serviceName: 'Dental Cleaning & Exam',
          dentistId: 'dr-priya',
          dentistName: 'Dr. Priya Mohanty',
          date: this.getFutureDateString(1), // Tomorrow
          time: '11:00 AM',
          status: 'Scheduled',
          notes: 'Routine 6-month checkup'
        },
        {
          id: 'FNG-3904',
          patientName: 'Rina Mohapatra',
          patientPhone: '8765432109',
          patientEmail: 'rina@example.com',
          serviceId: 'rootcanal',
          serviceName: 'Root Canal Therapy',
          dentistId: 'dr-soumya',
          dentistName: 'Dr. Soumya Ranjan',
          date: this.getFutureDateString(2), // Day after tomorrow
          time: '04:00 PM',
          status: 'Scheduled',
          notes: 'Having sensitivity in molar'
        }
      ];
      localStorage.setItem('fng_bookings', JSON.stringify(mockBookings));
    }
  }

  // Get all bookings
  getBookings() {
    return JSON.parse(localStorage.getItem('fng_bookings')) || [];
  }

  // Save bookings list
  saveBookings(bookings) {
    localStorage.setItem('fng_bookings', JSON.stringify(bookings));
  }

  // Generate date string helper (YYYY-MM-DD)
  getFutureDateString(daysAhead) {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().split('T')[0];
  }

  // Check slot availability
  getAvailableSlots(dateString, dentistId) {
    if (!dateString) return [];
    
    const dayOfWeek = new Date(dateString).getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Operating Hours
    // Mon-Fri: 10:30 AM - 1:00 PM, 4:30 PM - 8:30 PM (slots)
    // Sat: 10:30 AM - 1:30 PM, 4:30 PM - 8:00 PM (slots)
    // Sun: Closed
    let slots = [];
    if (dayOfWeek === 0) { // Sunday
      slots = [];
    } else if (dayOfWeek === 6) { // Saturday
      slots = [
        '10:30 AM', '11:30 AM', '12:30 PM',
        '04:30 PM', '05:30 PM', '06:30 PM', '07:30 PM'
      ];
    } else { // Mon-Fri
      slots = [
        '10:30 AM', '11:30 AM', '12:30 PM',
        '04:30 PM', '05:30 PM', '06:30 PM', '07:30 PM'
      ];
    }

    // Filter slots based on already booked appointments
    const bookings = this.getBookings();
    const bookedTimes = bookings
      .filter(b => b.date === dateString && b.dentistId === dentistId && b.status === 'Scheduled')
      .map(b => b.time);

    return slots.map(time => ({
      time: time,
      available: !bookedTimes.includes(time)
    }));
  }

  // Create an appointment
  createBooking(patientData) {
    const bookings = this.getBookings();
    const serviceObj = SERVICES.find(s => s.id === this.selectedService);
    const dentistObj = DENTISTS.find(d => d.id === this.selectedDentist);
    
    const bookingId = 'FNG-' + Math.floor(1000 + Math.random() * 9000);
    const newBooking = {
      id: bookingId,
      patientName: patientData.name,
      patientPhone: patientData.phone,
      patientEmail: patientData.email,
      serviceId: this.selectedService,
      serviceName: serviceObj ? serviceObj.name : 'Dental Consultation',
      dentistId: this.selectedDentist,
      dentistName: dentistObj ? dentistObj.name : 'Any Dentist',
      date: this.selectedDate,
      time: this.selectedTime,
      status: 'Scheduled',
      notes: patientData.notes || ''
    };

    bookings.push(newBooking);
    this.saveBookings(bookings);
    return newBooking;
  }

  // Cancel an appointment
  cancelBooking(bookingId) {
    const bookings = this.getBookings();
    const index = bookings.findIndex(b => b.id === bookingId);
    if (index !== -1) {
      bookings[index].status = 'Cancelled';
      this.saveBookings(bookings);
      return true;
    }
    return false;
  }

  // Reschedule an appointment
  rescheduleBooking(bookingId, newDate, newTime) {
    const bookings = this.getBookings();
    const index = bookings.findIndex(b => b.id === bookingId);
    if (index !== -1) {
      bookings[index].date = newDate;
      bookings[index].time = newTime;
      bookings[index].status = 'Scheduled';
      this.saveBookings(bookings);
      return bookings[index];
    }
    return null;
  }

  // Search bookings by phone number
  searchBookingsByPhone(phone) {
    const bookings = this.getBookings();
    return bookings.filter(b => b.patientPhone.replace(/\D/g, '') === phone.replace(/\D/g, ''));
  }
}

// Global Scheduler instance
const scheduler = new DentistScheduler();

// Wizard Navigation logic (if we are on the booking page)
document.addEventListener('DOMContentLoaded', () => {
  const wizardContainer = document.getElementById('booking-wizard-container');
  if (!wizardContainer) return; // Only execute if on booking.html

  setupServicesStep();
  setupDentistsStep();
  setupDatePicker();
  setupNavButtons();
  setupSearchForm();
});

// Step 1: Render Services
function setupServicesStep() {
  const container = document.getElementById('services-select-grid');
  if (!container) return;
  
  container.innerHTML = SERVICES.map(s => `
    <div class="selection-card" data-service="${s.id}">
      <h3>${s.name}</h3>
      <p style="font-size:0.85rem; margin-bottom:0.75rem;">${s.desc}</p>
      <div style="display:flex; justify-content:space-between; font-weight:600; font-size:0.9rem; color:var(--color-primary);">
        <span>🕒 ${s.duration} mins</span>
        <span>${s.price}</span>
      </div>
    </div>
  `).join('');

  // Handle Selection
  container.querySelectorAll('.selection-card').forEach(card => {
    card.addEventListener('click', () => {
      container.querySelectorAll('.selection-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      scheduler.selectedService = card.dataset.service;
      document.getElementById('btn-next').disabled = false;
    });
  });
}

// Step 2: Render Dentists
function setupDentistsStep() {
  const container = document.getElementById('dentists-select-grid');
  if (!container) return;

  container.innerHTML = DENTISTS.map(d => `
    <div class="selection-card" data-dentist="${d.id}">
      <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">👨‍⚕️</div>
      <h3>${d.name}</h3>
      <p style="font-size:0.8rem; color:var(--color-gold); font-weight:600; text-transform:uppercase; margin-bottom:0.25rem;">${d.title}</p>
      <span class="spec-tag">${d.experience}</span>
    </div>
  `).join('');

  // Handle Selection
  container.querySelectorAll('.selection-card').forEach(card => {
    card.addEventListener('click', () => {
      container.querySelectorAll('.selection-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      scheduler.selectedDentist = card.dataset.dentist;
      document.getElementById('btn-next').disabled = false;
    });
  });
}

// Step 3: Date Picker & Time Slots
function setupDatePicker() {
  const dateInput = document.getElementById('booking-date');
  if (!dateInput) return;

  // Set min date to today, max date to 60 days in future
  const today = new Date();
  const minDate = today.toISOString().split('T')[0];
  const maxDate = new Date();
  maxDate.setDate(today.getDate() + 60);
  const maxDateStr = maxDate.toISOString().split('T')[0];

  dateInput.min = minDate;
  dateInput.max = maxDateStr;

  dateInput.addEventListener('change', (e) => {
    scheduler.selectedDate = e.target.value;
    scheduler.selectedTime = ''; // reset selected time
    renderTimeSlots();
  });
}

// Render Time Slots based on date & dentist
function renderTimeSlots() {
  const slotsGrid = document.getElementById('slots-grid');
  const statusMsg = document.getElementById('slots-status');
  if (!slotsGrid || !statusMsg) return;

  slotsGrid.innerHTML = '';
  document.getElementById('btn-next').disabled = true;

  if (!scheduler.selectedDate) {
    statusMsg.innerHTML = 'Please choose a date to check available slots.';
    statusMsg.classList.remove('error');
    return;
  }

  const slots = scheduler.getAvailableSlots(scheduler.selectedDate, scheduler.selectedDentist);
  
  if (slots.length === 0) {
    statusMsg.innerHTML = '❌ The clinic is closed on the selected day or fully booked.';
    statusMsg.classList.add('error');
    return;
  }

  statusMsg.innerHTML = `Showing available slots for <strong>${formatDisplayDate(scheduler.selectedDate)}</strong>:`;
  statusMsg.classList.remove('error');

  slotsGrid.innerHTML = slots.map(s => `
    <button type="button" class="slot-btn" ${!s.available ? 'disabled' : ''} data-time="${s.time}">
      ${s.time}
    </button>
  `).join('');

  slotsGrid.querySelectorAll('.slot-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      slotsGrid.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      scheduler.selectedTime = btn.dataset.time;
      document.getElementById('btn-next').disabled = false;
    });
  });
}

// Format Date for Display (e.g., Wed, Jul 8, 2026)
function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateStr).toLocaleDateString('en-IN', options);
}

// Navigation Buttons Logic
function setupNavButtons() {
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  if (!btnPrev || !btnNext) return;

  btnPrev.addEventListener('click', () => {
    navigateWizard(-1);
  });

  btnNext.addEventListener('click', () => {
    if (scheduler.currentStep === 4) {
      // Handle form submit on step 4
      submitBookingForm();
    } else {
      navigateWizard(1);
    }
  });
}

function navigateWizard(direction) {
  const totalSteps = 5;
  const nextStep = scheduler.currentStep + direction;

  if (nextStep < 1 || nextStep > totalSteps) return;

  // Save current step reference
  const currentPanel = document.getElementById(`step-panel-${scheduler.currentStep}`);
  const nextPanel = document.getElementById(`step-panel-${nextStep}`);
  
  const currentIndicator = document.getElementById(`step-ind-${scheduler.currentStep}`);
  const nextIndicator = document.getElementById(`step-ind-${nextStep}`);

  if (currentPanel && nextPanel) {
    currentPanel.classList.remove('active');
    nextPanel.classList.add('active');
    
    // Update indicator states
    if (direction > 0) {
      currentIndicator.classList.remove('active');
      currentIndicator.classList.add('completed');
    } else {
      currentIndicator.classList.remove('active');
      nextIndicator.classList.remove('completed');
    }
    nextIndicator.classList.add('active');

    scheduler.currentStep = nextStep;

    // Button states
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');

    // Prev Button Visibility
    if (scheduler.currentStep === 1 || scheduler.currentStep === 5) {
      btnPrev.style.display = 'none';
    } else {
      btnPrev.style.display = 'inline-flex';
    }

    // Next Button Text / Enable state
    if (scheduler.currentStep === 4) {
      btnNext.textContent = 'Confirm Booking';
      btnNext.disabled = false; // enabled because validation checked inside form inputs
    } else if (scheduler.currentStep === 5) {
      btnNext.style.display = 'none';
      btnPrev.style.display = 'none';
    } else {
      btnNext.textContent = 'Continue';
      btnNext.style.display = 'inline-flex';
      
      // Determine if next step needs validation to click next
      if (scheduler.currentStep === 1) {
        btnNext.disabled = !scheduler.selectedService;
      } else if (scheduler.currentStep === 2) {
        btnNext.disabled = !scheduler.selectedDentist;
      } else if (scheduler.currentStep === 3) {
        btnNext.disabled = !scheduler.selectedTime;
      }
    }
  }
}

// Step 4 Form Submission
function submitBookingForm() {
  const form = document.getElementById('patient-details-form');
  if (!form) return;

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const patientData = {
    name: document.getElementById('patient-name').value,
    phone: document.getElementById('patient-phone').value,
    email: document.getElementById('patient-email').value,
    notes: document.getElementById('patient-notes').value
  };

  const booking = scheduler.createBooking(patientData);
  renderReceipt(booking);
  navigateWizard(1);
}

// Step 5: Render Receipt
function renderReceipt(booking) {
  const receiptContainer = document.getElementById('booking-receipt-container');
  if (!receiptContainer) return;

  receiptContainer.innerHTML = `
    <div class="receipt-card">
      <h3 class="receipt-title">Appointment Confirmed</h3>
      <div class="receipt-row">
        <span>Booking ID:</span>
        <span class="receipt-id">${booking.id}</span>
      </div>
      <div class="receipt-row">
        <span>Patient Name:</span>
        <span>${booking.patientName}</span>
      </div>
      <div class="receipt-row">
        <span>Service:</span>
        <span>${booking.serviceName}</span>
      </div>
      <div class="receipt-row">
        <span>Dentist:</span>
        <span>${booking.dentistName}</span>
      </div>
      <div class="receipt-row">
        <span>Date:</span>
        <span>${formatDisplayDate(booking.date)}</span>
      </div>
      <div class="receipt-row">
        <span>Time:</span>
        <span>${booking.time}</span>
      </div>
      <div class="receipt-row" style="border-top:1px dashed var(--color-border); padding-top:0.75rem; margin-top:0.75rem;">
        <span>Status:</span>
        <span class="status-badge status-scheduled">${booking.status}</span>
      </div>
      <p style="font-size:0.75rem; color:var(--color-text-muted); margin-top:1rem; text-align:center;">
        Please save your Booking ID. A confirmation SMS/Email has been simulated.
      </p>
      <div style="text-align:center; margin-top:1.5rem; display:flex; gap:0.5rem; justify-content:center;">
        <button type="button" class="btn btn-secondary" onclick="window.print()" style="padding:0.5rem 1rem; font-size:0.85rem;">Print Receipt</button>
        <button type="button" class="btn btn-primary" onclick="location.reload()" style="padding:0.5rem 1rem; font-size:0.85rem;">Book Another</button>
      </div>
    </div>
  `;
}

// ==========================================================================
// Booking Management Dashboard Dashboard UI Actions
// ==========================================================================
function setupSearchForm() {
  const searchForm = document.getElementById('manage-search-form');
  if (!searchForm) return;

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const phoneInput = document.getElementById('search-phone');
    if (!phoneInput) return;

    renderUserBookings(phoneInput.value);
  });
}

function renderUserBookings(phone) {
  const resultsContainer = document.getElementById('manage-results-container');
  if (!resultsContainer) return;

  resultsContainer.innerHTML = '';
  const bookings = scheduler.searchBookingsByPhone(phone);

  if (bookings.length === 0) {
    resultsContainer.innerHTML = `
      <div class="text-center" style="padding: 2rem; background: var(--bg-card); border-radius: var(--radius-md);">
        <p>No bookings found for the phone number <strong>${phone}</strong>.</p>
        <p style="font-size:0.9rem;">Make sure you entered the correct number used during booking.</p>
      </div>
    `;
    return;
  }

  resultsContainer.innerHTML = `
    <h3 style="margin-bottom:1.5rem;">Your Appointments (${bookings.length})</h3>
    ${bookings.map(b => `
      <div class="appointment-list-card" id="apt-card-${b.id}">
        <div class="appointment-info">
          <h4>${b.serviceName}</h4>
          <p style="margin-bottom: 0.5rem; font-size:0.9rem;">With <strong>${b.dentistName}</strong></p>
          <div class="appointment-meta">
            <span>📅 ${formatDisplayDate(b.date)}</span>
            <span>🕒 ${b.time}</span>
            <span>🎫 ID: ${b.id}</span>
          </div>
        </div>
        <div class="appointment-actions" style="display:flex; flex-direction:column; align-items:flex-end; gap:0.5rem;">
          <span class="status-badge ${b.status === 'Scheduled' ? 'status-scheduled' : 'status-cancelled'}">
            ${b.status}
          </span>
          ${b.status === 'Scheduled' ? `
            <div style="display:flex; gap:0.5rem; margin-top:0.5rem;">
              <button class="btn btn-secondary" style="padding:0.4rem 0.8rem; font-size:0.8rem;" onclick="openRescheduleModal('${b.id}', '${b.date}', '${b.dentistId}')">Reschedule</button>
              <button class="btn btn-accent" style="padding:0.4rem 0.8rem; font-size:0.8rem; background-color: var(--color-error);" onclick="handleCancel('${b.id}', '${b.patientPhone}')">Cancel</button>
            </div>
          ` : ''}
        </div>
      </div>
    `).join('')}
  `;
}

// Window actions to be globally callable from HTML buttons
window.handleCancel = function(bookingId, phone) {
  if (confirm(`Are you sure you want to cancel appointment ${bookingId}?`)) {
    const success = scheduler.cancelBooking(bookingId);
    if (success) {
      alert('Your appointment has been cancelled successfully.');
      renderUserBookings(phone);
    } else {
      alert('Error cancelling appointment.');
    }
  }
};

window.openRescheduleModal = function(bookingId, date, dentistId) {
  const modalHtml = `
    <div id="reschedule-modal" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center; z-index:2000;">
      <div style="background:var(--bg-card); padding:2.5rem; border-radius:var(--radius-lg); max-width:450px; width:90%; position:relative; box-shadow:var(--shadow-lg);">
        <h3 style="margin-bottom:1.5rem; font-family:var(--font-serif);">Reschedule Appointment</h3>
        <p style="font-size:0.9rem; margin-bottom:1.5rem;">Rescheduling ID: <strong>${bookingId}</strong></p>
        
        <div class="form-group">
          <label>Choose New Date</label>
          <input type="date" id="resched-date" class="form-control" value="${date}">
        </div>
        
        <div class="form-group">
          <label>Available Slots</label>
          <div id="resched-slots" class="slots-container"></div>
        </div>

        <div style="display:flex; gap:1rem; justify-content:flex-end; margin-top:2rem;">
          <button class="btn btn-secondary" onclick="closeRescheduleModal()">Cancel</button>
          <button id="btn-confirm-resched" class="btn btn-primary" disabled>Confirm Change</button>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHtml);
  
  // Set min/max constraints
  const dateInput = document.getElementById('resched-date');
  const today = new Date();
  dateInput.min = today.toISOString().split('T')[0];
  const maxDate = new Date();
  maxDate.setDate(today.getDate() + 60);
  dateInput.max = maxDate.toISOString().split('T')[0];

  let selectedReschedTime = '';

  const updateReschedSlots = () => {
    const slotsGrid = document.getElementById('resched-slots');
    const confirmBtn = document.getElementById('btn-confirm-resched');
    slotsGrid.innerHTML = '';
    confirmBtn.disabled = true;

    const val = dateInput.value;
    if (!val) return;

    const slots = scheduler.getAvailableSlots(val, dentistId);
    if (slots.length === 0) {
      slotsGrid.innerHTML = '<p style="color:var(--color-error); font-size:0.85rem;">No slots available.</p>';
      return;
    }

    slotsGrid.innerHTML = slots.map(s => `
      <button type="button" class="slot-btn" ${!s.available ? 'disabled' : ''} data-time="${s.time}">
        ${s.time}
      </button>
    `).join('');

    slotsGrid.querySelectorAll('.slot-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        slotsGrid.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedReschedTime = btn.dataset.time;
        confirmBtn.disabled = false;
      });
    });
  };

  dateInput.addEventListener('change', updateReschedSlots);
  updateReschedSlots(); // Initial render

  document.getElementById('btn-confirm-resched').addEventListener('click', () => {
    const newDate = dateInput.value;
    const newTime = selectedReschedTime;
    const updated = scheduler.rescheduleBooking(bookingId, newDate, newTime);
    if (updated) {
      alert(`Successfully rescheduled to ${formatDisplayDate(newDate)} at ${newTime}!`);
      closeRescheduleModal();
      renderUserBookings(updated.patientPhone);
    } else {
      alert('Error updating appointment.');
    }
  });
};

window.closeRescheduleModal = function() {
  const modal = document.getElementById('reschedule-modal');
  if (modal) modal.remove();
};
