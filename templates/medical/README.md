# حزمة القوالب الطبية — ورقتي

11 قوالب جاهزة، كل قالب موجود بنسختين: JSON (للتطبيق) و Markdown (للقراءة والتعديل).
الملف المجمّع: `public/templates/medical/templates.json`

| template_id | الاسم بالعربي | English | التصنيف | المتغيرات | Markdown |
| --- | --- | --- | --- | --- | --- |
| `soap_note_v1` | ورقة الكشف السريع (SOAP) | SOAP Note | كشف | 12 | [soap_note_v1.md](soap_note_v1.md) |
| `vitals_sheet_v1` | ورقة العلامات الحيوية | Vitals Sheet | كشف | 14 | [vitals_sheet_v1.md](vitals_sheet_v1.md) |
| `prescription_v1` | روشتة طبية | Prescription | مستندات | 16 | [prescription_v1.md](prescription_v1.md) |
| `lab_radiology_request_v1` | طلب تحاليل وأشعة | Lab & Radiology Request | مستندات | 11 | [lab_radiology_request_v1.md](lab_radiology_request_v1.md) |
| `medical_report_v1` | تقرير طبي (عربي / إنجليزي) | Medical Report (AR/EN) | مستندات | 11 | [medical_report_v1.md](medical_report_v1.md) |
| `referral_sick_leave_v1` | خطاب تحويل وإجازة مرضية | Referral & Sick Leave | مستندات | 12 | [referral_sick_leave_v1.md](referral_sick_leave_v1.md) |
| `patient_instructions_v1` | إرشادات المريض | Patient Instructions | مستندات | 8 | [patient_instructions_v1.md](patient_instructions_v1.md) |
| `daily_queue_v1` | جدول مواعيد وقائمة انتظار اليوم | Daily Queue Sheet | إدارة عيادة | 4 | [daily_queue_v1.md](daily_queue_v1.md) |
| `clinic_receipt_v1` | إيصال سداد وفاتورة عيادة | Clinic Receipt | حسابات | 11 | [clinic_receipt_v1.md](clinic_receipt_v1.md) |
| `daily_summary_v1` | ملخص الجرد والإيرادات اليومي | Daily Summary Report | حسابات | 11 | [daily_summary_v1.md](daily_summary_v1.md) |
| `doctor_card_v1` | كارت شخصي للطبيب | Doctor Business Card | مستندات | 11 | [doctor_card_v1.md](doctor_card_v1.md) |

## طريقة الاستخدام

1. **تعبئة فورية:** اختر القالب، املأ المتغيرات، اطبع. لا يحتاج إنترنت ولا ذكاء اصطناعي.
2. **توليد ذكي:** اكتب ملاحظات قصيرة، وسياق القالب يُرسل كمرجع هيكلي للموديل، فيرجّع نفس الحقول مع صياغة منظمة.

كل قالب يحتوي على `{{clinic_header}}` و `{{doctor_signature}}` و `{{disclaimer}}` كأماكن واضحة للترويسة والتوقيع والتنويه.
