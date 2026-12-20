
const $ = id => document.getElementById(id);

const weekdays = [
  "Montag", "Dienstag", "Mittwoch",
  "Donnerstag", "Freitag"
];

let lateDays = JSON.parse(
  localStorage.getItem("lateDays") ||
  "[false,false,false,false,false]"
);

let calendarDate = new Date();
calendarDate.setDate(1);

const holidays = [
  ["Sommerferien 2026", "2026-08-03", "2026-09-14"],
  ["Herbstferien 2026", "2026-11-02", "2026-11-06"],
  ["Weihnachtsferien 2026/27", "2026-12-24", "2027-01-08"],
  ["Frühjahrsferien 2027", "2027-02-08", "2027-02-12"],
  ["Osterferien 2027", "2027-03-22", "2027-04-02"],
  ["Pfingstferien 2027", "2027-05-18", "2027-05-28"],
  ["Sommerferien 2027", "2027-08-02", "2027-09-13"],
  ["Herbstferien 2027", "2027-11-02", "2027-11-05"],
  ["Weihnachtsferien 2027/28", "2027-12-24", "2028-01-07"],
  ["Frühjahrsferien 2028", "2028-02-28", "2028-03-03"],
  ["Osterferien 2028", "2028-04-10", "2028-04-21"],
  ["Pfingstferien 2028", "2028-06-06", "2028-06-16"],
  ["Sommerferien 2028", "2028-07-31", "2028-09-11"],
  ["Herbstferien 2028", "2028-10-30", "2028-11-03"],
  ["Weihnachtsferien 2028/29", "2028-12-23", "2029-01-05"],
  ["Frühjahrsferien 2029", "2029-02-12", "2029-02-16"],
  ["Osterferien 2029", "2029-03-26", "2029-04-06"],
  ["Pfingstferien 2029", "2029-05-22", "2029-06-01"],
  ["Sommerferien 2029", "2029-07-30", "2029-09-10"],
  ["Herbstferien 2029", "2029-10-29", "2029-11-02"],
  ["Weihnachtsferien 2029/30", "2029-12-24", "2030-01-04"],
  ["Frühjahrsferien 2030", "2030-03-04", "2030-03-08"],
  ["Osterferien 2030", "2030-04-15", "2030-04-26"],
  ["Pfingstferien 2030", "2030-06-11", "2030-06-21"],
  ["Sommerferien 2030", "2030-07-29", "2030-09-09"]
];

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDate(value) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function isHoliday(date) {
  const key = dateKey(date);

  return holidays.some(h =>
    key >= h[1] && key <= h[2]
  ) || getPublicHolidays(date.getFullYear()).has(key);
}

// Ostersonntag berechnen
function easterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;

  return new Date(year, month - 1, day);
}

function addDays(date, amount) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

function getPublicHolidays(year) {
  const easter = easterSunday(year);

  const dates = [
    `${year}-01-01`,
    `${year}-01-06`,
    `${year}-05-01`,
    `${year}-10-03`,
    `${year}-11-01`,
    `${year}-12-25`,
    `${year}-12-26`
  ];

  [-2, 1, 39, 50, 60].forEach(offset => {
    dates.push(dateKey(addDays(easter, offset)));
  });

  return new Set(dates);
}

function isSchoolDay(date) {
  const day = date.getDay();

  if (day === 0 || day === 6) return false;
  if (isHoliday(date)) return false;

  return true;
}

function getSchoolEnd(date) {
  const day = date.getDay();

  if (day === 0 || day === 6) return null;

  const late = lateDays[day - 1];
  const result = new Date(date);

  if (late) {
    result.setHours(15, 30, 0, 0);
  } else {
    result.setHours(13, 5, 0, 0);
  }

  return result;
}

function getNextSchoolEnd() {
  const now = new Date();

  for (let i = 0; i < 2500; i++) {
    const date = addDays(now, i);

    if (!isSchoolDay(date)) continue;

    const target = getSchoolEnd(date);

    if (target > now) return target;
  }

  return null;
}

function updateTimer() {
  const target = getNextSchoolEnd();

  if (!target) return;

  const now = new Date();
  const difference = Math.max(0, target - now);

  const days = Math.floor(difference / 86400000);
  const hours = Math.floor(difference / 3600000) % 24;
  const minutes = Math.floor(difference / 60000) % 60;
  const seconds = Math.floor(difference / 1000) % 60;

  $("days").textContent = String(days).padStart(2, "0");
  $("hours").textContent = String(hours).padStart(2, "0");
  $("minutes").textContent = String(minutes).padStart(2, "0");
  $("seconds").textContent = String(seconds).padStart(2, "0");

  $("targetInfo").textContent =
    "Nächster Schulschluss: " +
    target.toLocaleDateString("de-DE", {
      weekday: "long",
      day: "2-digit",
      month: "long"
    }) + " um " +
    target.toLocaleTimeString("de-DE", {
      hour: "2-digit",
      minute: "2-digit"
    }) + " Uhr";
}

// Schulzeiten einstellen

function renderWeekdays() {
  $("weekdayOptions").innerHTML = weekdays.map((day, i) => `
    <label class="weekday-option">
      <span>${day}</span>
      <input type="checkbox" data-day="${i}"
        ${lateDays[i] ? "checked" : ""}>
    </label>
  `).join("");
}

function openSettings() {
  renderWeekdays();
  $("settingsModal").classList.add("open");
}

function closeSettings() {
  $("settingsModal").classList.remove("open");
}

$("settingsBtn").addEventListener("click", openSettings);
$("closeModal").addEventListener("click", closeSettings);
$("cancelSettings").addEventListener("click", closeSettings);

$("saveSettings").addEventListener("click", () => {
  lateDays = weekdays.map((_, i) =>
    $("weekdayOptions").querySelector(
      `[data-day="${i}"]`
    ).checked
  );

  localStorage.setItem("lateDays", JSON.stringify(lateDays));

  closeSettings();
  updateTimer();
});

$("settingsModal").addEventListener("click", event => {
  if (event.target === $("settingsModal")) closeSettings();
});

// Dunkelmodus

$("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("light");

  localStorage.setItem(
    "lightMode",
    document.body.classList.contains("light")
  );
});

if (localStorage.getItem("lightMode") === "true") {
  document.body.classList.add("light");
}

// Vollbild

$("fullscreenBtn").addEventListener("click", async () => {
  if (!document.fullscreenElement) {
    try {
      await document.documentElement.requestFullscreen();
    } catch (error) {
      console.error("Vollbild nicht verfügbar:", error);
    }
  } else {
    await document.exitFullscreen();
  }
});

document.addEventListener("fullscreenchange", () => {
  document.body.classList.toggle(
    "fullscreen",
    Boolean(document.fullscreenElement)
  );

  $("fullscreenBtn").textContent =
    document.fullscreenElement
      ? "Vollbild verlassen"
      : "Vollbild";
});

// Kalender

function renderCalendar() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  $("monthName").textContent =
    calendarDate.toLocaleDateString("de-DE", {
      month: "long",
      year: "numeric"
    });

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let start = (firstDay.getDay() + 6) % 7;
  let html = "";

  for (let i = 0; i < start; i++) {
    html += '<div class="day empty"></div>';
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);

    const today = dateKey(date) === dateKey(new Date());
    const holiday = isHoliday(date);

    html += `
      <div class="day
        ${today ? "today" : ""}
        ${holiday ? "holiday" : ""}">
        ${day}
      </div>
    `;
  }

  $("calendarDays").innerHTML = html;
}

$("prevMonth").addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() - 1);
  renderCalendar();
});

$("nextMonth").addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() + 1);
  renderCalendar();
});

// Nächste Ferien anzeigen

function renderNextHolidays() {
  const today = dateKey(new Date());

  const upcoming = holidays
    .filter(h => h[2] >= today)
    .slice(0, 5);

  $("nextHolidays").innerHTML = upcoming.map(h => `
    <div class="holiday-item">
      <strong>${h[0]}</strong>
      <span>
        ${parseDate(h[1]).toLocaleDateString("de-DE")}
        –
        ${parseDate(h[2]).toLocaleDateString("de-DE")}
      </span>
    </div>
  `).join("");
}

// Mehr-Menü

$("moreBtn").addEventListener("click", () => {
  $("moreLinks").classList.toggle("open");
});

// Start

renderCalendar();
renderNextHolidays();
updateTimer();

setInterval(updateTimer, 1000);

// Kalender jeden Tag aktualisieren
setInterval(() => {
  renderCalendar();
  renderNextHolidays();
}, 60000);
