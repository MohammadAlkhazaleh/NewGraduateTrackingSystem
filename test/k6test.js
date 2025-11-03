import http from 'k6/http';
import { check, sleep, fail } from 'k6';

// إعدادات الاختبار
export let options = {
    vus: 5,          // عدد المستخدمين المتزامنين
    duration: '20s', // مدة الاختبار
};

const BASE = 'http://localhost:3000';

// بيانات تسجيل الدخول
const CREDENTIALS = {
    phoneNumber: '0799999999',
    password: '12345678',
};

export default function () {
    // 1️⃣ إرسال طلب login
    let loginRes = http.post(`${BASE}/auth/login`, JSON.stringify(CREDENTIALS), {
        headers: { 'Content-Type': 'application/json' },
    });

    // التحقق من نجاح تسجيل الدخول
    let ok = check(loginRes, {
        'login status is 200': (r) => r.status === 200,
        'login returned token or cookie': (r) => !!r.body,
    });

    if (!ok) {
        fail('Login failed — cannot proceed');
    }

    // 2️⃣ استخراج التوكين من body إذا كان موجود (JWT)
    // هنا نفترض التوكين في body كـ JSON: { token: "..." }
    let token = '';
    try {
        token = JSON.parse(loginRes.body).token;
    } catch (e) {
        // إذا لم يكن توكين، نفترض استخدام Session Cookie تلقائيًا
        token = '';
    }

    // 3️⃣ إعداد headers للوصول للـ endpoint المحمي
    let headers = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    // إذا يوجد توكين استخدمه
    if (token) {
        headers.headers['Authorization'] = `Bearer ${token}`;
    }

    // 4️⃣ طلب الرابط المحمي /jobs
    let res = http.get(`${BASE}/jobs`, headers);

    check(res, {
        '/jobs status is 200': (r) => r.status === 200,
    });

    sleep(1);
}
