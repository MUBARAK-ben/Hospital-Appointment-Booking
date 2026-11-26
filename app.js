const DOCTORS = [
  {
    id: "DR-01",
    name: "Dr. Amina Sani",
    initials: "AS",
    specialty: "General Medicine",
    qualification: "MBBS, FWACP",
    experience: "9 yrs exp",
    room: "Consult Room 1",
    fee: 10000,
    bio: "Primary care physician focused on acute outpatient assessments, chronic symptom management, and preventive health checkups."
  },
  {
    id: "DR-02",
    name: "Dr. Ibrahim Musa",
    initials: "IM",
    specialty: "Cardiology",
    qualification: "MBBS, FMCP (Cardiol.)",
    experience: "12 yrs exp",
    room: "Heart Clinic B",
    fee: 20000,
    bio: "Consults on hypertension evaluation, palpitations, chest discomfort screening, and long-term cardiovascular care."
  },
  {
    id: "DR-03",
    name: "Dr. Fatima Danjuma",
    initials: "FD",
    specialty: "Pediatrics",
    qualification: "MBBS, FWACP (Paed.)",
    experience: "8 yrs exp",
    room: "Pediatric Suite 2",
    fee: 12000,
    bio: "Dedicated to infants, children, and adolescents—covering fevers, growth checks, immunizations, and parental guidance."
  },
  {
    id: "DR-04",
    name: "Dr. Tunde Adeyemi",
    initials: "TA",
    specialty: "Dental",
    qualification: "BDS, FMCDS",
    experience: "7 yrs exp",
    room: "Dental Wing 1",
    fee: 15000,
    bio: "Provides routine dental exams, scaling and polishing, toothache evaluation, and restorative care."
  }
];

const DAILY_SLOTS = ["09:00", "10:00", "11:00", "13:00", "14:30", "16:00"];

const DEFAULT_BOOKINGS = [
  {
    ref: "CP-APT-401",
    doctorId: "DR-01",
    doctorName: "Dr. Amina Sani",
    specialty: "General Medicine",
    room: "Consult Room 1",
    fee: 10000,
    date: "2026-11-24",
    slot: "10:00",
    patientName: "Sadiq Abdullahi",
    patientPhone: "0803 512 9041",
    reason: "General checkup & fatigue",
    status: "Confirmed"
  }
];

let bookings = JSON.parse(localStorage.getItem("cp_doc_bookings") || "null") || structuredClone(DEFAULT_BOOKINGS);
let activeSpecialty = "all";

function saveBookings() {
  localStorage.setItem("cp_doc_bookings", JSON.stringify(bookings));
  document.getElementById("myBookingsCount").textContent = bookings.length;
}

function formatNaira(amount) {
  return "₦" + Number(amount || 0).toLocaleString("en-NG");
}

function isSlotBooked(doctorId, dateStr, slotStr) {
  return bookings.some(
    (b) => b.doctorId === doctorId && b.date === dateStr && b.slot === slotStr && b.status === "Confirmed"
  );
}

// Render Doctors Directory
function renderDoctors() {
  const q = document.getElementById("doctorSearchInput").value.trim().toLowerCase();
  const todayStr = new Date().toISOString().slice(0, 10);

  const filtered = DOCTORS.filter((d) => {
    const matchSpec = activeSpecialty === "all" || d.specialty === activeSpecialty;
    const matchQ =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.specialty.toLowerCase().includes(q) ||
      d.qualification.toLowerCase().includes(q) ||
      d.bio.toLowerCase().includes(q);
    return matchSpec && matchQ;
  });

  document.getElementById("doctorsGrid").innerHTML = filtered
    .map((d) => {
      const openToday = DAILY_SLOTS.filter((s) => !isSlotBooked(d.id, todayStr, s)).length;
      return `
        <article class="doctor-card">
          <div class="doctor-top">
            <div class="doctor-avatar">${d.initials}</div>
            <div>
              <span class="specialty-tag">${d.specialty}</span>
              <h3 style="font-size:1.08rem">${d.name}</h3>
              <div class="muted-text" style="font-size:0.8rem">${d.qualification}</div>
            </div>
          </div>

          <p class="muted-text">${d.bio}</p>

          <div class="doctor-meta">
            <div><span>Experience</span><strong>${d.experience}</strong></div>
            <div><span>Clinic Room</span><strong>${d.room}</strong></div>
            <div><span>Consult Fee</span><strong>${formatNaira(d.fee)}</strong></div>
            <div><span>Slots Today</span><strong>${openToday} open</strong></div>
          </div>

          <button type="button" class="btn btn-accent btn-block" style="margin-top:auto" data-book-doc="${d.id}">
            Book Appointment
          </button>
        </article>
      `;
    })
    .join("");
}

// Booking Modal
const bookingModal = document.getElementById("bookingModal");

function openBookingModal(doctorId) {
  const doc = DOCTORS.find((d) => d.id === doctorId);
  if (!doc) return;

  const defaultDate = new Date().toISOString().slice(0, 10);
  let chosenSlot = "";

  document.getElementById("bookingModalTitle").textContent = `Book ${doc.name}`;
  document.getElementById("bookingModalBody").innerHTML = `
    <p class="muted-text" style="margin-bottom:0.85rem">
      <strong>${doc.specialty}</strong> &bull; ${doc.room} &bull; Fee: <strong>${formatNaira(doc.fee)}</strong>
    </p>

    <form id="appointmentBookingForm" class="form-stack">
      <div class="field">
        <label for="apptDateInput">Select Appointment Date *</label>
        <input type="date" id="apptDateInput" name="date" value="${defaultDate}" min="${defaultDate}" required />
      </div>

      <div class="field">
        <label>Select Open Time Slot *</label>
        <div id="slotPickerGrid" class="slots-grid"></div>
      </div>

      <div class="field">
        <label for="patientNameInput">Patient Full Name *</label>
        <input type="text" id="patientNameInput" name="patientName" placeholder="e.g. Abdullah Mubarak" required />
      </div>

      <div class="field">
        <label for="patientPhoneInput">Phone / WhatsApp Number *</label>
        <input type="tel" id="patientPhoneInput" name="patientPhone" placeholder="e.g. 08131904476" required />
      </div>

      <div class="field">
        <label for="visitReasonInput">Reason for Visit *</label>
        <input type="text" id="visitReasonInput" name="reason" placeholder="Symptoms, checkup, or follow-up" required />
      </div>

      <button type="submit" id="confirmApptBtn" class="btn btn-accent btn-block" disabled>
        Confirm Appointment
      </button>
    </form>

    <div id="bookingConfirmationBox" class="booking-confirm hidden"></div>
  `;

  const dateInput = document.getElementById("apptDateInput");
  const slotGrid = document.getElementById("slotPickerGrid");
  const confirmBtn = document.getElementById("confirmApptBtn");

  function drawSlots() {
    const dateVal = dateInput.value;
    chosenSlot = "";
    confirmBtn.disabled = true;

    slotGrid.innerHTML = DAILY_SLOTS.map((slot) => {
      const booked = isSlotBooked(doc.id, dateVal, slot);
      return `
        <button type="button" class="slot-btn" data-slot-val="${slot}" ${booked ? "disabled" : ""}>
          ${slot}${booked ? " (Booked)" : ""}
        </button>
      `;
    }).join("");
  }

  slotGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-slot-val]");
    if (!btn || btn.disabled) return;
    slotGrid.querySelectorAll(".slot-btn").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    chosenSlot = btn.dataset.slotVal;
    confirmBtn.disabled = false;
  });

  dateInput.addEventListener("change", drawSlots);
  drawSlots();

  document.getElementById("appointmentBookingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!chosenSlot) return;

    const fd = new FormData(e.target);
    const ref = "CP-APT-" + Math.floor(500 + Math.random() * 499);
    const newBooking = {
      ref,
      doctorId: doc.id,
      doctorName: doc.name,
      specialty: doc.specialty,
      room: doc.room,
      fee: doc.fee,
      date: fd.get("date"),
      slot: chosenSlot,
      patientName: fd.get("patientName").trim(),
      patientPhone: fd.get("patientPhone").trim(),
      reason: fd.get("reason").trim(),
      status: "Confirmed"
    };

    bookings.unshift(newBooking);
    saveBookings();
    renderDoctors();

    e.target.classList.add("hidden");
    const box = document.getElementById("bookingConfirmationBox");
    box.innerHTML = `
      <strong>Appointment Confirmed!</strong><br />
      Reference ID: <strong>${newBooking.ref}</strong><br />
      Clinician: ${newBooking.doctorName} (${newBooking.room})<br />
      Date &amp; Time: <strong>${newBooking.date} at ${newBooking.slot}</strong><br />
      Patient: ${newBooking.patientName}
    `;
    box.classList.remove("hidden");
  });

  bookingModal.classList.remove("hidden");
}

document.getElementById("closeBookingModalBtn").addEventListener("click", () => bookingModal.classList.add("hidden"));
bookingModal.addEventListener("click", (e) => {
  if (e.target === bookingModal) bookingModal.classList.add("hidden");
});

// My Appointments Drawer
const bookingsDrawer = document.getElementById("bookingsDrawer");

function renderBookingsDrawer() {
  const bodyEl = document.getElementById("bookingsDrawerBody");
  bodyEl.innerHTML = bookings.length
    ? bookings
        .map((b) => {
          const isConfirmed = b.status === "Confirmed";
          return `
            <div class="booking-item">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.25rem">
                <strong>${b.ref}</strong>
                <span class="status-pill ${!isConfirmed ? "cancelled" : ""}">${b.status}</span>
              </div>
              <strong>${b.doctorName}</strong> <span class="muted-text">(${b.specialty})</span>
              <div style="margin-top:0.25rem"><strong>${b.date} &bull; ${b.slot}</strong> &bull; ${b.room}</div>
              <div class="muted-text">Patient: ${b.patientName} (${b.patientPhone})</div>
              <div class="muted-text">Reason: ${b.reason}</div>
              ${
                isConfirmed
                  ? `<button type="button" class="btn btn-danger-outline btn-sm" style="margin-top:0.6rem" data-cancel-ref="${b.ref}">Cancel Appointment</button>`
                  : ""
              }
            </div>
          `;
        })
        .join("")
    : `<p class="muted-text">No appointments booked yet.</p>`;
}

document.getElementById("openMyBookingsBtn").addEventListener("click", () => {
  renderBookingsDrawer();
  bookingsDrawer.classList.remove("hidden");
});

document.getElementById("closeBookingsDrawerBtn").addEventListener("click", () => bookingsDrawer.classList.add("hidden"));
bookingsDrawer.addEventListener("click", (e) => {
  if (e.target === bookingsDrawer) bookingsDrawer.classList.add("hidden");
});

// Filters & Delegated Clicks
document.getElementById("specialtyPills").addEventListener("click", (e) => {
  const pill = e.target.closest("[data-specialty]");
  if (!pill) return;
  document.querySelectorAll("#specialtyPills .pill").forEach((p) => p.classList.remove("active"));
  pill.classList.add("active");
  activeSpecialty = pill.dataset.specialty;
  renderDoctors();
});

document.getElementById("doctorSearchInput").addEventListener("input", renderDoctors);

document.addEventListener("click", (e) => {
  const bookBtn = e.target.closest("[data-book-doc]");
  if (bookBtn) {
    openBookingModal(bookBtn.dataset.bookDoc);
    return;
  }

  const cancelBtn = e.target.closest("[data-cancel-ref]");
  if (cancelBtn) {
    const target = bookings.find((b) => b.ref === cancelBtn.dataset.cancelRef);
    if (target) {
      target.status = "Cancelled";
      saveBookings();
      renderDoctors();
      renderBookingsDrawer();
    }
  }
});

saveBookings();
renderDoctors();