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

    // تطبيق درجات الرأفة (+5) على درجات المواد بحد أقصى 100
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

const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsListBox");
const mercyReportBox = document.getElementById("mercyReportBox");

function hideError() {
    errorBox.className = "alert alert-danger d-none fw-semibold";
    errorBox.textContent = "";
}

function showError(message) {
    errorBox.className = "alert alert-danger d-block fw-semibold";
    errorBox.textContent = message;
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
    studentsListBox.innerHTML = "";
    studentsList.forEach((student, index) => {
        const avg = student.getAverage();
        const hasFailedSubject =
            student.grade1 < 50 || student.grade2 < 50 || student.grade3 < 50;
        const isStudentFailed = hasFailedSubject || avg < 50;

        studentsListBox.innerHTML += `
            <div class="student-item-card ${isStudentFailed ? "has-failed-subject" : ""} d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                    <div class="fw-bold text-navy">
                        ${index + 1}. ${student.name}
                        ${isStudentFailed ? `<span class="badge bg-danger ms-1">راسب</span>` : `<span class="badge bg-success ms-1">ناجح</span>`}
                    </div>
                    <div class="small text-muted d-flex flex-wrap gap-3 mt-1">
                        ${formatSubjectGrade("المادة 1", student.grade1)}
                        ${formatSubjectGrade("المادة 2", student.grade2)}
                        ${formatSubjectGrade("المادة 3", student.grade3)}
                        <span>الحضور: <b>${student.attendance}%</b></span>
                    </div>
                </div>
                <span class="badge ${isStudentFailed ? "bg-danger" : "bg-navy"} px-3 py-2 rounded-pill">
                    المتوسط: ${avg}
                </span>
            </div>
        `;
    });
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
        showError(error.message);
    }
};

// ==========================================
// الخطوة 4: لجنة الرأفة (Array Methods & Template Literals)
// ==========================================
mercyBtn.onclick = function () {
    // 1. Filter: استخراج الطلاب الذين يقع متوسط درجاتهم بين 40 و 49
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

    // 2. Map: تحديث درجات المواد وإضافة 5 درجات رأفة لمتوسط كل طالب مستحق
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

    // إعادة رسم قائمة الطلاب لتعكس التعديل وتزيل حالة "راسب" عن المستفيدين
    renderStudents();

    // 3. Reduce: جمع المتوسطات الجديدة ثم القسمة على عددهم
    const totalBoosted = boostedStudents.reduce((sum, item) => sum + item.updatedAvg, 0);
    const averageAfterMercy = (totalBoosted / boostedStudents.length).toFixed(2);

    const namesHtml = boostedStudents
        .map(item => `<span class="badge bg-navy px-3 py-2 m-1">${item.name} (${item.oldAvg} ➔ ${item.updatedAvg})</span>`)
        .join("");

    // 4. الطباعة على الشاشة باستخدام Template Literals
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
