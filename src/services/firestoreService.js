import {
  addDoc,
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';

function sortByName(items, key = 'name') {
  return [...items].sort((a, b) => `${a[key] || ''}`.localeCompare(`${b[key] || ''}`));
}

function sortAttendanceByDate(records) {
  return [...records].sort((a, b) => {
    if (a.date === b.date) {
      return `${b.subjectName || ''}`.localeCompare(`${a.subjectName || ''}`);
    }
    return `${b.date || ''}`.localeCompare(`${a.date || ''}`);
  });
}

export async function addStudentProfile(student) {
  const usersRef = doc(db, 'users', student.uid);
  await setDoc(usersRef, {
    ...student,
    role: 'student',
    createdAt: serverTimestamp(),
  });
}

export async function getUserProfile(uid) {
  const profileRef = doc(db, 'users', uid);
  const snap = await getDoc(profileRef);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function addSubject(subject) {
  await addDoc(collection(db, 'subjects'), {
    ...subject,
    createdAt: serverTimestamp(),
  });
}

export async function getStudentsByClass(className) {
  const q = query(
    collection(db, 'users'),
    where('role', '==', 'student'),
    where('className', '==', className)
  );
  const snap = await getDocs(q);
  return sortByName(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
}

export async function getAllStudents() {
  const q = query(collection(db, 'users'), where('role', '==', 'student'));
  const snap = await getDocs(q);
  return sortByName(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
}

export async function getAllSubjects() {
  const snap = await getDocs(collection(db, 'subjects'));
  return sortByName(snap.docs.map((item) => ({ id: item.id, ...item.data() })), 'subjectName');
}

export async function saveAttendanceRecords(records) {
  if (!records.length) return;

  const attendanceCollection = collection(db, 'attendance');
  const duplicateChecks = await Promise.all(
    records.map((record) =>
      getDocs(
        query(
          attendanceCollection,
          where('studentId', '==', record.studentId),
          where('subjectId', '==', record.subjectId),
          where('date', '==', record.date)
        )
      )
    )
  );

  const duplicates = duplicateChecks.filter((snap) => !snap.empty).length;
  if (duplicates > 0) {
    throw new Error('Attendance for some students is already marked for the selected date and subject.');
  }

  await Promise.all(
    records.map((record) =>
      addDoc(attendanceCollection, {
        ...record,
        createdAt: serverTimestamp(),
      })
    )
  );
}

export async function getAttendanceByStudent(studentId) {
  const q = query(collection(db, 'attendance'), where('studentId', '==', studentId));
  const snap = await getDocs(q);
  return sortAttendanceByDate(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
}

export async function getAllAttendanceRecords() {
  const snap = await getDocs(collection(db, 'attendance'));
  return sortAttendanceByDate(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
}

export async function getDashboardStats() {
  const today = new Date().toISOString().slice(0, 10);
  const [studentsCount, subjectsCount, attendanceCount, allAttendanceSnap] = await Promise.all([
    getCountFromServer(query(collection(db, 'users'), where('role', '==', 'student'))),
    getCountFromServer(collection(db, 'subjects')),
    getCountFromServer(collection(db, 'attendance')),
    getDocs(collection(db, 'attendance')),
  ]);

  const attendanceRecords = allAttendanceSnap.docs.map((docSnap) => docSnap.data());
  const todayRecords = attendanceRecords.filter((record) => record.date === today).length;
  const recentRecords = sortAttendanceByDate(attendanceRecords).slice(0, 5);

  return {
    totalStudents: studentsCount.data().count,
    totalSubjects: subjectsCount.data().count,
    totalAttendanceRecords: attendanceCount.data().count,
    todayAttendanceCount: todayRecords,
    recentRecords,
  };
}

export function buildAttendanceSummary(records, { className = '', subjectId = '' } = {}) {
  const filtered = records.filter((record) => {
    const classMatch = className ? record.className === className : true;
    const subjectMatch = subjectId ? record.subjectId === subjectId : true;
    return classMatch && subjectMatch;
  });

  const summaryMap = new Map();

  filtered.forEach((record) => {
    const key = `${record.studentId}__${record.subjectId}`;
    if (!summaryMap.has(key)) {
      summaryMap.set(key, {
        key,
        studentId: record.studentId,
        studentName: record.studentName,
        rollNo: record.rollNo,
        className: record.className,
        subjectId: record.subjectId,
        subjectName: record.subjectName,
        presentCount: 0,
        absentCount: 0,
        totalLectures: 0,
      });
    }

    const item = summaryMap.get(key);
    item.totalLectures += 1;
    if (record.status === 'Present') {
      item.presentCount += 1;
    } else {
      item.absentCount += 1;
    }
  });

  return [...summaryMap.values()]
    .map((item) => ({
      ...item,
      percentage: item.totalLectures
        ? ((item.presentCount / item.totalLectures) * 100).toFixed(2)
        : '0.00',
    }))
    .sort((a, b) => {
      if (a.className !== b.className) return `${a.className}`.localeCompare(`${b.className}`);
      if (a.subjectName !== b.subjectName) return `${a.subjectName}`.localeCompare(`${b.subjectName}`);
      return `${a.studentName}`.localeCompare(`${b.studentName}`);
    });
}
