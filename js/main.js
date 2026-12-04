// ==========================================
// الخطوة 2: الكبسلة وحماية البيانات (Classes & Encapsulation)
// ==========================================
class Student {
    // تعريف الحقول المخفية (Private Fields)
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

    // حارس الأمان لاسم الطالب
    set name(value) {
        if (!value || String(value).trim() === "") {
            throw new Error("يرجى إدخال اسم الطالب بشكل صحيح (لا يمكن ترك الاسم فارغاً).");
        }
        this.#name = String(value).trim();
    }
    get name() {
        return this.#name;
    }

    // دالة مساعدة للتحقق من صحة الأرقام (من 0 إلى 100 وغير فارغة)
    #validateNumber(value, fieldName) {
        if (value === "" || value === null || value === undefined || isNaN(Number(value))) {
            throw new Error(`حقل "${fieldName}" لا يمكن أن يكون فارغاً، يرجى إدخال رقم.`);
        }
        const num = Number(value);
        if (num < 0 || num > 100) {
            throw new Error(`قيمة "${fieldName}" غير صالحة (${num}). يجب أن تكون بين 0 و 100.`);
        }
        return num;
    }

    set grade1(value) {
        this.#grade1 = this.#validateNumber(value, "درجة البرمجة");
    }
    get grade1() {
        return this.#grade1;
    }

    set grade2(value) {
        this.#grade2 = this.#validateNumber(value, "درجة قواعد البيانات");
    }
    get grade2() {
        return this.#grade2;
    }

    set grade3(value) {
        this.#grade3 = this.#validateNumber(value, "درجة الشبكات");
    }
    get grade3() {
        return this.#grade3;
    }

    set attendance(value) {
        this.#attendance = this.#validateNumber(value, "نسبة الحضور");
    }
    get attendance() {
        return this.#attendance;
    }

    // دالة حساب متوسط درجات الطالب
    getAverage() {
        const avg = (this.#grade1 + this.#grade2 + this.#grade3) / 3;
        return Number(avg.toFixed(2));
    }

    // تحويل الكائن إلى صيغة قابلة للحفظ في localStorage
    toPlainObject() {
        return {
            name: this.#name,
            grade1: this.#grade1,
            grade2: this.#grade2,
            grade3: this.#grade3,
            attendance: this.#attendance
        };
    }
}

// ==========================================
// الخطوة 3: التفاعل مع الشاشة واصطياد الأخطاء (DOM & Try/Catch)
// ==========================================

const STORAGE_KEY = "tech_college_students_v1";
const studentsList = [];

// الإمساك بجميع عناصر الشاشة
const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");
const clearAllBtn = document.getElementById("clearAllBtn");
const gradesFileInput = document.getElementById("gradesFileInput");
const downloadSampleCsvBtn = document.getElementById("downloadSampleCsvBtn");

const searchStudentInput = document.getElementById("searchStudentInput");
const sortStudentsSelect = document.getElementById("sortStudentsSelect");

const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsListBox");
const studentsCountBadge = document.getElementById("studentsCountBadge");
const mercyReportBox = document.getElementById("mercyReportBox");

function showAlert(message, type = "danger") {
    const iconClass = type === "danger"
        ? "bi-exclamation-triangle-fill"
        : "bi-info-circle-fill";
    errorBox.className = `alert alert-${type} d-flex align-items-start gap-2 fw-semibold shadow-sm`;
    errorBox.innerHTML = `<i class="bi ${iconClass} fs-5 mt-1"></i><div>${message}</div>`;
}

function hideAlert() {
    errorBox.className = "alert alert-danger d-none align-items-start gap-2 fw-semibold shadow-sm";
    errorBox.innerHTML = "";
}

function saveToStorage() {
    try {
        const serialized = studentsList.map(s => s.toPlainObject());
        localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
    } catch (err) {
        console.warn("تعذر حفظ البيانات محلياً:", err);
    }
}

function loadFromStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return;

        parsed.forEach(item => {
            try {
                const student = new Student(
                    item.name,
                    item.grade1,
                    item.grade2,
                    item.grade3,
                    item.attendance
                );
                studentsList.push(student);
            } catch {
                // تجاهل أي سجل تالف في التخزين المحلي
            }
        });
    } catch (err) {
        console.warn("تعذر قراءة البيانات المحفوظة:", err);
    }
}

// دالة لعرض قائمة الطلاب على الشاشة (مع البحث والفرز وحالة القائمة الفارغة)
function renderStudentsList() {
    studentsCountBadge.textContent = `${studentsList.length} طلاب`;

    if (studentsList.length === 0) {
        studentsListBox.innerHTML = `
            <div class="text-center text-muted py-4">
                <i class="bi bi-inbox fs-1 d-block mb-2 text-secondary"></i>
                لا يوجد طلاب مسجلون حتى الآن. قم بإضافة طالب أو استيراد ملف درجات.
            </div>
        `;
        return;
    }

    const query = searchStudentInput.value.trim().toLowerCase();
    const sortMode = sortStudentsSelect.value;

    // ربط كل طالب بفهرسه الأصلي في studentsList حتى يظل الحذف دقيقاً
    let indexedStudents = studentsList.map((student, originalIndex) => ({
        student,
        originalIndex
    }));

    if (query) {
        indexedStudents = indexedStudents.filter(({ student }) =>
            student.name.toLowerCase().includes(query)
        );
    }

    if (sortMode === "avgDesc") {
        indexedStudents.sort((a, b) => b.student.getAverage() - a.student.getAverage());
    } else if (sortMode === "avgAsc") {
        indexedStudents.sort((a, b) => a.student.getAverage() - b.student.getAverage());
    } else if (sortMode === "nameAsc") {
        indexedStudents.sort((a, b) => a.student.name.localeCompare(b.student.name, "ar"));
    }

    if (indexedStudents.length === 0) {
        studentsListBox.innerHTML = `
            <div class="text-center text-muted py-4">
                <i class="bi bi-search fs-2 d-block mb-2 text-secondary"></i>
                لا توجد نتائج مطابقة للبحث عن "<strong>${escapeHtml(searchStudentInput.value.trim())}</strong>".
            </div>
        `;
        return;
    }

    studentsListBox.innerHTML = "";
    indexedStudents.forEach(({ student, originalIndex }) => {
        const avg = student.getAverage();
        let badgeColor = "bg-success";
        if (avg < 40) badgeColor = "bg-danger";
        else if (avg >= 40 && avg <= 49) badgeColor = "bg-warning text-dark";

        studentsListBox.innerHTML += `
            <div class="student-item-card d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                    <h6 class="fw-bold mb-1 text-dark">
                        <span class="badge bg-secondary me-1">${originalIndex + 1}</span> ${escapeHtml(student.name)}
                    </h6>
                    <div class="small text-muted">
                        <span class="me-2"><i class="bi bi-code-slash text-success"></i> برمجة: <b>${student.grade1}</b></span>
                        <span class="me-2"><i class="bi bi-database text-warning"></i> بيانات: <b>${student.grade2}</b></span>
                        <span class="me-2"><i class="bi bi-hdd-network text-info"></i> شبكات: <b>${student.grade3}</b></span>
                        <span><i class="bi bi-calendar-check text-danger"></i> حضور: <b>${student.attendance}%</b></span>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <span class="badge ${badgeColor} fs-6 px-3 py-2 rounded-pill">
                        المتوسط: ${avg}
                    </span>
                    <button type="button" class="btn btn-sm btn-outline-danger delete-student-btn" data-index="${originalIndex}" title="حذف الطالب">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

// حذف طالب مفرد عبر تفويض الحدث (Event Delegation)
studentsListBox.addEventListener("click", function (event) {
    const deleteBtn = event.target.closest(".delete-student-btn");
    if (!deleteBtn) return;

    const index = Number(deleteBtn.dataset.index);
    if (Number.isInteger(index) && index >= 0 && index < studentsList.length) {
        studentsList.splice(index, 1);
        saveToStorage();
        renderStudentsList();
    }
});

// تفريغ جميع الطلاب
clearAllBtn.onclick = function () {
    if (studentsList.length === 0) return;
    studentsList.length = 0;
    saveToStorage();
    hideAlert();
    renderStudentsList();
    mercyReportBox.innerHTML = `
        <div class="text-center text-muted py-3">
            <i class="bi bi-clipboard-data fs-2 d-block mb-2 text-warning"></i>
            اضغط على زر <strong>"تفعيل لجنة الرأفة"</strong> لفحص الطلاب المتعثرين (المتوسط من 40 إلى 49) وإصدار التقرير.
        </div>
    `;
};

searchStudentInput.addEventListener("input", renderStudentsList);
sortStudentsSelect.addEventListener("change", renderStudentsList);

// برمجة حدث الضغط على زر "إضافة طالب"
addStudentBtn.onclick = function () {
    hideAlert();

    try {
        const newStudent = new Student(
            studentNameInput.value,
            grade1Input.value,
            grade2Input.value,
            grade3Input.value,
            attendanceInput.value
        );

        studentsList.push(newStudent);
        saveToStorage();
        renderStudentsList();

        studentNameInput.value = "";
        grade1Input.value = "";
        grade2Input.value = "";
        grade3Input.value = "";
        attendanceInput.value = "";
        studentNameInput.focus();

    } catch (error) {
        showAlert(escapeHtml(error.message), "danger");
    }
};

// ==========================================
// استيراد الدرجات من ملف التصحيح (CSV / JSON)
// ==========================================
function parseCsvLines(csvText) {
    const lines = csvText
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => line.length > 0);

    if (lines.length === 0) return [];

    // دعم الفاصلة العادية أو الفاصلة المنقوطة
    const delimiter = lines[0].includes(";") ? ";" : ",";
    const firstCells = lines[0].split(delimiter).map(c => c.trim().toLowerCase());

    // تخطي سطر العناوين إن وُجد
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

gradesFileInput.addEventListener("change", function (event) {
    const file = event.target.files?.[0];
    if (!file) return;

    hideAlert();
    const reader = new FileReader();

    reader.onload = function (e) {
        const content = String(e.target?.result ?? "");
        let records = [];

        try {
            if (file.name.toLowerCase().endsWith(".json")) {
                const jsonData = JSON.parse(content);
                if (!Array.isArray(jsonData)) {
                    throw new Error("ملف JSON يجب أن يحتوي على مصفوفة [] من بيانات الطلاب.");
                }
                records = jsonData.map((item, idx) => ({
                    rowNumber: idx + 1,
                    name: item.name ?? item.studentName ?? "",
                    grade1: item.grade1 ?? item.programming ?? "",
                    grade2: item.grade2 ?? item.databases ?? "",
                    grade3: item.grade3 ?? item.networks ?? "",
                    attendance: item.attendance ?? ""
                }));
            } else {
                records = parseCsvLines(content);
            }

            if (records.length === 0) {
                throw new Error("الملف فارغ أو لا يحتوي على بيانات طلاب صالحة.");
            }

            let addedCount = 0;
            const skippedMessages = [];

            records.forEach(rec => {
                try {
                    const student = new Student(
                        rec.name,
                        rec.grade1,
                        rec.grade2,
                        rec.grade3,
                        rec.attendance
                    );
                    studentsList.push(student);
                    addedCount++;
                } catch (err) {
                    skippedMessages.push(`سطر ${rec.rowNumber}: ${err.message}`);
                }
            });

            saveToStorage();
            renderStudentsList();

            if (skippedMessages.length > 0) {
                const previewErrors = skippedMessages.slice(0, 4).map(m => `<li>${escapeHtml(m)}</li>`).join("");
                const extraNote = skippedMessages.length > 4
                    ? `<li>... و${skippedMessages.length - 4} أخطاء أخرى</li>`
                    : "";
                showAlert(
                    `تم استيراد <strong>${addedCount}</strong> طالب بنجاح، وتم تخطي <strong>${skippedMessages.length}</strong> سجل لوجود أخطاء:<ul class="mb-0 mt-1">${previewErrors}${extraNote}</ul>`,
                    "warning"
                );
            } else {
                showAlert(`تم استيراد <strong>${addedCount}</strong> طالب من ملف التصحيح بنجاح.`, "info");
            }

        } catch (error) {
            showAlert(`تعذر قراءة ملف التصحيح: ${escapeHtml(error.message)}`, "danger");
        } finally {
            gradesFileInput.value = "";
        }
    };

    reader.readAsText(file, "UTF-8");
});

// تنزيل ملف CSV تجريبي لمحاكاة مخرجات ماكينة التصحيح
downloadSampleCsvBtn.onclick = function () {
    const sampleCsv = [
        "name,grade1,grade2,grade3,attendance",
        "أحمد محمد محمود,45,42,48,90",
        "سارة علي حسن,41,44,43,85",
        "محمود إبراهيم السيد,78,82,75,95",
        "مريم خالد عبد الله,30,35,32,70"
    ].join("\n");

    const blob = new Blob(["\uFEFF" + sampleCsv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "omr_grades_sample.csv";
    link.click();
    URL.revokeObjectURL(url);
};

// ==========================================
// الخطوة 4: لجنة الرأفة (Array Methods & Template Literals)
// ==========================================
mercyBtn.onclick = function () {
    // 1. Filter: استخراج الطلاب الذين يقع متوسطهم بين 40 و 49
    const strugglingStudents = studentsList.filter(student => {
        const avg = student.getAverage();
        return avg >= 40 && avg <= 49;
    });

    // التحقق من وجود طلاب متعثرين لمنع القسمة على صفر
    if (strugglingStudents.length === 0) {
        mercyReportBox.innerHTML = `
            <div class="alert alert-info d-flex align-items-center gap-2 mb-0 fw-semibold">
                <i class="bi bi-info-circle-fill fs-4"></i>
                <div>لا يوجد طلاب متعثرون (متوسط درجاتهم بين 40 و 49) في القائمة الحالية لتطبيق الرأفة عليهم.</div>
            </div>
        `;
        return;
    }

    // 2. Map: إضافة 5 درجات رأفة لمتوسط كل طالب بحد أقصى 100
    const boostedStudents = strugglingStudents.map(student => {
        const oldAvg = student.getAverage();
        const newAvg = Math.min(100, Number((oldAvg + 5).toFixed(2)));
        return {
            name: student.name,
            oldAvg: oldAvg,
            newAvg: newAvg
        };
    });

    // 3. Reduce: جمع المتوسطات الجديدة ثم القسمة على عددهم لحساب المتوسط العام بعد الرأفة
    const totalNewAverages = boostedStudents.reduce((sum, item) => sum + item.newAvg, 0);
    const generalAverageAfterMercy = (totalNewAverages / boostedStudents.length).toFixed(2);

    // تجهيز قائمة أسماء الطلاب وتفاصيل درجاتهم للعرض
    const namesBadges = boostedStudents
        .map(s => `<span class="badge bg-dark text-white px-3 py-2 m-1 fs-6">
                        <i class="bi bi-person-check-fill text-warning me-1"></i> ${escapeHtml(s.name)}
                        <small class="text-info">(${s.oldAvg} ➔ ${s.newAvg})</small>
                    </span>`)
        .join("");

    // 4. الطباعة على الشاشة باستخدام Template Literals
    mercyReportBox.innerHTML = `
        <div class="row g-3 mb-3">
            <div class="col-md-6">
                <div class="stat-box border-warning">
                    <span class="text-muted small d-block mb-1">عدد الطلاب المستفيدين من الرأفة</span>
                    <h3 class="fw-extrabold text-warning mb-0">
                        <i class="bi bi-people-fill me-1"></i> ${boostedStudents.length} طلاب
                    </h3>
                </div>
            </div>
            <div class="col-md-6">
                <div class="stat-box border-success">
                    <span class="text-muted small d-block mb-1">المتوسط العام للدرجات بعد الرأفة (+5)</span>
                    <h3 class="fw-extrabold text-success mb-0">
                        <i class="bi bi-graph-up-arrow me-1"></i> ${generalAverageAfterMercy}
                    </h3>
                </div>
            </div>
        </div>
        <div class="p-3 bg-light rounded-3 border">
            <h6 class="fw-bold text-dark mb-2">
                <i class="bi bi-list-check text-primary me-1"></i> أسماء الطلاب المشمولين بقرار لجنة الرأفة:
            </h6>
            <div>${namesBadges}</div>
        </div>
    `;
};

// تحميل البيانات المحفوظة عند بدء تشغيل الصفحة
loadFromStorage();
renderStudentsList();
