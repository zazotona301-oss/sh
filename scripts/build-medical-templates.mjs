/**
 * يبني حزمة القوالب الطبية:
 *  - public/templates/medical/templates.json   (النسخة اللي التطبيق بيقراها)
 *  - templates/medical/<id>.md                 (نسخة Markdown لكل قالب)
 *  - templates/medical/README.md               (فهرس الحزمة)
 *
 * التشغيل: node scripts/build-medical-templates.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ROOT = process.cwd();

/* ---------- متغيرات مشتركة ---------- */
const V = {
  clinic_header: { name: 'clinic_header', label_ar: 'ترويسة العيادة', label_en: 'Clinic header', type: 'text', required: true, example: 'عيادة د. أحمد — 15 شارع الهرم، الجيزة — ت: 0100 000 0000' },
  doctor_signature: { name: 'doctor_signature', label_ar: 'توقيع الطبيب', label_en: 'Doctor signature', type: 'text', required: true, example: 'د. أحمد محمد — أخصائي باطنة' },
  disclaimer: { name: 'disclaimer', label_ar: 'تنويه المراجعة', label_en: 'Disclaimer', type: 'text', required: false, example: 'تم إصدار هذا المستند بعد مراجعة الطبيب المعالج واعتماده.' },
  patient_name: { name: 'patient_name', label_ar: 'اسم المريض', label_en: 'Patient name', type: 'text', required: true, example: 'محمد علي' },
  patient_age: { name: 'patient_age', label_ar: 'السن', label_en: 'Age', type: 'number', required: false, example: '34' },
  patient_sex: { name: 'patient_sex', label_ar: 'النوع', label_en: 'Sex', type: 'select', options: ['ذكر', 'أنثى'], required: false, example: 'ذكر' },
  file_no: { name: 'file_no', label_ar: 'رقم الملف', label_en: 'File no.', type: 'text', required: false, example: 'P-1042' },
  visit_date: { name: 'visit_date', label_ar: 'تاريخ الكشف', label_en: 'Visit date', type: 'date', required: true, example: '2026-11-30' },
};

const patientBlock = {
  type: 'fields',
  columns: 2,
  items: [
    ['اسم المريض', '{{patient_name}}'],
    ['رقم الملف', '{{file_no}}'],
    ['السن', '{{patient_age}}'],
    ['النوع', '{{patient_sex}}'],
  ],
};

const signBlock = {
  type: 'signature',
  right: 'التاريخ: {{visit_date}}',
  left: '{{doctor_signature}}',
};

const disclaimerBlock = { type: 'disclaimer', value: '{{disclaimer}}' };

/* ---------- القوالب ---------- */
const templates = [
  {
    template_id: 'soap_note_v1',
    category: 'كشف',
    title_ar: 'ورقة الكشف السريع (SOAP)',
    title_en: 'SOAP Note',
    variables: [V.patient_name, V.patient_age, V.patient_sex, V.file_no, V.visit_date, V.clinic_header, V.doctor_signature, V.disclaimer,
      { name: 'chief_complaint', label_ar: 'الشكوى الرئيسية', label_en: 'Chief complaint', type: 'multiline', required: true, example: 'ألم بالبطن من يومين مع غثيان' },
      { name: 'examination', label_ar: 'الفحص السريري', label_en: 'Examination', type: 'multiline', required: true, example: 'الوعي تام، الضغط 120/80، البطن لين مع ألم بسيط أسفل يمين' },
      { name: 'diagnosis', label_ar: 'التشخيص', label_en: 'Diagnosis', type: 'multiline', required: true, example: 'التهاب معدة حاد' },
      { name: 'plan', label_ar: 'خطة العلاج', label_en: 'Plan', type: 'multiline', required: true, example: 'نظام غذائي خفيف + مضاد حموضة 20 مجم قبل الأكل + مراجعة بعد أسبوع' },
    ],
    layout_structure: {
      header: ['ترويسة العيادة في أعلى الصفحة', 'عنوان المستند وتاريخ الكشف'],
      body: ['بيانات المريض في صندوق من سطرين', 'أربعة أقسام مرقّمة: الشكوى، الفحص، التشخيص، الخطة'],
      tables: [],
      footer: ['سطر التوقيع والتاريخ', 'تنويه المراجعة في أسفل الصفحة بخط صغير'],
    },
    default_content: [
      { type: 'text', value: '{{clinic_header}}', style: 'header' },
      { type: 'heading', value: 'ورقة كشف طبي (SOAP)' },
      { type: 'fields', columns: 2, items: [['اسم المريض', '{{patient_name}}'], ['رقم الملف', '{{file_no}}'], ['السن', '{{patient_age}}'], ['النوع', '{{patient_sex}}']] },
      { type: 'section', title: '1) الشكوى الرئيسية', value: '{{chief_complaint}}' },
      { type: 'section', title: '2) الفحص السريري', value: '{{examination}}' },
      { type: 'section', title: '3) التشخيص', value: '{{diagnosis}}' },
      { type: 'section', title: '4) خطة العلاج', value: '{{plan}}' },
      signBlock,
      disclaimerBlock,
    ],
  },
  {
    template_id: 'vitals_sheet_v1',
    category: 'كشف',
    title_ar: 'ورقة العلامات الحيوية',
    title_en: 'Vitals Sheet',
    variables: [V.patient_name, V.patient_age, V.file_no, V.visit_date, V.clinic_header, V.doctor_signature, V.disclaimer,
      { name: 'bp', label_ar: 'ضغط الدم', label_en: 'Blood pressure', type: 'text', required: true, example: '120/80' },
      { name: 'hr', label_ar: 'النبض', label_en: 'Heart rate', type: 'number', required: true, example: '78' },
      { name: 'temp', label_ar: 'الحرارة', label_en: 'Temperature', type: 'number', required: true, example: '37.2' },
      { name: 'weight', label_ar: 'الوزن (كجم)', label_en: 'Weight', type: 'number', required: true, example: '82' },
      { name: 'height', label_ar: 'الطول (سم)', label_en: 'Height', type: 'number', required: true, example: '174' },
      { name: 'bmi', label_ar: 'مؤشر كتلة الجسم', label_en: 'BMI', type: 'number', required: false, example: '27.1' },
      { name: 'spo2', label_ar: 'تشبع الأكسجين', label_en: 'SpO2', type: 'number', required: false, example: '98' },
    ],
    layout_structure: {
      header: ['ترويسة العيادة', 'عنوان: ورقة العلامات الحيوية'],
      body: ['بيانات المريض', 'جدول قياسات: القياس، القيمة، المعدل الطبيعي، ملاحظة'],
      tables: ['جدول 7 صفوف للقياسات'],
      footer: ['التوقيع والتاريخ', 'تنويه المراجعة'],
    },
    default_content: [
      { type: 'text', value: '{{clinic_header}}', style: 'header' },
      { type: 'heading', value: 'ورقة العلامات الحيوية' },
      { type: 'fields', columns: 2, items: [['اسم المريض', '{{patient_name}}'], ['رقم الملف', '{{file_no}}'], ['السن', '{{patient_age}}'], ['تاريخ الكشف', '{{visit_date}}']] },
      { type: 'table', columns: [{ key: 'item', label: 'القياس' }, { key: 'value', label: 'القيمة' }, { key: 'normal', label: 'المعدل الطبيعي' }, { key: 'note', label: 'ملاحظة' }], rows: [
        ['ضغط الدم', '{{bp}}', '120/80 مم زئبق', ''],
        ['النبض', '{{hr}}', '60 – 100 / دقيقة', ''],
        ['الحرارة', '{{temp}}', '36.5 – 37.5 °م', ''],
        ['الوزن', '{{weight}} كجم', '—', ''],
        ['الطول', '{{height}} سم', '—', ''],
        ['مؤشر كتلة الجسم', '{{bmi}}', '18.5 – 24.9', ''],
        ['تشبع الأكسجين', '{{spo2}}%', '95% أو أكثر', ''],
      ] },
      signBlock,
      disclaimerBlock,
    ],
  },
  {
    template_id: 'prescription_v1',
    category: 'مستندات',
    title_ar: 'روشتة طبية',
    title_en: 'Prescription',
    variables: [V.patient_name, V.patient_age, V.patient_sex, V.file_no, V.visit_date, V.clinic_header, V.doctor_signature, V.disclaimer,
      { name: 'diagnosis', label_ar: 'التشخيص', label_en: 'Diagnosis', type: 'text', required: false, example: 'التهاب معدة حاد' },
      { name: 'drug_name', label_ar: 'اسم الدواء', label_en: 'Drug name', type: 'text', required: true, example: 'Omeprazole' },
      { name: 'strength', label_ar: 'التركيز', label_en: 'Strength', type: 'text', required: true, example: '20 mg' },
      { name: 'dosage', label_ar: 'الجرعة', label_en: 'Dosage', type: 'text', required: true, example: 'قرص' },
      { name: 'frequency', label_ar: 'التكرار', label_en: 'Frequency', type: 'text', required: true, example: 'مرة يوميًا قبل الفطار' },
      { name: 'duration', label_ar: 'المدة', label_en: 'Duration', type: 'text', required: true, example: '7 أيام' },
      { name: 'notes', label_ar: 'تعليمات الاستخدام', label_en: 'Instructions', type: 'multiline', required: false, example: 'قبل الأكل بنصف ساعة' },
      { name: 'followup_date', label_ar: 'موعد الاستشارة القادم', label_en: 'Follow-up date', type: 'date', required: false, example: '2026-12-07' },
    ],
    layout_structure: {
      header: ['ترويسة العيادة', 'عنوان: روشتة طبية'],
      body: ['بيانات المريض والتشخيص', 'جدول أدوية: الدواء، التركيز، الجرعة، التكرار، المدة، تعليمات', 'خانة موعد الاستشارة القادمة'],
      tables: ['جدول 5 صفوف للأدوية'],
      footer: ['التوقيع والتاريخ', 'تنويه المراجعة'],
    },
    default_content: [
      { type: 'text', value: '{{clinic_header}}', style: 'header' },
      { type: 'heading', value: 'روشتة طبية' },
      { type: 'fields', columns: 2, items: [['اسم المريض', '{{patient_name}}'], ['السن / النوع', '{{patient_age}} / {{patient_sex}}'], ['رقم الملف', '{{file_no}}'], ['التاريخ', '{{visit_date}}'], ['التشخيص', '{{diagnosis}}'], ['', '']] },
      { type: 'table', columns: [{ key: 'drug', label: 'الدواء' }, { key: 'strength', label: 'التركيز' }, { key: 'dosage', label: 'الجرعة' }, { key: 'freq', label: 'التكرار' }, { key: 'duration', label: 'المدة' }, { key: 'notes', label: 'تعليمات' }], rows: [
        ['{{drug_name}}', '{{strength}}', '{{dosage}}', '{{frequency}}', '{{duration}}', '{{notes}}'],
        ['', '', '', '', '', ''],
        ['', '', '', '', '', ''],
        ['', '', '', '', '', ''],
        ['', '', '', '', '', ''],
      ] },
      { type: 'fields', columns: 2, items: [['موعد الاستشارة القادمة', '{{followup_date}}'], ['', '']] },
      signBlock,
      disclaimerBlock,
    ],
  },
  {
    template_id: 'lab_radiology_request_v1',
    category: 'مستندات',
    title_ar: 'طلب تحاليل وأشعة',
    title_en: 'Lab & Radiology Request',
    variables: [V.patient_name, V.patient_age, V.patient_sex, V.file_no, V.visit_date, V.clinic_header, V.doctor_signature, V.disclaimer,
      { name: 'clinical_indication', label_ar: 'السبب الإكلينيكي', label_en: 'Clinical indication', type: 'multiline', required: true, example: 'ألم بالبطن مع غثيان — استبعاد التهاب المعدة أو المرارة' },
      { name: 'lab_tests', label_ar: 'التحاليل المطلوبة', label_en: 'Lab tests', type: 'multiline', required: false, example: 'CBC، CRP، وظائف كبد، وظائف كلى، تحليل بول' },
      { name: 'imaging', label_ar: 'الأشعة المطلوبة', label_en: 'Imaging', type: 'multiline', required: false, example: 'أشعة تلفزيونية على البطن والحوض' },
    ],
    layout_structure: {
      header: ['ترويسة العيادة', 'عنوان: طلب تحاليل وأشعة'],
      body: ['بيانات المريض', 'قائمة اختيار للتحاليل الشائعة', 'قائمة اختيار للأشعة', 'السبب الإكلينيكي'],
      tables: ['جدول التحاليل المطلوبة', 'جدول الأشعة المطلوبة'],
      footer: ['التوقيع والتاريخ', 'تنويه المراجعة'],
    },
    default_content: [
      { type: 'text', value: '{{clinic_header}}', style: 'header' },
      { type: 'heading', value: 'طلب تحاليل وأشعة' },
      patientBlock,
      { type: 'fields', columns: 2, items: [['تاريخ الطلب', '{{visit_date}}'], ['', '']] },
      { type: 'table', columns: [{ key: 'test', label: 'التحليل' }, { key: 'box', label: 'مطلوب' }, { key: 'note', label: 'ملاحظة' }], rows: [
        ['صورة دم كاملة (CBC)', '☐', ''],
        ['سرعة ترسيب / CRP', '☐', ''],
        ['وظائف كبد (ALT / AST)', '☐', ''],
        ['وظائف كلى (Urea / Creatinine)', '☐', ''],
        ['سكر صائم', '☐', ''],
        ['تحليل بول كامل', '☐', ''],
        ['تحاليل أخرى: {{lab_tests}}', '☐', ''],
      ] },
      { type: 'table', columns: [{ key: 'img', label: 'الأشعة' }, { key: 'box', label: 'مطلوب' }, { key: 'note', label: 'ملاحظة' }], rows: [
        ['أشعة عادية (X-Ray)', '☐', ''],
        ['أشعة تلفزيونية (Ultrasound)', '☐', ''],
        ['أشعة مقطعية (CT)', '☐', ''],
        ['رنين مغناطيسي (MRI)', '☐', ''],
        ['أخرى: {{imaging}}', '☐', ''],
      ] },
      { type: 'section', title: 'السبب الإكلينيكي', value: '{{clinical_indication}}' },
      signBlock,
      disclaimerBlock,
    ],
  },
  {
    template_id: 'medical_report_v1',
    category: 'مستندات',
    title_ar: 'تقرير طبي (عربي / إنجليزي)',
    title_en: 'Medical Report (AR/EN)',
    variables: [V.patient_name, V.patient_age, V.patient_sex, V.file_no, V.visit_date, V.clinic_header, V.doctor_signature, V.disclaimer,
      { name: 'diagnosis', label_ar: 'التشخيص', label_en: 'Diagnosis', type: 'multiline', required: true, example: 'التهاب معدة حاد' },
      { name: 'case_summary', label_ar: 'ملخص الحالة', label_en: 'Case summary', type: 'multiline', required: true, example: 'مريض 34 سنة يشكو من ألم بالبطن من يومين مع غثيان، الفحص يوضح ألم بسيط بالشريط العلوي دون علامات التهاب بريتوني.' },
      { name: 'recommendations', label_ar: 'التوصيات', label_en: 'Recommendations', type: 'multiline', required: true, example: 'مضاد حموضة 20 مجم قبل الفطار لمدة أسبوع، نظام غذائي خفيف، مراجعة بعد أسبوع أو عند زيادة الألم.' },
    ],
    layout_structure: {
      header: ['ترويسة العيادة', 'عنوان: تقرير طبي / Medical Report'],
      body: ['بيانات المريض', 'التشخيص', 'ملخص الحالة', 'التوصيات', 'نسخة إنجليزية مختصرة بنفس الترتيب'],
      tables: [],
      footer: ['التوقيع والتاريخ', 'تنويه المراجعة'],
    },
    default_content: [
      { type: 'text', value: '{{clinic_header}}', style: 'header' },
      { type: 'heading', value: 'تقرير طبي — Medical Report' },
      patientBlock,
      { type: 'section', title: 'التشخيص / Diagnosis', value: '{{diagnosis}}' },
      { type: 'section', title: 'ملخص الحالة / Case summary', value: '{{case_summary}}' },
      { type: 'section', title: 'التوصيات / Recommendations', value: '{{recommendations}}' },
      signBlock,
      disclaimerBlock,
    ],
  },
  {
    template_id: 'referral_sick_leave_v1',
    category: 'مستندات',
    title_ar: 'خطاب تحويل وإجازة مرضية',
    title_en: 'Referral & Sick Leave',
    variables: [V.patient_name, V.patient_age, V.patient_sex, V.file_no, V.visit_date, V.clinic_header, V.doctor_signature, V.disclaimer,
      { name: 'target_specialty', label_ar: 'التخصص المحوَّل إليه', label_en: 'Target specialty', type: 'text', required: true, example: 'جراحة عامة' },
      { name: 'referral_reason', label_ar: 'سبب التحويل', label_en: 'Reason for referral', type: 'multiline', required: true, example: 'ألم متكرر بالربع العلوي الأيمن مع شك في حصوات مرارة' },
      { name: 'rest_days', label_ar: 'عدد أيام الراحة', label_en: 'Rest days', type: 'number', required: true, example: '3' },
      { name: 'rest_from', label_ar: 'الراحة من تاريخ', label_en: 'Rest from', type: 'date', required: true, example: '2026-11-30' },
    ],
    layout_structure: {
      header: ['ترويسة العيادة', 'عنوان: خطاب تحويل / إجازة مرضية'],
      body: ['بيانات المريض', 'نص خطاب التحويل مع التخصص والسبب', 'نص الإجازة المرضية بعدد الأيام وتاريخ البداية'],
      tables: [],
      footer: ['التوقيع والتاريخ', 'تنويه المراجعة'],
    },
    default_content: [
      { type: 'text', value: '{{clinic_header}}', style: 'header' },
      { type: 'heading', value: 'خطاب تحويل وإجازة مرضية' },
      patientBlock,
      { type: 'section', title: 'إلى السيد الأستاذ الدكتور / أخصائي {{target_specialty}}', value: 'نرجو التكرم بفحص المريض الموضح بياناته أعلاه وتحويله إلى تخصصكم، وذلك للأسباب التالية:\n{{referral_reason}}' },
      { type: 'section', title: 'إجازة مرضية', value: 'توصية طبية بالراحة لمدة {{rest_days}} أيام تبدأ من {{rest_from}}، مع تجنب المجهود البدني خلال هذه الفترة.' },
      signBlock,
      disclaimerBlock,
    ],
  },
  {
    template_id: 'patient_instructions_v1',
    category: 'مستندات',
    title_ar: 'إرشادات المريض',
    title_en: 'Patient Instructions',
    variables: [V.patient_name, V.visit_date, V.clinic_header, V.doctor_signature, V.disclaimer,
      { name: 'allowed', label_ar: 'المسموحات', label_en: 'Allowed', type: 'multiline', required: true, example: 'شرب 2–3 لتر ماء يوميًا، وجبات صغيرة متكررة، المشي 20 دقيقة يوميًا' },
      { name: 'forbidden', label_ar: 'الممنوعات', label_en: 'Not allowed', type: 'multiline', required: true, example: 'القهوة والمسكنات من نوع NSAID، الأكل الحار والدسم، التدخين' },
      { name: 'danger_signs', label_ar: 'علامات الخطر', label_en: 'Red flags', type: 'multiline', required: true, example: 'ألم شديد لا يهدأ، قيء دم، ارتفاع حرارة أكثر من 38.5، براز أسود — راجع العيادة فورًا أو الطوارئ' },
    ],
    layout_structure: {
      header: ['ترويسة العيادة', 'عنوان: إرشادات المريض'],
      body: ['ثلاث قوائم واضحة: مسموح / ممنوع / علامات خطر', 'أرقام التواصل في التذييل'],
      tables: [],
      footer: ['التوقيع', 'تنويه المراجعة'],
    },
    default_content: [
      { type: 'text', value: '{{clinic_header}}', style: 'header' },
      { type: 'heading', value: 'إرشادات المريض' },
      { type: 'fields', columns: 2, items: [['اسم المريض', '{{patient_name}}'], ['تاريخ الزيارة', '{{visit_date}}']] },
      { type: 'section', title: '✔ المسموحات', value: '{{allowed}}' },
      { type: 'section', title: '✘ الممنوعات', value: '{{forbidden}}' },
      { type: 'section', title: '⚠ علامات تستدعي العودة فورًا', value: '{{danger_signs}}' },
      signBlock,
      disclaimerBlock,
    ],
  },
  {
    template_id: 'daily_queue_v1',
    category: 'إدارة عيادة',
    title_ar: 'جدول مواعيد وقائمة انتظار اليوم',
    title_en: 'Daily Queue Sheet',
    variables: [V.visit_date, V.clinic_header,
      { name: 'clinic_name', label_ar: 'اسم العيادة', label_en: 'Clinic name', type: 'text', required: true, example: 'عيادة د. أحمد' },
      { name: 'queue_rows', label_ar: 'عدد صفوف الانتظار', label_en: 'Queue rows', type: 'number', required: false, example: '12' },
    ],
    layout_structure: {
      header: ['ترويسة العيادة', 'عنوان: قائمة انتظار اليوم + التاريخ'],
      body: ['جدول: رقم الدخول، اسم المريض، نوع الزيارة، الحالة، ملاحظة'],
      tables: ['جدول 12 صفًا'],
      footer: ['ملاحظة: تُطبع وتُستخدم على الاستقبال'],
    },
    default_content: [
      { type: 'text', value: '{{clinic_header}}', style: 'header' },
      { type: 'heading', value: 'قائمة انتظار اليوم — {{clinic_name}}' },
      { type: 'fields', columns: 2, items: [['التاريخ', '{{visit_date}}'], ['عدد الحالات', '{{queue_rows}}']] },
      { type: 'table', columns: [{ key: 'no', label: 'رقم الدخول' }, { key: 'name', label: 'اسم المريض' }, { key: 'type', label: 'نوع الزيارة' }, { key: 'status', label: 'حالة الانتظار' }, { key: 'note', label: 'ملاحظة' }], rows: [
        ['1', '', 'كشف', '☐ في الانتظار', ''],
        ['2', '', 'استشارة', '☐ في الانتظار', ''],
        ['3', '', 'كشف', '☐ في الانتظار', ''],
        ['4', '', 'متابعة', '☐ في الانتظار', ''],
        ['5', '', 'استشارة', '☐ في الانتظار', ''],
        ['6', '', 'كشف', '☐ في الانتظار', ''],
        ['7', '', 'متابعة', '☐ في الانتظار', ''],
        ['8', '', 'كشف', '☐ في الانتظار', ''],
        ['9', '', 'استشارة', '☐ في الانتظار', ''],
        ['10', '', 'كشف', '☐ في الانتظار', ''],
        ['11', '', 'متابعة', '☐ في الانتظار', ''],
        ['12', '', 'كشف', '☐ في الانتظار', ''],
      ] },
    ],
  },
  {
    template_id: 'clinic_receipt_v1',
    category: 'حسابات',
    title_ar: 'إيصال سداد وفاتورة عيادة',
    title_en: 'Clinic Receipt',
    variables: [V.patient_name, V.file_no, V.visit_date, V.clinic_header, V.doctor_signature,
      { name: 'receipt_no', label_ar: 'رقم الإيصال', label_en: 'Receipt no.', type: 'text', required: true, example: 'R-2026-0184' },
      { name: 'service', label_ar: 'الخدمة المقدمة', label_en: 'Service', type: 'text', required: true, example: 'كشف طبي' },
      { name: 'total', label_ar: 'المبلغ الإجمالي', label_en: 'Total', type: 'number', required: true, example: '300' },
      { name: 'paid', label_ar: 'المدفوع', label_en: 'Paid', type: 'number', required: true, example: '200' },
      { name: 'remaining', label_ar: 'المتبقي', label_en: 'Remaining', type: 'number', required: false, example: '100' },
      { name: 'currency', label_ar: 'العملة', label_en: 'Currency', type: 'text', required: false, example: 'جنيه' },
    ],
    layout_structure: {
      header: ['ترويسة العيادة', 'عنوان: إيصال سداد'],
      body: ['بيانات المريض ورقم الإيصال', 'جدول: الخدمة، الإجمالي، المدفوع، المتبقي', 'إقرار استلام'],
      tables: ['جدول سطر واحد للخدمة'],
      footer: ['التوقيع', 'نسخة للعيادة ونسخة للمريض'],
    },
    default_content: [
      { type: 'text', value: '{{clinic_header}}', style: 'header' },
      { type: 'heading', value: 'إيصال سداد' },
      { type: 'fields', columns: 2, items: [['رقم الإيصال', '{{receipt_no}}'], ['التاريخ', '{{visit_date}}'], ['اسم المريض', '{{patient_name}}'], ['رقم الملف', '{{file_no}}']] },
      { type: 'table', columns: [{ key: 'service', label: 'الخدمة' }, { key: 'total', label: 'الإجمالي' }, { key: 'paid', label: 'المدفوع' }, { key: 'remaining', label: 'المتبقي' }], rows: [
        ['{{service}}', '{{total}} {{currency}}', '{{paid}} {{currency}}', '{{remaining}} {{currency}}'],
      ] },
      { type: 'text', value: 'أقر بأنني استلمت الخدمة الموضحة أعلاه، وسداد المبلغ المذكور.' },
      signBlock,
    ],
  },
  {
    template_id: 'daily_summary_v1',
    category: 'حسابات',
    title_ar: 'ملخص الجرد والإيرادات اليومي',
    title_en: 'Daily Summary Report',
    variables: [V.visit_date, V.clinic_header, V.doctor_signature,
      { name: 'visits_count', label_ar: 'عدد الكشوفات', label_en: 'Visits', type: 'number', required: true, example: '18' },
      { name: 'consults_count', label_ar: 'عدد الاستشارات', label_en: 'Consultations', type: 'number', required: true, example: '7' },
      { name: 'followups_count', label_ar: 'عدد المتابعات', label_en: 'Follow-ups', type: 'number', required: false, example: '5' },
      { name: 'visits_revenue', label_ar: 'إيراد الكشوفات', label_en: 'Visit revenue', type: 'number', required: true, example: '5400' },
      { name: 'consults_revenue', label_ar: 'إيراد الاستشارات', label_en: 'Consult revenue', type: 'number', required: false, example: '1400' },
      { name: 'expenses', label_ar: 'مصروفات اليوم', label_en: 'Expenses', type: 'number', required: false, example: '350' },
      { name: 'currency', label_ar: 'العملة', label_en: 'Currency', type: 'text', required: false, example: 'جنيه' },
      { name: 'net_total', label_ar: 'الصافي', label_en: 'Net total', type: 'number', required: false, example: '6450' },
    ],
    layout_structure: {
      header: ['ترويسة العيادة', 'عنوان: ملخص اليوم + التاريخ'],
      body: ['جدول إحصائي: البند، العدد، الإيراد', 'سطر الصافي = الإيرادات − المصروفات'],
      tables: ['جدول 4 صفوف'],
      footer: ['التوقيع', 'تنويه المراجعة'],
    },
    default_content: [
      { type: 'text', value: '{{clinic_header}}', style: 'header' },
      { type: 'heading', value: 'ملخص الجرد والإيرادات اليومي' },
      { type: 'fields', columns: 2, items: [['التاريخ', '{{visit_date}}'], ['', '']] },
      { type: 'table', columns: [{ key: 'item', label: 'البند' }, { key: 'count', label: 'العدد' }, { key: 'revenue', label: 'الإيراد' }], rows: [
        ['كشوفات', '{{visits_count}}', '{{visits_revenue}} {{currency}}'],
        ['استشارات', '{{consults_count}}', '{{consults_revenue}} {{currency}}'],
        ['متابعات', '{{followups_count}}', '—'],
        ['مصروفات اليوم', '—', '{{expenses}} {{currency}}'],
      ] },
      { type: 'section', title: 'الصافي', value: 'إجمالي الإيرادات − المصروفات = {{net_total}} {{currency}}' },
      signBlock,
      disclaimerBlock,
    ],
  },
  {
    template_id: 'doctor_card_v1',
    category: 'مستندات',
    title_ar: 'كارت شخصي للطبيب',
    title_en: 'Doctor Business Card',
    variables: [
      { name: 'doctor_name', label_ar: 'اسم الطبيب', label_en: 'Doctor name', type: 'text', required: true, example: 'د. أحمد محمد' },
      { name: 'specialty', label_ar: 'التخصص', label_en: 'Specialty', type: 'text', required: true, example: 'أخصائي باطنة وقلب' },
      { name: 'clinic_name', label_ar: 'اسم العيادة', label_en: 'Clinic name', type: 'text', required: false, example: 'عيادة د. أحمد' },
      { name: 'phone_1', label_ar: 'موبايل 1', label_en: 'Phone 1', type: 'text', required: true, example: '0100 000 0000' },
      { name: 'phone_2', label_ar: 'موبايل 2 / أرضي', label_en: 'Phone 2', type: 'text', required: false, example: '0233 000 000' },
      { name: 'address', label_ar: 'العنوان', label_en: 'Address', type: 'text', required: false, example: '15 شارع الهرم، الجيزة — الدور الثاني' },
      { name: 'hours', label_ar: 'مواعيد العمل', label_en: 'Working hours', type: 'text', required: false, example: 'السبت–الخميس: 5م – 10م' },
      { name: 'note', label_ar: 'سطر إضافي', label_en: 'Extra line', type: 'text', required: false, example: 'الحجز المسبق بالتليفون' },
      V.clinic_header,
      V.doctor_signature,
      V.disclaimer,
    ],
    layout_structure: {
      header: ['الكارت: اسم العيادة أعلى الاسم', 'الاسم والتخصص في الوسط'],
      body: ['بيانات التواصل: موبايل 1 و2، العنوان، مواعيد العمل', 'سطر إضافي اختياري'],
      tables: [],
      footer: ['شريط لون في الأعلى وحدود رقيقة حول الكارت'],
    },
    default_content: [
      {
        type: 'card',
        name: '{{doctor_name}}',
        specialty: '{{specialty}}',
        clinic: '{{clinic_name}}',
        lines: ['{{phone_1}}', '{{phone_2}}', '{{address}}', '{{hours}}', '{{note}}'],
      },
    ],
  },
];

/* ---------- Markdown ---------- */
function renderMarkdown(t) {
  const vars = t.variables
    .map((v) => `| \`{{${v.name}}}\` | ${v.label_ar} | ${v.type} | ${v.required ? 'مطلوب' : 'اختياري'} | ${v.example ?? ''} |`)
    .join('\n');
  const blocks = t.default_content
    .map((b) => {
      if (b.type === 'text') return `> ${b.value}`;
      if (b.type === 'heading') return `### ${b.value}`;
      if (b.type === 'section') return `**${b.title}**\n\n${b.value}`;
      if (b.type === 'fields') {
        const rows = b.items.filter(([k]) => k).map(([k, v]) => `- **${k}:** ${v}`).join('\n');
        return rows;
      }
      if (b.type === 'table') {
        const head = `| ${b.columns.map((c) => c.label).join(' | ')} |`;
        const sep = `| ${b.columns.map(() => '---').join(' | ')} |`;
        const body = b.rows.map((r) => `| ${r.join(' | ')} |`).join('\n');
        return [head, sep, body].join('\n');
      }
      if (b.type === 'signature') return `${b.left}    |    ${b.right}`;
      if (b.type === 'disclaimer') return `_${b.value}_`;
      return '';
    })
    .join('\n\n');

  return `# ${t.title_ar} — ${t.title_en}

- **template_id:** \`${t.template_id}\`
- **category:** ${t.category}
- **الاستخدام:** تعبئة فورية بضغطة زر (بدون ذكاء اصطناعي) أو توليد ذكي من ملاحظات الطبيب.

## المتغيرات

| المتغير | الوصف | النوع | مطلوب | مثال |
| --- | --- | --- | --- | --- |
${vars}

## هيكل الصفحة

- **الترويسة:** ${t.layout_structure.header.join(' — ')}
- **الجسم:** ${t.layout_structure.body.join(' — ')}
${t.layout_structure.tables.length ? `- **الجداول:** ${t.layout_structure.tables.join(' — ')}\n` : ''}- **التذييل:** ${t.layout_structure.footer.join(' — ')}

## المحتوى الافتراضي

${blocks}
`;
}

/* ---------- الكتابة ---------- */
const pubDir = join(ROOT, 'public/templates/medical');
const mdDir = join(ROOT, 'templates/medical');
mkdirSync(pubDir, { recursive: true });
mkdirSync(mdDir, { recursive: true });

const pack = {
  version: '1.0.0',
  generated_at: new Date().toISOString(),
  note: 'حزمة قوالب طبية لتطبيق ورقتي — تُستخدم للتعبئة البرمجية الفورية أو كمرجع هيكلي للتوليد الذكي.',
  templates,
};

writeFileSync(join(pubDir, 'templates.json'), JSON.stringify(pack, null, 2), 'utf8');
mkdirSync(join(ROOT, 'src/data'), { recursive: true });
writeFileSync(join(ROOT, 'src/data/medical-templates.json'), JSON.stringify(pack, null, 2), 'utf8');

const index = [];
for (const t of templates) {
  writeFileSync(join(mdDir, `${t.template_id}.md`), renderMarkdown(t), 'utf8');
  index.push(`| \`${t.template_id}\` | ${t.title_ar} | ${t.title_en} | ${t.category} | ${t.variables.length} | [${t.template_id}.md](${t.template_id}.md) |`);
}
writeFileSync(
  join(mdDir, 'README.md'),
  `# حزمة القوالب الطبية — ورقتي

${templates.length} قوالب جاهزة، كل قالب موجود بنسختين: JSON (للتطبيق) و Markdown (للقراءة والتعديل).
الملف المجمّع: \`public/templates/medical/templates.json\`

| template_id | الاسم بالعربي | English | التصنيف | المتغيرات | Markdown |
| --- | --- | --- | --- | --- | --- |
${index.join('\n')}

## طريقة الاستخدام

1. **تعبئة فورية:** اختر القالب، املأ المتغيرات، اطبع. لا يحتاج إنترنت ولا ذكاء اصطناعي.
2. **توليد ذكي:** اكتب ملاحظات قصيرة، وسياق القالب يُرسل كمرجع هيكلي للموديل، فيرجّع نفس الحقول مع صياغة منظمة.

كل قالب يحتوي على \`{{clinic_header}}\` و \`{{doctor_signature}}\` و \`{{disclaimer}}\` كأماكن واضحة للترويسة والتوقيع والتنويه.
`,
  'utf8'
);

console.log(`templates: ${templates.length}`);
console.log(`json: ${join(pubDir, 'templates.json')}`);
console.log(`md: ${mdDir}`);
