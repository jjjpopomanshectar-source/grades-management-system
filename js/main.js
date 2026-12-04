// ==========================================
// الخطوة 2: الكبسلة وحماية البيانات (Classes & Encapsulation)
// ==========================================
class Student {
    #name;
    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, grade1, grade2, grade3, attendance) {
        this.name = name;
        this.grade1 = grade1;
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    set name(value) {
        if (!value || String(value).trim() === "") {
            throw new Error("يرجى إدخال اسم الطالب ولا يمكن تركه فارغاً.");
        }
        this.#name = String(value).trim();
    }
    get name() {
        return this.#name;
    }

    #validateScore(value, fieldLabel) {
        if (value === "" || value === null || value === undefined || isNaN(Number(value))) {
            throw new Error(`يرجى إدخال قيمة رقمية في حقل "${fieldLabel}" ولا يمكن تركه فارغاً.`);
        }
        const num = Number(value);
        if (num < 0 || num > 100) {
            throw new Error(`قيمة "${fieldLabel}" (${num}) غير صحيحة، يجب أن تكون بين 0 و 100.`);
        }
        return num;
    }

    set grade1(value) {
        this.#grade1 = this.#validateScore(value, "درجة المادة 1");
    }
    get grade1() {
        return this.#grade1;
    }

    set grade2(value) {
        this.#grade2 = this.#validateScore(value, "درجة المادة 2");
    }
    get grade2() {
        return this.#grade2;
    }

    set grade3(value) {
        this.#grade3 = this.#validateScore(value, "درجة المادة 3");
    }
    get grade3() {
        return this.#grade3;
    }

    set attendance(value) {
        this.#attendance = this.#validateScore(value, "نسبة الحضور");
    }
    get attendance() {
        return this.#attendance;
    }

    getAverage() {
        return Number(((this.#grade1 + this.#grade2 + this.#grade3) / 3).toFixed(2));
    }

    updateDetails(name, grade1, grade2, grade3, attendance) {
        this.name = name;
        this.grade1 = grade1;
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    applyMercyBoost(points = 5) {
        this.grade1 = Math.min(100, Number((this.#grade1 + points).toFixed(2)));
        this.grade2 = Math.min(100, Number((this.#grade2 + points).toFixed(2)));
        this.grade3 = Math.min(100, Number((this.#grade3 + points).toFixed(2)));
        return this.getAverage();
    }
}

// ==========================================
// الخطوة 3: التفاعل مع الشاشة واصطياد الأخطاء (DOM & Try/Catch)
// ==========================================
const studentsList = [];
let editingStudentIndex = null;

const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");

const gradesFileInput = document.getElementById("gradesFileInput");
const downloadSampleCsvBtn = document.getElementById("downloadSampleCsvBtn");
const clearAllBtn = document.getElementById("clearAllBtn");
const searchStudentInput = document.getElementById("searchStudentInput");
const sortStudentsSelect = document.getElementById("sortStudentsSelect");
const studentsCountBadge = document.getElementById("studentsCountBadge");

const editStudentBox = document.getElementById("editStudentBox");
const editStudentNameInput = document.getElementById("editStudentName");
const editGrade1Input = document.getElementById("editGrade1");
const editGrade2Input = document.getElementById("editGrade2");
const editGrade3Input = document.getElementById("editGrade3");
const editAttendanceInput = document.getElementById("editAttendance");
const saveEditBtn = document.getElementById("saveEditBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const cancelEditBtnFooter = document.getElementById("cancelEditBtnFooter");

const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsListBox");
const mercyReportBox = document.getElementById("mercyReportBox");

function hideError() {
    if (!errorBox) return;
    errorBox.className = "alert alert-danger d-none fw-semibold";
    errorBox.innerHTML = "";
}

function showError(message, type = "danger") {
    if (!errorBox) return;
    errorBox.className = `alert alert-${type} d-block fw-semibold`;
    errorBox.innerHTML = message;
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function updateCountBadge() {
    if (studentsCountBadge) {
        studentsCountBadge.textContent = `${studentsList.length} طلاب`;
    }
}

function closeEditPanel() {
    editingStudentIndex = null;
    if (editStudentBox) {
        editStudentBox.classList.add("d-none");
    }
}

function openEditPanel(index) {
    const student = studentsList[index];
    if (!student || !editStudentBox) return;

    hideError();
    editingStudentIndex = index;
    editStudentNameInput.value = student.name;
    editGrade1Input.value = student.grade1;
    editGrade2Input.value = student.grade2;
    editGrade3Input.value = student.grade3;
    editAttendanceInput.value = student.attendance;

    editStudentBox.classList.remove("d-none");
    editStudentNameInput.focus();
}

function formatSubjectGrade(label, grade) {
    if (grade < 50) {
        return `
            <span class="failed-subject-text fw-bold">
                ${label}: ${grade} <span class="badge bg-danger ms-1">راسب</span>
            </span>
        `;
    }
    return `<span>${label}: <b>${grade}</b></span>`;
}

function renderStudents() {
    updateCountBadge();
    if (!studentsListBox) return;

    const query = searchStudentInput ? searchStudentInput.value.trim().toLowerCase() : "";
    const sortMode = sortStudentsSelect ? sortStudentsSelect.value : "default";

    let items = studentsList.map((student, idx) => ({ student, idx }));

    if (query) {
        items = items.filter(({ student }) =>
            student.name.toLowerCase().includes(query)
        );
    }

    if (sortMode === "avgDesc") {
        items.sort((a, b) => b.student.getAverage() - a.student.getAverage());
    } else if (sortMode === "avgAsc") {
        items.sort((a, b) => a.student.getAverage() - b.student.getAverage());
    } else if (sortMode === "nameAsc") {
        items.sort((a, b) => a.student.name.localeCompare(b.student.name, "ar"));
    }

    if (items.length === 0) {
        studentsListBox.innerHTML = `
            <div class="text-center text-muted py-4">
                <i class="bi bi-inbox fs-1 d-block mb-2 text-secondary"></i>
                لا يوجد طلاب معروضون حالياً. قم بإضافة طالب أو استيراد ملف درجات.
            </div>
        `;
        return;
    }

    studentsListBox.innerHTML = "";
    items.forEach(({ student, idx }) => {
        const avg = student.getAverage();
        const hasFailedSubject =
            student.grade1 < 50 || student.grade2 < 50 || student.grade3 < 50;
        const isStudentFailed = hasFailedSubject || avg < 50;

        studentsListBox.innerHTML += `
            <div class="student-item-card ${isStudentFailed ? "has-failed-subject" : ""} d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                    <div class="fw-bold text-navy">
                        ${idx + 1}. ${escapeHtml(student.name)}
                        ${isStudentFailed ? `<span class="badge bg-danger ms-1">راسب</span>` : `<span class="badge bg-success ms-1">ناجح</span>`}
                    </div>
                    <div class="small text-muted d-flex flex-wrap gap-3 mt-1">
                        ${formatSubjectGrade("المادة 1", student.grade1)}
                        ${formatSubjectGrade("المادة 2", student.grade2)}
                        ${formatSubjectGrade("المادة 3", student.grade3)}
                        <span>الحضور: <b>${student.attendance}%</b></span>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <span class="badge ${isStudentFailed ? "bg-danger" : "bg-navy"} px-3 py-2 rounded-pill">
                        المتوسط: ${avg}
                    </span>
                    <button type="button" class="btn btn-sm btn-outline-navy edit-student-btn" data-index="${idx}" title="تعديل الدرجات">
                        <i class="bi bi-pencil-square me-1"></i> تعديل
                    </button>
                </div>
            </div>
        `;
    });
}

if (studentsListBox) {
    studentsListBox.addEventListener("click", function (event) {
        const editBtn = event.target.closest(".edit-student-btn");
        if (!editBtn) return;

        const idx = Number(editBtn.dataset.index);
        if (Number.isInteger(idx) && idx >= 0 && idx < studentsList.length) {
            openEditPanel(idx);
        }
    });
}

if (saveEditBtn) {
    saveEditBtn.onclick = function () {
        hideError();
        if (editingStudentIndex === null || !studentsList[editingStudentIndex]) return;

        try {
            const targetStudent = studentsList[editingStudentIndex];
            targetStudent.updateDetails(
                editStudentNameInput.value,
                editGrade1Input.value,
                editGrade2Input.value,
                editGrade3Input.value,
                editAttendanceInput.value
            );

            closeEditPanel();
            renderStudents();
            showError(`تم تحديث بيانات ودرجات <strong>${escapeHtml(targetStudent.name)}</strong> بنجاح.`, "info");
        } catch (error) {
            showError(escapeHtml(error.message), "danger");
        }
    };
}

if (cancelEditBtn) {
    cancelEditBtn.onclick = closeEditPanel;
}

if (cancelEditBtnFooter) {
    cancelEditBtnFooter.onclick = closeEditPanel;
}

addStudentBtn.onclick = function () {
    hideError();

    try {
        const student = new Student(
            studentNameInput.value,
            grade1Input.value,
            grade2Input.value,
            grade3Input.value,
            attendanceInput.value
        );

        studentsList.push(student);
        renderStudents();

        studentNameInput.value = "";
        grade1Input.value = "";
        grade2Input.value = "";
        grade3Input.value = "";
        attendanceInput.value = "";
        studentNameInput.focus();
    } catch (error) {
        showError(escapeHtml(error.message), "danger");
    }
};

// ==========================================
// استيراد ملفات التصحيح (CSV / JSON) والبحث والفرز
// ==========================================
function parseCsvLines(csvText) {
    const lines = csvText
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => line.length > 0);

    if (lines.length === 0) return [];

    const delimiter = lines[0].includes(";") ? ";" : ",";
    const firstCells = lines[0].split(delimiter).map(c => c.trim().toLowerCase());
    const startIndex = (firstCells.includes("name") || firstCells.includes("الاسم")) ? 1 : 0;
    const rows = [];

    for (let i = startIndex; i < lines.length; i++) {
        const cols = lines[i].split(delimiter).map(c => c.trim());
        rows.push({
            rowNumber: i + 1,
            name: cols[0] ?? "",
            grade1: cols[1] ?? "",
            grade2: cols[2] ?? "",
            grade3: cols[3] ?? "",
            attendance: cols[4] ?? ""
        });
    }
    return rows;
}

if (gradesFileInput) {
    gradesFileInput.addEventListener("change", function (event) {
        const file = event.target.files?.[0];
        if (!file) return;

        hideError();
        const reader = new FileReader();

        reader.onload = function (e) {
            const content = String(e.target?.result ?? "");
            let records = [];

            try {
                if (file.name.toLowerCase().endsWith(".json")) {
                    const parsed = JSON.parse(content);
                    if (!Array.isArray(parsed)) {
                        throw new Error("ملف JSON يجب أن يحتوي على مصفوفة [] من الطلاب.");
                    }
                    records = parsed.map((item, idx) => ({
                        rowNumber: idx + 1,
                        name: item.name ?? "",
                        grade1: item.grade1 ?? "",
                        grade2: item.grade2 ?? "",
                        grade3: item.grade3 ?? "",
                        attendance: item.attendance ?? ""
                    }));
                } else {
                    records = parseCsvLines(content);
                }

                if (records.length === 0) {
                    throw new Error("الملف فارغ أو لا يحتوي على بيانات صالحة.");
                }

                let added = 0;
                const errors = [];

                records.forEach(rec => {
                    try {
                        const s = new Student(
                            rec.name,
                            rec.grade1,
                            rec.grade2,
                            rec.grade3,
                            rec.attendance
                        );
                        studentsList.push(s);
                        added++;
                    } catch (err) {
                        errors.push(`سطر ${rec.rowNumber}: ${err.message}`);
                    }
                });

                renderStudents();

                if (errors.length > 0) {
                    const errItems = errors.slice(0, 4).map(msg => `<li>${escapeHtml(msg)}</li>`).join("");
                    showError(
                        `تم استيراد <strong>${added}</strong> طالب، وتم تخطي <strong>${errors.length}</strong> سجل:<ul class="mb-0 mt-1">${errItems}</ul>`,
                        "warning"
                    );
                } else {
                    showError(`تم استيراد <strong>${added}</strong> طالب من الملف بنجاح.`, "info");
                }
            } catch (err) {
                showError(`تعذر قراءة الملف: ${escapeHtml(err.message)}`, "danger");
            } finally {
                gradesFileInput.value = "";
            }
        };

        reader.readAsText(file, "UTF-8");
    });
}

if (downloadSampleCsvBtn) {
    downloadSampleCsvBtn.onclick = function () {
        const sampleCsv = [
            "name,grade1,grade2,grade3,attendance",
            "أحمد محمد محمود,45,42,48,90",
            "سارة علي حسن,41,44,43,85",
            "محمود إبراهيم السيد,78,82,75,95",
            "مريم خالد عبد الله,30,35,32,70",
            "كريم طارق حسن,46,44,45,88"
        ].join("\n");

        const blob = new Blob(["\uFEFF" + sampleCsv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "grades_sample.csv";
        a.click();
        URL.revokeObjectURL(url);
    };
}

if (clearAllBtn) {
    clearAllBtn.onclick = function () {
        studentsList.length = 0;
        closeEditPanel();
        hideError();
        renderStudents();
        if (mercyReportBox) {
            mercyReportBox.innerHTML = "";
        }
    };
}

if (searchStudentInput) {
    searchStudentInput.addEventListener("input", renderStudents);
}

if (sortStudentsSelect) {
    sortStudentsSelect.addEventListener("change", renderStudents);
}

// ==========================================
// الخطوة 4: لجنة الرأفة (Array Methods & Template Literals)
// ==========================================
mercyBtn.onclick = function () {
    const strugglingStudents = studentsList.filter(student => {
        const avg = student.getAverage();
        return avg >= 40 && avg <= 49;
    });

    if (strugglingStudents.length === 0) {
        mercyReportBox.innerHTML = `
            <div class="alert alert-info mb-0 fw-semibold">
                لا يوجد طلاب متعثرون (متوسط درجاتهم بين 40 و 49) لتطبيق لجنة الرأفة عليهم.
            </div>
        `;
        return;
    }

    const boostedStudents = strugglingStudents.map(student => {
        const oldAvg = student.getAverage();
        student.applyMercyBoost(5);
        const updatedAvg = Number((oldAvg + 5).toFixed(2));
        return {
            name: student.name,
            oldAvg: oldAvg,
            updatedAvg: updatedAvg
        };
    });

    renderStudents();

    const totalBoosted = boostedStudents.reduce((sum, item) => sum + item.updatedAvg, 0);
    const averageAfterMercy = (totalBoosted / boostedStudents.length).toFixed(2);

    const namesHtml = boostedStudents
        .map(item => `<span class="badge bg-navy px-3 py-2 m-1">${escapeHtml(item.name)} (${item.oldAvg} ➔ ${item.updatedAvg})</span>`)
        .join("");

    mercyReportBox.innerHTML = `
        <div class="row g-3 mb-3">
            <div class="col-sm-6">
                <div class="stat-box">
                    <div class="small text-muted mb-1">عدد الطلاب المتعثرين المشمولين بالرأفة</div>
                    <div class="fs-4 fw-bold text-navy">${boostedStudents.length}</div>
                </div>
            </div>
            <div class="col-sm-6">
                <div class="stat-box">
                    <div class="small text-muted mb-1">المتوسط العام بعد الرأفة</div>
                    <div class="fs-4 fw-bold text-gold">${averageAfterMercy}</div>
                </div>
            </div>
        </div>
        <div class="p-3 bg-light rounded border">
            <div class="fw-bold text-navy mb-2">أسماء الطلاب بعد تطبيق الرأفة (+5):</div>
            <div>${namesHtml}</div>
        </div>
    `;
};

renderStudents();
