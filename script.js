const subjects = [];
const timetable = document.getElementById('timetable');
const subjectForm = document.getElementById('subjectForm');
const generateBtn = document.getElementById('generateBtn');
const resetBtn = document.getElementById('resetBtn');
const saveBtn = document.getElementById('saveBtn');
const loadBtn = document.getElementById('loadBtn');
const exportBtn = document.getElementById('exportBtn');

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const hours = Array.from({ length: 10 }, (_, i) => i + 8); // 8 AM to 5 PM

// Add subject to list on form submit
subjectForm.addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('subjectName').value.trim();
  const duration = Number(document.getElementById('duration').value);
  const startTime = document.getElementById('startTime').value;
  const daySelect = document.getElementById('daySelect');
  const selectedDays = Array.from(daySelect.selectedOptions).map(o => o.value);

  if (!name || duration <= 0 || selectedDays.length === 0 || !startTime) {
    alert('Please fill all fields with valid values.');
    return;
  }

  const startHour = parseInt(startTime.split(':')[0]);

  if (startHour < 8 || (startHour + duration) > 18) {
    alert('Start time and duration must fit between 8:00 and 18:00.');
    return;
  }

  subjects.push({ name, duration, days: selectedDays, startHour });
  subjectForm.reset();
  alert(`Subject "${name}" (${duration} hour(s)) at ${startTime} added for days: ${selectedDays.join(', ')}`);
});

// Generate timetable grid
function generateTimetable() {
  timetable.innerHTML = '';

  timetable.appendChild(createCell('', 'header'));
  days.forEach(day => timetable.appendChild(createCell(day, 'header')));

  for (let hour of hours) {
    timetable.appendChild(createCell(formatHour(hour), 'time-col'));
    for (let day of days) {
      const cellSubject = findSubjectAtTime(day, hour);
      if (cellSubject.conflict) {
        let cell = createCell(cellSubject.name, 'subject-conflict');
        cell.title = 'Conflict detected!';
        timetable.appendChild(cell);
      } else if (cellSubject.name) {
        let cell = createCell(cellSubject.name, 'subject-cell');
        timetable.appendChild(cell);
      } else {
        timetable.appendChild(createCell(''));
      }
    }
  }
}

// Format hour for display
function formatHour(h) {
  let suffix = h >= 12 ? 'PM' : 'AM';
  let hour12 = h > 12 ? h - 12 : h;
  if (hour12 === 0) hour12 = 12;
  return `${hour12}:00 ${suffix}`;
}

// Find subjects occupying a time slot, check conflict
function findSubjectAtTime(day, hour) {
  const occupying = [];
  subjects.forEach(subject => {
    if (subject.days.includes(day)) {
      for (let i = 0; i < subject.duration; i++) {
        if (subject.startHour + i === hour) {
          occupying.push(subject.name);
        }
      }
    }
  });
  if (occupying.length > 1) {
    return { name: occupying.join(' / '), conflict: true };
  } else if (occupying.length === 1) {
    return { name: occupying[0], conflict: false };
  }
  return { name: '', conflict: false };
}

// Create timetable cell
function createCell(text, className = '') {
  const cell = document.createElement('div');
  cell.className = 'cell';
  if (className) cell.classList.add(className);
  cell.textContent = text;
  return cell;
}

// Button event listeners
generateBtn.addEventListener('click', () => {
  if (subjects.length === 0) {
    alert('Add at least one subject first.');
    return;
  }
  generateTimetable();
});

resetBtn.addEventListener('click', () => {
  if (confirm('Are you sure you want to reset timetable and subjects?')) {
    subjects.length = 0;
    timetable.innerHTML = '';
  }
});

saveBtn.addEventListener('click', () => {
  if (subjects.length === 0) {
    alert('Nothing to save.');
    return;
  }
  localStorage.setItem('timetableSubjects', JSON.stringify(subjects));
  alert('Timetable saved successfully.');
});

loadBtn.addEventListener('click', () => {
  const data = localStorage.getItem('timetableSubjects');
  if (!data) {
    alert('No saved timetable found.');
    return;
  }
  subjects.length = 0;
  const loaded = JSON.parse(data);
  loaded.forEach(s => subjects.push(s));
  alert('Timetable loaded. Click "Generate Timetable" to view.');
});

exportBtn.addEventListener('click', () => {
  if (subjects.length === 0) {
    alert('No subjects to export.');
    return;
  }
  let csvContent = "Time," + days.join(",") + "\n";
  for (let hour of hours) {
    let row = [formatHour(hour)];
    days.forEach(day => {
      const cellSubject = findSubjectAtTime(day, hour);
      row.push(cellSubject.name);
    });
    csvContent += row.join(",") + "\n";
  }
  const encodedUri = encodeURI("data:text/csv;charset=utf-8," + csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "timetable.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});
