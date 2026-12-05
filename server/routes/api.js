const crypto = require('node:crypto')
const express = require('express')
const mongoose = require('mongoose')
const {
  Assignment,
  Attendance,
  Feedback,
  Message,
  Punch,
  Resource,
  Schedule,
  Student,
  TestResult,
} = require('../models')

const router = express.Router()
const batchName = '12th CET PCM-02'
const instituteName = 'Bansal Classes Jalgaon'

function apiError(message, statusCode) {
  return Object.assign(new Error(message), { statusCode })
}

function requireObjectBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw apiError('A JSON object body is required', 400)
  }
  return body
}

function normalizeDate(value) {
  if (typeof value !== 'string' || !value.trim()) return null
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return null
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()),
  )
}

function formatDateLabel(date) {
  const weekday = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(date)
  const month = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    timeZone: 'UTC',
  }).format(date)
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${weekday}, ${day} ${month}`
}

function formatAbsenceMessage(student, date) {
  return `Dear ${student.fullName}, You were absent for lectures conducted on ${formatDateLabel(date)}. ${student.instituteName}`
}

function secureEqual(left, right) {
  const leftBuffer = Buffer.from(left)
  const rightBuffer = Buffer.from(right)
  return (
    leftBuffer.length === rightBuffer.length &&
    crypto.timingSafeEqual(leftBuffer, rightBuffer)
  )
}

function registerCrudRoutes(path, Model, serializeSingle = (document) => document) {
  router
    .route(path)
    .get(async (_request, response) => {
      const documents = await Model.find().sort({ createdAt: -1 })
      response.json(documents)
    })
    .post(async (request, response) => {
      const document = await Model.create(requireObjectBody(request.body))
      response.status(201).json(document)
    })

  router
    .route(`${path}/:id`)
    .get(async (request, response) => {
      const document = await Model.findById(request.params.id)
      if (!document) throw apiError('Record not found', 404)
      response.json(serializeSingle(document))
    })
    .put(async (request, response) => {
      const document = await Model.findById(request.params.id)
      if (!document) throw apiError('Record not found', 404)

      const updates = { ...requireObjectBody(request.body) }
      delete updates._id
      delete updates.__v
      delete updates.createdAt
      delete updates.updatedAt
      document.set(updates)
      await document.save()
      response.json(document)
    })
    .delete(async (request, response) => {
      const document = await Model.findByIdAndDelete(request.params.id)
      if (!document) throw apiError('Record not found', 404)
      response.json({ deleted: true, id: document.id })
    })
}

router.get('/health', (_request, response) => {
  response.json({ status: 'ok', dbState: mongoose.connection.readyState })
})

router.post('/auth/login', async (request, response) => {
  const body = requireObjectBody(request.body)
  const email = typeof body.email === 'string'
    ? body.email.trim().toLowerCase()
    : ''
  const password = body.password

  if (!email || typeof password !== 'string') {
    throw apiError('Email and password are required', 400)
  }

  const student = await Student.findOne({ email }).select('+password')
  if (!student || !(await student.verifyPassword(password))) {
    throw apiError('Invalid email or password', 401)
  }

  response.json({ student })
})

router.post('/auth/change-password', async (request, response) => {
  const { email, currentPassword, newPassword } = requireObjectBody(request.body)
  if (
    typeof email !== 'string' ||
    typeof currentPassword !== 'string' ||
    typeof newPassword !== 'string' ||
    newPassword.length < 8
  ) {
    throw apiError('Email, current password, and a new password of at least 8 characters are required', 400)
  }

  const student = await Student.findOne({ email: email.trim().toLowerCase() })
    .select('+password')
  if (!student || !(await student.verifyPassword(currentPassword))) {
    throw apiError('Invalid email or current password', 401)
  }

  student.password = newPassword
  await student.save()
  response.json({ student })
})

registerCrudRoutes('/students', Student, (student) => ({
  _id: student._id,
  fullName: student.fullName,
  email: student.email,
  phone: student.phone,
  dob: student.dob,
  gender: student.gender,
  batchName: student.batchName,
  instituteName: student.instituteName,
}))
registerCrudRoutes('/schedules', Schedule)
registerCrudRoutes('/punches', Punch)
registerCrudRoutes('/test-results', TestResult)
registerCrudRoutes('/assignments', Assignment)
registerCrudRoutes('/resources', Resource)

router
  .route('/feedback')
  .get(async (_request, response) => {
    const feedback = await Feedback.find().sort({ createdAt: -1 })
    response.json(feedback)
  })
  .post(async (request, response) => {
    const feedback = await Feedback.create(requireObjectBody(request.body))
    response.status(201).json(feedback)
  })

router
  .route('/messages')
  .get(async (_request, response) => {
    const messages = await Message.find().sort({ sentAt: -1 })
    response.json(messages)
  })
  .post(async (request, response) => {
    const message = await Message.create(requireObjectBody(request.body))
    response.status(201).json(message)
  })

router.get('/attendance', async (request, response) => {
  const filter = {}
  if (request.query.date) {
    const date = normalizeDate(request.query.date)
    if (!date) throw apiError('A valid date is required', 400)
    filter.date = date
  }
  if (request.query.subject) filter.subject = request.query.subject
  if (request.query.batchName) {
    const students = await Student.find({ batchName: request.query.batchName }).select('_id')
    filter.studentId = { $in: students.map((student) => student._id) }
  }

  const records = await Attendance.find(filter).sort({ date: -1, createdAt: -1 })
  response.json(records)
})

router.post('/attendance/bulk', async (request, response) => {
  const body = requireObjectBody(request.body)
  const { batchName: requestedBatch, date: requestedDate, subject } = body
  const records = body.records || body.attendance || body.entries
  const date = normalizeDate(requestedDate)

  if (
    typeof requestedBatch !== 'string' ||
    !requestedBatch.trim() ||
    typeof subject !== 'string' ||
    !subject.trim() ||
    !date ||
    !Array.isArray(records) ||
    records.length === 0
  ) {
    throw apiError('Batch name, date, subject, and a non-empty attendance array are required', 400)
  }

  const studentIds = records.map((record) => record && record.studentId)
  if (
    studentIds.some((id) => !mongoose.isValidObjectId(id)) ||
    new Set(studentIds.map(String)).size !== studentIds.length ||
    records.some(
      (record) =>
        !record ||
        !['present', 'absent'].includes(record.status) ||
        (record.timeSlot !== undefined && typeof record.timeSlot !== 'string'),
    )
  ) {
    throw apiError('Each attendance record needs a unique studentId and a valid status', 400)
  }

  const students = await Student.find({
    _id: { $in: studentIds },
    batchName: requestedBatch.trim(),
  })
  if (students.length !== records.length) {
    throw apiError('One or more students do not belong to the requested batch', 400)
  }

  const studentsById = new Map(students.map((student) => [student.id, student]))
  const attendance = await Promise.all(
    records.map(async (record) => {
      const timeSlot = record.timeSlot?.trim() || 'default'
      const entry = await Attendance.findOneAndUpdate(
        {
          studentId: record.studentId,
          date,
          subject: subject.trim(),
          timeSlot,
        },
        { $set: { status: record.status } },
        { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
      )

      if (record.status === 'absent') {
        const student = studentsById.get(String(record.studentId))
        const body = formatAbsenceMessage(student, date)
        await Message.findOneAndUpdate(
          { studentId: student._id, body },
          { $set: { sentAt: new Date() } },
          { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
        )
      }

      return entry
    }),
  )

  response.json({ attendance })
})

function dateOffset(days) {
  const date = new Date()
  date.setUTCHours(0, 0, 0, 0)
  date.setUTCDate(date.getUTCDate() + days)
  return date
}

async function upsertSeedRecord(Model, filter, values) {
  return Model.findOneAndUpdate(
    filter,
    { $set: values },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  )
}

async function seedDemoData() {
  const studentSpecs = [
    {
      fullName: 'Gayatri Patil',
      email: 'gayatri.patil@example.com',
      phone: '+91 98765 43210',
      dob: new Date('2009-04-18T00:00:00.000Z'),
      gender: 'Female',
      batchName,
      password: 'Gayatri@2026',
      instituteName,
    },
    {
      fullName: 'Rohan Patil',
      email: 'rohan.patil@example.com',
      phone: '+91 98765 43211',
      dob: new Date('2007-09-07T00:00:00.000Z'),
      gender: 'Male',
      batchName,
      password: 'Rohan@2026',
      instituteName,
    },
    {
      fullName: 'Anaya Deshmukh',
      email: 'anaya.deshmukh@example.com',
      phone: '+91 97654 32109',
      dob: new Date('2009-01-22T00:00:00.000Z'),
      gender: 'Female',
      batchName,
      password: 'Anaya@2026',
      instituteName,
    },
  ]

  const students = await Promise.all(
    studentSpecs.map(async (spec) => {
      let student = await Student.findOne({ email: spec.email }).select('+password')
      if (!student) {
        student = await Student.create(spec)
      } else if (student.instituteName !== instituteName) {
        student.instituteName = instituteName
        await student.save()
      }
      return student
    }),
  )
  const [gayatri, rohan, anaya] = students

  const schedules = [
    {
      date: dateOffset(-1),
      type: 'Lecture',
      subject: 'Physics',
      startTime: '09:00',
      endTime: '10:30',
      facultyName: 'Prof. Sandeep Kulkarni',
      topics: ['Electrostatics', 'Coulomb law'],
    },
    {
      date: dateOffset(0),
      type: 'Lecture',
      subject: 'Mathematics',
      startTime: '11:00',
      endTime: '12:30',
      facultyName: 'Prof. Neha Joshi',
      topics: ['Limits', 'Continuity'],
    },
    {
      date: dateOffset(1),
      type: 'Test',
      subject: 'Physics',
      startTime: '14:00',
      endTime: '16:00',
      facultyName: 'Prof. Sandeep Kulkarni',
      topics: ['Electrostatics', 'Capacitance'],
    },
    {
      date: dateOffset(2),
      type: 'Lecture',
      subject: 'Chemistry',
      startTime: '09:00',
      endTime: '10:30',
      facultyName: 'Prof. Pooja Shah',
      topics: ['Chemical kinetics', 'Rate law'],
    },
  ]
  for (const schedule of schedules) {
    await upsertSeedRecord(
      Schedule,
      {
        batchName,
        date: schedule.date,
        type: schedule.type,
        subject: schedule.subject,
        startTime: schedule.startTime,
      },
      { batchName, ...schedule },
    )
  }

  const attendanceRecords = [
    { student: gayatri, date: dateOffset(-3), subject: 'Mathematics', status: 'present' },
    { student: gayatri, date: dateOffset(-2), subject: 'Physics', status: 'absent' },
    { student: gayatri, date: dateOffset(-1), subject: 'Chemistry', status: 'present' },
    { student: rohan, date: dateOffset(-3), subject: 'Mathematics', status: 'present' },
    { student: rohan, date: dateOffset(-2), subject: 'Physics', status: 'present' },
    { student: anaya, date: dateOffset(-2), subject: 'Physics', status: 'absent' },
  ]
  for (const record of attendanceRecords) {
    const timeSlot = '09:00-10:30'
    await upsertSeedRecord(
      Attendance,
      {
        studentId: record.student._id,
        date: record.date,
        subject: record.subject,
        timeSlot,
      },
      {
        studentId: record.student._id,
        date: record.date,
        subject: record.subject,
        timeSlot,
        status: record.status,
      },
    )
    if (record.status === 'absent') {
      const body = formatAbsenceMessage(record.student, record.date)
      await upsertSeedRecord(
        Message,
        { studentId: record.student._id, body },
        { studentId: record.student._id, body, sentAt: record.date },
      )
    }
  }

  for (const student of [gayatri, rohan, anaya]) {
    for (const [direction, punchTime] of [
      ['IN', '08:42'],
      ['OUT', '16:18'],
    ]) {
      const date = dateOffset(-1)
      await upsertSeedRecord(
        Punch,
        { studentId: student._id, date, direction },
        { studentId: student._id, date, direction, punchTime },
      )
    }
  }

  const testResults = [
    {
      testCode: 'MT-02',
      testDate: new Date('2026-11-18T00:00:00.000Z'),
      subjects: ['Mathematics', 'Chemistry', 'Physics'],
      marksObtained: 61,
      maxMarks: 200,
      rank: 23,
    },
    {
      testCode: 'MT-01',
      testDate: new Date('2026-11-16T00:00:00.000Z'),
      subjects: ['Mathematics', 'Chemistry', 'Physics'],
      marksObtained: 56,
      maxMarks: 200,
      rank: 24,
    },
    {
      testCode: 'RT-08',
      testDate: new Date('2026-11-04T00:00:00.000Z'),
      subjects: ['Mathematics', 'Chemistry', 'Physics'],
      marksObtained: 54,
      maxMarks: 200,
      rank: 15,
    },
    {
      testCode: 'RT-07',
      testDate: new Date('2026-11-01T00:00:00.000Z'),
      subjects: ['Physics', 'Chemistry', 'Mathematics'],
      marksObtained: 0,
      maxMarks: 200,
      rank: null,
    },
    {
      testCode: 'RT-06',
      testDate: new Date('2026-10-28T00:00:00.000Z'),
      subjects: ['Chemistry', 'Physics', 'Mathematics'],
      marksObtained: 55,
      maxMarks: 200,
      rank: 14,
    },
    {
      testCode: 'RT-05',
      testDate: new Date('2026-10-18T00:00:00.000Z'),
      subjects: ['Chemistry', 'Physics', 'Mathematics'],
      marksObtained: 0,
      maxMarks: 200,
      rank: null,
    },
  ]
  for (const student of students) {
    for (const result of testResults) {
      await upsertSeedRecord(
        TestResult,
        { studentId: student._id, testCode: result.testCode },
        { studentId: student._id, ...result },
      )
    }
  }

  const assignments = [
    {
      title: 'Electrostatics Problem Set 04',
      subject: 'Physics',
      dueDate: dateOffset(3),
      fileUrl: 'https://example.com/assignments/electrostatics-set-04.pdf',
    },
    {
      title: 'Differentiation Practice 06',
      subject: 'Mathematics',
      dueDate: dateOffset(5),
      fileUrl: 'https://example.com/assignments/differentiation-practice-06.pdf',
    },
  ]
  for (const assignment of assignments) {
    await upsertSeedRecord(
      Assignment,
      { batchName, title: assignment.title },
      { batchName, ...assignment },
    )
  }

  const resources = [
    {
      category: 'document',
      title: 'CET PCM Formula Handbook',
      url: 'https://example.com/resources/cet-pcm-formula-handbook.pdf',
    },
    {
      category: 'document',
      title: 'Organic Chemistry Reaction Notes',
      url: 'https://example.com/resources/organic-chemistry-notes.pdf',
    },
    {
      category: 'video',
      title: 'Electrostatics: Field and Potential',
      url: 'https://example.com/videos/electrostatics-field-potential',
    },
    {
      category: 'video',
      title: 'Limits and Continuity Revision',
      url: 'https://example.com/videos/limits-continuity-revision',
    },
  ]
  for (const resource of resources) {
    await upsertSeedRecord(
      Resource,
      { batchName, category: resource.category, title: resource.title },
      { batchName, ...resource },
    )
  }

  await upsertSeedRecord(
    Feedback,
    { studentId: gayatri._id, message: 'The weekly problem-solving sessions are very helpful.' },
    {
      studentId: gayatri._id,
      studentName: gayatri.fullName,
      message: 'The weekly problem-solving sessions are very helpful.',
      createdAt: dateOffset(-1),
    },
  )

  return {
    students: students.map(({ id, fullName, email, batchName: studentBatch }) => ({
      id,
      fullName,
      email,
      batchName: studentBatch,
    })),
    seeded: {
      schedules: schedules.length,
      attendance: attendanceRecords.length,
      punches: students.length * 2,
      testResults: testResults.length * students.length,
      assignments: assignments.length,
      resources: resources.length,
      feedback: 1,
    },
  }
}

router.post('/seed', async (request, response) => {
  const expectedSecret = process.env.DEMO_SECRET
  const suppliedSecret = request.get('x-demo-secret') || ''
  if (!expectedSecret) {
    throw apiError('DEMO_SECRET is not configured', 503)
  }
  if (!secureEqual(suppliedSecret, expectedSecret)) {
    throw apiError('A valid x-demo-secret header is required', 401)
  }

  response.json(await seedDemoData())
})

module.exports = router
