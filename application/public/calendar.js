// NAVIGATION
function navigate(page) {
  window.location.href = page;
}

//CONFIG
const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const hours = [
  "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00", "16:00", 
  "17:00", "18:00", "19:00","20:00", "21:00",
  "22:00", "23:00", "00:00"
];

const calendar = document.getElementById("calendar");

//BUILD GRID FOR CALENDAR
function buildCalendar() {
  // Top left empty
  calendar.appendChild(createCell("", "header"));

  // Day headers
  days.forEach(day => {
    calendar.appendChild(createCell(day, "header"));
  });

  // Time rows
  hours.forEach(hour => {
    calendar.appendChild(createCell(formatHour(hour), "time"));

    days.forEach(day => {
      const cell = createCell("", "cell");
      cell.dataset.day = day;
      cell.dataset.time = hour;
      calendar.appendChild(cell);
    });
  });
}

// CREATE CELL FOR NEW CLASS
function createCell(text, className) {
  const div = document.createElement("div");
  div.className = className;
  div.innerText = text;
  return div;
}

//FORMAT TIME SO IT'S NOT MILITARY TIME
function formatHour(hour) {
  let h = parseInt(hour.split(":")[0]);
  // Midnight will display 12AM instead of 12PM
  let suffix = h >= 12 ? "PM" : "AM";
  let displayHour = h % 12;
  if (displayHour === 0) displayHour = 12;
  return displayHour + ":00 " + suffix;
}

// LOAD PINNED COURSES
function loadPinnedCourses() {
  const courses = JSON.parse(localStorage.getItem("pinnedCourses")) || [];

  const PX_PER_HOUR = 80; // matches grid height from css (80px)
  const PX_PER_MIN = PX_PER_HOUR / 60; // converts minutes to pixels for accurancy

  courses.forEach(course => {
    const startCell = findCell(course.day, course.startTime.slice(0,5));
    if (!startCell) return;

    const startHour = parseInt(course.startTime.split(":")[0]);
    const startMin = parseInt(course.startTime.split(":")[1]);

    const endHour = parseInt(course.endTime.split(":")[0]);
    const endMin = parseInt(course.endTime.split(":")[1]);

    // position inside starting cell
    const top = startMin * PX_PER_MIN;

    // total duration
    const durationMinutes = ((endHour - startHour) * 60) + (endMin - startMin);
    const height = durationMinutes * PX_PER_MIN;

    const event = document.createElement("div");
    event.className = "event-block";

    event.style.top = top + "px";
    event.style.height = height + "px";

    event.innerHTML = `
      <strong>${course.code}</strong><br>
      ${course.professor || "TBA"}<br>
      ${course.location || "TBA"}<br>
      ${formatAMPM(course.startTime)} - ${formatAMPM(course.endTime)}
    `;

    startCell.appendChild(event);
  });
}

//FIND CELL
function findCell(day, time) {
  return [...document.querySelectorAll(".cell")]
    .find(c => c.dataset.day === day && c.dataset.time === time);
}
// AI SUGGESTION DONT OVERLAP WITH PINNED COURSE
//Check if a time slot overlaps with any pinned course
function isTimeBlocked(day, hour) {
  const courses = JSON.parse(localStorage.getItem("pinnedCourses")) || [];

  const cellHour = parseInt(hour.split(":")[0]);

  return courses.some(course => {
    if (course.day !== day) return false;

    const startHour = parseInt(course.startTime.split(":")[0]);
    const endHour = parseInt(course.endTime.split(":")[0]);

    // block entire hour range
    return cellHour >= startHour && cellHour < endHour;
  });
}

//GENERATE AI SUGGESTIONS 
function generateSuggestions() {
  document.querySelectorAll(".cell").forEach(cell => {
    const day = cell.dataset.day;
    const time = cell.dataset.time;

    // skip if course exists here
    if (isTimeBlocked(day, time)) return;

    // also skip if already has content
    if (cell.children.length > 0) return;

    if (Math.random() > 0.7) {

      const suggestion = document.createElement("div");
      suggestion.className = "suggestion";

      suggestion.innerHTML = `
        Suggested Study Session<br>
        <button onclick="acceptSuggestion(this)">Accept</button>
        <button onclick="dismissSuggestion(this)">Dismiss</button>
      `;

      cell.appendChild(suggestion);
    }
  });
}

//ACCEPT
function acceptSuggestion(btn) {
  const box = btn.parentElement;
  box.className = "event";
  box.innerHTML = "Study Session";
}

//DISMISS
function dismissSuggestion(btn) {
  btn.parentElement.remove();
}

function formatAMPM(time) {
  let [h, m] = time.split(":");
  h = parseInt(h);

  let suffix = h >= 12 ? "PM" : "AM";
  let display = h % 12;
  if (display === 0) display = 12;

  return `${display}:${m} ${suffix}`;
}

//INIT
buildCalendar();
loadPinnedCourses();
generateSuggestions();

// Refresh when page is revisited
window.addEventListener("focus", () => {
  document.getElementById("calendar").innerHTML = "";
  buildCalendar();
  loadPinnedCourses();
  generateSuggestions();
});