
// PARENTTEACHER CONNECT
// WD-SCH-002 | DAS-SCH-002

// 1. DATA STORAGE

const defaultData = {
    parents: [],
    teachers: [],
    students: [],
    messages: [],
    academic: [],
    attendance: [],
    fees: [],
    events: [],
    meetings: [],
    homework: [],
    behavior: [],
    gallery: []
};

let data = loadData();
let currentUser = null;

function loadData() {
    let saved = localStorage.getItem("parentTeacherData");

    if (saved) {
        return { ...defaultData, ...JSON.parse(saved) };
    }

    return JSON.parse(JSON.stringify(defaultData));
}

function saveData() {
    localStorage.setItem("parentTeacherData", JSON.stringify(data));
}

// 2. LOGIN AND LOGOUT

document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let name = document.getElementById("loginName").value;
    let role = document.getElementById("loginRole").value;

    currentUser = { name, role };

    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("mainApp").classList.remove("hidden");

    document.getElementById("userInfo").textContent =
        name + " (" + role + ")";

    showPage("dashboard");
});

function logout() {
    document.getElementById("mainApp").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");

    document.getElementById("loginForm").reset();
    currentUser = null;
}

// 3. PAGE NAVIGATION

function showPage(page) {
    document.querySelectorAll(".page").forEach(function(section) {
        section.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    if (page === "dashboard") {
        updateDashboard();
    }

    if (page === "reports") {
        updateReports();
    }

    renderAll();
}

// 4. TABLE CREATION

function createTable(container, type, fields) {
    let records = data[type];

    let html = "<table><tr>";

    fields.forEach(function(field) {
        html += "<th>" + field + "</th>";
    });

    html += "<th>Actions</th></tr>";

    records.forEach(function(record) {
        html += "<tr>";

        fields.forEach(function(field) {
            let value = record[field] ?? "";

            if (field === "status") {
                html += "<td><span>" + escapeHTML(value) + "</span></td>";
            } else if (field === "amount") {
                html += "<td>₹" + Number(value).toLocaleString("en-IN") + "</td>";
            } else if (field === "image") {
                html += "<td><a href='" + escapeHTML(value) +
                    "' target='_blank'>View Image</a></td>";
            } else {
                html += "<td>" + escapeHTML(value) + "</td>";
            }
        });

        html += `<td>
            <button onclick="editRecord('${type}',${record.id})">Edit</button>
            <button class="delete" onclick="deleteRecord('${type}',${record.id})">Delete</button>
        `;

        if (type === "fees" && record.status !== "Paid") {
            html += `<button onclick="payFee(${record.id})">Pay</button>`;
        }

        if (type === "messages" && record.status === "Unread") {
            html += `<button onclick="markRead(${record.id})">Mark Read</button>`;
        }

        html += "</td></tr>";
    });

    html += "</table>";

    document.getElementById(container).innerHTML =
        records.length ? html : "<p>No records available.</p>";
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(c) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[c];
    });
}

// 5. ADD RECORD

function addRecord(type, record) {
    record.id = Date.now();

    data[type].push(record);

    saveData();
    renderAll();
    updateDashboard();

    alert("Record added successfully!");
}

// 6. EDIT RECORD

function editRecord(type, id) {
    let record = data[type].find(function(item) {
        return item.id === id;
    });

    if (!record) return;

    let fields = Object.keys(record).filter(field => field !== "id");

    let updated = {};

    for (let field of fields) {
        let value = prompt("Enter " + field, record[field]);

        if (value === null) return;

        updated[field] = value;
    }

    data[type] = data[type].map(function(item) {
        if (item.id === id) {
            return { ...item, ...updated };
        }

        return item;
    });

    saveData();
    renderAll();
    updateDashboard();

    alert("Record updated successfully!");
}

// 7. DELETE RECORD

function deleteRecord(type, id) {
    if (!confirm("Are you sure you want to delete this record?")) {
        return;
    }

    data[type] = data[type].filter(function(item) {
        return item.id !== id;
    });

    saveData();
    renderAll();
    updateDashboard();

    alert("Record deleted successfully!");
}

// 8. PARENT REGISTRATION

document.getElementById("parentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    addRecord("parents", {
        name: parentName.value,
        email: parentEmail.value,
        phone: parentPhone.value,
        children: parentChildren.value,
        address: parentAddress.value
    });

    this.reset();
});

// 9. TEACHER REGISTRATION

document.getElementById("teacherForm").addEventListener("submit", function(e) {
    e.preventDefault();

    addRecord("teachers", {
        name: teacherName.value,
        subject: teacherSubject.value,
        class: teacherClass.value,
        email: teacherEmail.value,
        phone: teacherPhone.value,
        availability: teacherAvailability.value
    });

    this.reset();
});

// 10. STUDENT REGISTRATION

document.getElementById("studentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    addRecord("students", {
        name: studentName.value,
        class: studentClass.value,
        section: studentSection.value,
        parent: studentParent.value,
        teacher: studentTeacher.value,
        email: studentEmail.value
    });

    this.reset();
});

// 11. MESSAGING SYSTEM

document.getElementById("messageForm").addEventListener("submit", function(e) {
    e.preventDefault();

    addRecord("messages", {
        sender: messageSender.value,
        receiver: messageReceiver.value,
        subject: messageSubject.value,
        body: messageBody.value,
        date: new Date().toLocaleString(),
        status: "Unread"
    });

    this.reset();
});

function markRead(id) {
    let message = data.messages.find(item => item.id === id);

    if (message) {
        message.status = "Read";
        saveData();
        renderAll();
        updateDashboard();
    }
}

// 12. ACADEMIC PROGRESS

document.getElementById("academicForm").addEventListener("submit", function(e) {
    e.preventDefault();

    addRecord("academic", {
        student: academicStudent.value,
        subject: academicSubject.value,
        marks: academicMarks.value,
        total: academicTotal.value,
        grade: academicGrade.value,
        feedback: academicFeedback.value
    });

    this.reset();
});

// 13. ATTENDANCE TRACKING

document.getElementById("attendanceForm").addEventListener("submit", function(e) {
    e.preventDefault();

    addRecord("attendance", {
        student: attendanceStudent.value,
        date: attendanceDate.value,
        status: attendanceStatus.value
    });

    this.reset();
});

// 14. FEE MANAGEMENT

document.getElementById("feeForm").addEventListener("submit", function(e) {
    e.preventDefault();

    addRecord("fees", {
        student: feeStudent.value,
        fee_type: feeType.value,
        amount: feeAmount.value,
        due_date: feeDueDate.value,
        status: feeStatus.value
    });

    this.reset();
});

function payFee(id) {
    let fee = data.fees.find(item => item.id === id);

    if (fee && confirm("Confirm simulated fee payment?")) {
        fee.status = "Paid";
        fee.paid_date = new Date().toISOString().slice(0, 10);

        saveData();
        renderAll();
        updateDashboard();

        alert("Demo payment marked as successful!");
    }
}

// 15. EVENTS AND ANNOUNCEMENTS

document.getElementById("eventForm").addEventListener("submit", function(e) {
    e.preventDefault();

    addRecord("events", {
        title: eventTitle.value,
        date: eventDate.value,
        type: eventType.value,
        description: eventDescription.value
    });

    this.reset();
});

// 16. MEETING SCHEDULER

document.getElementById("meetingForm").addEventListener("submit", function(e) {
    e.preventDefault();

    addRecord("meetings", {
        parent: meetingParent.value,
        teacher: meetingTeacher.value,
        date: meetingDate.value,
        time: meetingTime.value,
        agenda: meetingAgenda.value,
        status: "Scheduled"
    });

    this.reset();
});

// 17. HOMEWORK MANAGEMENT

document.getElementById("homeworkForm").addEventListener("submit", function(e) {
    e.preventDefault();

    addRecord("homework", {
        title: homeworkTitle.value,
        subject: homeworkSubject.value,
        student: homeworkStudent.value,
        due_date: homeworkDue.value,
        status: "Pending"
    });

    this.reset();
});

// 18. BEHAVIOR TRACKING

document.getElementById("behaviorForm").addEventListener("submit", function(e) {
    e.preventDefault();

    addRecord("behavior", {
        student: behaviorStudent.value,
        date: behaviorDate.value,
        category: behaviorCategory.value,
        note: behaviorNote.value
    });

    this.reset();
});

// 19. PHOTO GALLERY

document.getElementById("galleryForm").addEventListener("submit", function(e) {
    e.preventDefault();

    addRecord("gallery", {
        title: galleryTitle.value,
        image: galleryURL.value,
        date: galleryDate.value
    });

    this.reset();
});

function renderGallery() {
    let html = "";

    data.gallery.forEach(function(item) {
        html += `
            <div class="gallery-item">
                <img src="${escapeHTML(item.image)}"
                     alt="${escapeHTML(item.title)}">
                <h3>${escapeHTML(item.title)}</h3>
                <p>${escapeHTML(item.date)}</p>
                <button class="delete"
                    onclick="deleteRecord('gallery',${item.id})">
                    Delete
                </button>
            </div>
        `;
    });

    document.getElementById("galleryTable").innerHTML =
        html || "<p>No photos available.</p>";
}

// 20. DASHBOARD

function updateDashboard() {
    document.getElementById("parentCount").textContent =
        data.parents.length;

    document.getElementById("teacherCount").textContent =
        data.teachers.length;

    document.getElementById("studentCount").textContent =
        data.students.length;

    document.getElementById("messageCount").textContent =
        data.messages.filter(item => item.status === "Unread").length;

    let updates = "";

    data.events.slice(-5).reverse().forEach(function(event) {
        updates += `<p><b>${escapeHTML(event.title)}</b> -
                    ${escapeHTML(event.description)}</p>`;
    });

    data.messages.slice(-3).reverse().forEach(function(message) {
        updates += `<p>New message: ${escapeHTML(message.subject)}</p>`;
    });

    document.getElementById("recentUpdates").innerHTML =
        updates || "<p>No recent updates.</p>";

    let meetings = "";

    data.meetings.filter(item => item.status === "Scheduled")
        .forEach(function(meeting) {
            meetings += `<p>${escapeHTML(meeting.parent)} with
                ${escapeHTML(meeting.teacher)} -
                ${escapeHTML(meeting.date)} at
                ${escapeHTML(meeting.time)}</p>`;
        });

    document.getElementById("upcomingMeetings").innerHTML =
        meetings || "<p>No upcoming meetings.</p>";
}

// 21. REPORTS

function updateReports() {
    document.getElementById("reportStudents").textContent =
        data.students.length;

    document.getElementById("reportAttendance").textContent =
        data.attendance.length;

    document.getElementById("reportFees").textContent =
        data.fees.filter(item => item.status === "Paid").length;

    let present = data.attendance.filter(item =>
        item.status === "Present").length;

    let total = data.attendance.length;

    let percentage = total ?
        ((present / total) * 100).toFixed(2) : 0;

    document.getElementById("reportDetails").innerHTML = `
        <h3>School Report Summary</h3>
        <p>Total Parents: ${data.parents.length}</p>
        <p>Total Teachers: ${data.teachers.length}</p>
        <p>Total Students: ${data.students.length}</p>
        <p>Total Academic Records: ${data.academic.length}</p>
        <p>Attendance Percentage: ${percentage}%</p>
        <p>Paid Fees: ${data.fees.filter(x => x.status === "Paid").length}</p>
        <p>Pending Fees: ${data.fees.filter(x => x.status !== "Paid").length}</p>
        <p>Total Messages: ${data.messages.length}</p>
        <p>Total Meetings: ${data.meetings.length}</p>
    `;
}

// 22. CSV EXPORT

function exportCSV() {
    let rows = [["Module", "Record"]];

    Object.keys(data).forEach(function(type) {
        data[type].forEach(function(record) {
            rows.push([type, JSON.stringify(record)]);
        });
    });

    let csv = rows.map(function(row) {
        return row.map(function(value) {
            return '"' + String(value).replace(/"/g, '""') + '"';
        }).join(",");
    }).join("\n");

    let blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    let link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "ParentTeacher_Report.csv";
    link.click();

    URL.revokeObjectURL(link.href);
}

// 23. DARK MODE

function toggleDarkMode() {
    document.body.classList.toggle("dark");

    localStorage.setItem(
        "parentTeacherDark",
        document.body.classList.contains("dark") ? "on" : "off"
    );
}

// 24. SEARCH PARENTS

document.getElementById("parentSearch").addEventListener("input", function() {
    let search = this.value.toLowerCase();

    let filtered = data.parents.filter(function(parent) {
        return Object.values(parent).some(value =>
            String(value).toLowerCase().includes(search)
        );
    });

    createTableFromRecords("parentTable", "parents", filtered,
        ["name", "email", "phone", "children", "address"]);
});

// 25. RENDER ALL TABLES

function renderAll() {
    createTable("parentTable", "parents",
        ["name", "email", "phone", "children", "address"]);

    createTable("teacherTable", "teachers",
        ["name", "subject", "class", "email", "phone", "availability"]);

    createTable("studentTable", "students",
        ["name", "class", "section", "parent", "teacher", "email"]);

    createTable("messageTable", "messages",
        ["sender", "receiver", "subject", "body", "date", "status"]);

    createTable("academicTable", "academic",
        ["student", "subject", "marks", "total", "grade", "feedback"]);

    createTable("attendanceTable", "attendance",
        ["student", "date", "status"]);

    createTable("feeTable", "fees",
        ["student", "fee_type", "amount", "due_date", "status"]);

    createTable("eventTable", "events",
        ["title", "date", "type", "description"]);

    createTable("meetingTable", "meetings",
        ["parent", "teacher", "date", "time", "agenda", "status"]);

    createTable("homeworkTable", "homework",
        ["title", "subject", "student", "due_date", "status"]);

    createTable("behaviorTable", "behavior",
        ["student", "date", "category", "note"]);

    renderGallery();
}

// Helper for filtered search results
function createTableFromRecords(container, type, records, fields) {
    let oldRecords = data[type];
    data[type] = records;
    createTable(container, type, fields);
    data[type] = oldRecords;
}

// 26. INITIAL SETTINGS

if (localStorage.getItem("parentTeacherDark") === "on") {
    document.body.classList.add("dark");
}

renderAll();
