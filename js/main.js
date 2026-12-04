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
        // استدعاء دوال set لتفعيل الحماية عند إنشاء الكائن
        this.name = name;
        this.grade1 = grade1;
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    // حارس الأمان لاسم الطالب
    set name(value) {
        if (!value || value.trim() === "") {
            throw new Error("يرجى إدخال اسم الطالب بشكل صحيح (لا يمكن ترك الاسم فارغاً).");
        }
        this.#name = value.trim();
    }
    get name() {
        return this.#name;
    }

    // دالة مساعدة للتحقق من صحة الأرقام (من 0 إلى 100 وغير فارغة)
    #validateNumber(value, fieldName) {
        if (value === "" || value === null || isNaN(value)) {
            throw new Error(`حقل "${fieldName}" لا يمكن أن يكون فارغاً، يرجى إدخال رقم.`);
        }
        const num = Number(value);
        if (num < 0 || num > 100) {
            throw new Error(`قيمة "${fieldName}" غير صالحة (${num}). يجب أن تكون بين 0 و 100.`);
        }
        return num;
    }

    // حارس الأمان للدرجة الأولى
    set grade1(value) {
        this.#grade1 = this.#validateNumber(value, "درجة البرمجة");
    }
    get grade1() {
        return this.#grade1;
    }

    // حارس الأمان للدرجة الثانية
    set grade2(value) {
        this.#grade2 = this.#validateNumber(value, "درجة قواعد البيانات");
    }
    get grade2() {
        return this.#grade2;
    }

    // حارس الأمان للدرجة الثالثة
    set grade3(value) {
        this.#grade3 = this.#validateNumber(value, "درجة الشبكات");
    }
    get grade3() {
        return this.#grade3;
    }

    // حارس الأمان لنسبة الحضور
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
}

// ==========================================
// الخطوة 3: التفاعل مع الشاشة واصطياد الأخطاء (DOM & Try/Catch)
// ==========================================

// مصفوفة حفظ الطلاب
const studentsList = [];

// الإمساك بجميع عناصر الشاشة باستخدام getElementById
const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsListBox");
const studentsCountBadge = document.getElementById("studentsCountBadge");
const mercyReportBox = document.getElementById("mercyReportBox");

// دالة لعرض قائمة الطلاب على الشاشة
function renderStudentsList() {
    studentsCountBadge.textContent = `${studentsList.length} طلاب`;

    if (studentsList.length === 0) return;

    studentsListBox.innerHTML = "";
    studentsList.forEach((student, index) => {
        const avg = student.getAverage();
        // تحديد لون شارة المتوسط حسب الدرجة
        let badgeColor = "bg-success";
        if (avg < 40) badgeColor = "bg-danger";
        else if (avg >= 40 && avg <= 49) badgeColor = "bg-warning text-dark";

        studentsListBox.innerHTML += `
            <div class="student-item-card d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                    <h6 class="fw-bold mb-1 text-dark">
                        <span class="badge bg-secondary me-1">${index + 1}</span> ${student.name}
                    </h6>
                    <div class="small text-muted">
                        <span class="me-2"><i class="bi bi-code-slash text-success"></i> برمجة: <b>${student.grade1}</b></span>
                        <span class="me-2"><i class="bi bi-database text-warning"></i> بيانات: <b>${student.grade2}</b></span>
                        <span class="me-2"><i class="bi bi-hdd-network text-info"></i> شبكات: <b>${student.grade3}</b></span>
                        <span><i class="bi bi-calendar-check text-danger"></i> حضور: <b>${student.attendance}%</b></span>
                    </div>
                </div>
                <div class="text-end">
                    <span class="badge ${badgeColor} fs-6 px-3 py-2 rounded-pill">
                        المتوسط: ${avg}
                    </span>
                </div>
            </div>
        `;
    });
}

// برمجة حدث الضغط على زر "إضافة طالب"
addStudentBtn.onclick = function () {
    // إخفاء رسالة الخطأ السابقة إن وجدت
    errorBox.classList.add("d-none");
    errorBox.classList.remove("d-flex");
    errorBox.innerHTML = "";

    try {
        // محاولة إنشاء كائن جديد (سيقوم الكلاس بالتحقق من صحة البيانات)
        const newStudent = new Student(
            studentNameInput.value,
            grade1Input.value,
            grade2Input.value,
            grade3Input.value,
            attendanceInput.value
        );

        // إذا نجح الإنشاء، نضيف الطالب للمصفوفة
        studentsList.push(newStudent);

        // تحديث القائمة على الشاشة
        renderStudentsList();

        // تفريغ حقول الإدخال
        studentNameInput.value = "";
        grade1Input.value = "";
        grade2Input.value = "";
        grade3Input.value = "";
        attendanceInput.value = "";
        studentNameInput.focus();

    } catch (error) {
        // اصطياد الخطأ وعرضه في صندوق رسائل الخطأ باللون الأحمر على الشاشة
        errorBox.innerHTML = `<i class="bi bi-exclamation-triangle-fill fs-5"></i> <span>${error.message}</span>`;
        errorBox.classList.remove("d-none");
        errorBox.classList.add("d-flex");
    }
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

    // 2. Map: إضافة 5 درجات رأفة لمتوسط كل طالب تم استخراجه
    const boostedStudents = strugglingStudents.map(student => {
        const oldAvg = student.getAverage();
        const newAvg = Number((oldAvg + 5).toFixed(2));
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
                        <i class="bi bi-person-check-fill text-warning me-1"></i> ${s.name} 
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