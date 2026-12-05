import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Clock3,
  FileText,
  Fingerprint,
  GraduationCap,
  LayoutDashboard,
  LoaderCircle,
  Menu,
  MessageSquareText,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Video,
  X,
} from 'lucide-react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const DEMO_SECRET = import.meta.env.VITE_DEMO_SECRET || 'demo2026'
const api = axios.create({ baseURL: API_URL })

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Students', icon: Users },
  { name: 'Schedules', icon: CalendarDays },
  { name: 'Attendance', icon: CheckCircle2 },
  { name: 'Biometric punches', icon: Fingerprint },
  { name: 'Test performances', icon: BarChart3 },
  { name: 'Assignments & content', icon: BookOpen },
  { name: 'Student feedback', icon: MessageSquareText },
]

const emptyData = {
  students: [],
  schedules: [],
  attendance: [],
  punches: [],
  testResults: [],
  assignments: [],
  resources: [],
  feedback: [],
  messages: [],
}

const controlClass =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#5E49A6] focus:ring-4 focus:ring-[#5E49A6]/10 disabled:cursor-not-allowed disabled:bg-slate-50'
const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-[#5E49A6] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4d3b8f] focus:outline-none focus:ring-4 focus:ring-[#5E49A6]/20 disabled:cursor-not-allowed disabled:opacity-60'
const secondaryButton =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#5E49A6]/30 hover:bg-violet-50 hover:text-[#5E49A6] disabled:cursor-not-allowed disabled:opacity-60'

function todayValue() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function dateValue(value) {
  if (!value) return ''
  return String(value).slice(0, 10)
}

function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', options).format(date)
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  )
}

function Field({ label, children, className = '' }) {
  return (
    <label className={`block text-sm font-medium text-slate-700 ${className}`}>
      {label}
      {children}
    </label>
  )
}

function Modal({ title, description, onClose, children, wide = false }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        aria-modal="true"
        className={`max-h-[92vh] w-full overflow-y-auto rounded-2xl bg-white shadow-2xl ${wide ? 'max-w-2xl' : 'max-w-xl'}`}
        role="dialog"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{title}</h2>
            {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </section>
    </div>
  )
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#5E49A6]">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  )
}

function Panel({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            {title && <h2 className="font-semibold text-slate-900">{title}</h2>}
            {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

function EmptyState({ icon: Icon = FileText, title, detail, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-[#5E49A6]">
        <Icon size={22} />
      </div>
      <h3 className="font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{detail}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

function DataTable({ columns, children, empty }) {
  return (
    <div className="overflow-x-auto">
      {empty ? (
        empty
      ) : (
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((column) => (
                <th className="px-5 py-3.5 font-semibold sm:px-6" key={column}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">{children}</tbody>
        </table>
      )}
    </div>
  )
}

function Avatar({ name, size = 'md' }) {
  const initials = (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-violet-100 font-bold text-[#5E49A6] ${size === 'sm' ? 'h-8 w-8 text-[11px]' : 'h-10 w-10 text-xs'}`}
    >
      {initials}
    </span>
  )
}

function StatCard({ label, value, caption, icon: Icon, tone = 'purple' }) {
  const tones = {
    purple: 'bg-violet-50 text-[#5E49A6]',
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
  }
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
          <p className="mt-1.5 text-xs text-slate-500">{caption}</p>
        </div>
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon size={20} />
        </span>
      </div>
    </div>
  )
}

function OverviewPage({ data, onNavigate, onSeed, seedBusy, dataBusy }) {
  const today = todayValue()
  const todayEntries = data.attendance.filter((entry) => dateValue(entry.date) === today)
  const presentCount = todayEntries.filter((entry) => entry.status === 'present').length
  const attendancePercent = todayEntries.length
    ? `${Math.round((presentCount / todayEntries.length) * 100)}%`
    : '—'
  const upcoming = [...data.schedules]
    .filter((schedule) => dateValue(schedule.date) >= today)
    .sort((left, right) => new Date(left.date) - new Date(right.date))
    .slice(0, 4)

  return (
    <>
      <PageHeading
        description="A clear view of student activity and your institute operations."
        eyebrow={formatDate(data.currentDate, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        title="Good morning, Admin"
        action={
          <button
            className={secondaryButton}
            disabled={dataBusy}
            onClick={() => onNavigate('Students')}
            type="button"
          >
            <Users size={16} /> View students
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          caption="Across all active batches"
          icon={GraduationCap}
          label="Total students"
          tone="purple"
          value={data.students.length.toLocaleString('en-IN')}
        />
        <StatCard
          caption={`${presentCount} present of ${todayEntries.length} marked today`}
          icon={Activity}
          label="Today's attendance"
          tone="green"
          value={attendancePercent}
        />
        <StatCard
          caption="Check-ins and check-outs recorded"
          icon={Fingerprint}
          label="Total punches"
          tone="blue"
          value={data.punches.length.toLocaleString('en-IN')}
        />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_0.9fr]">
        <Panel
          action={
            <button
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#5E49A6] hover:text-[#43327f]"
              onClick={() => onNavigate('Schedules')}
              type="button"
            >
              Full schedule <ArrowRight size={15} />
            </button>
          }
          subtitle="The next classes and assessments on your calendar."
          title="Upcoming schedule"
        >
          {upcoming.length ? (
            <div className="divide-y divide-slate-100">
              {upcoming.map((schedule) => (
                <div className="flex items-center gap-4 px-5 py-4 sm:px-6" key={schedule._id}>
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-violet-50 text-[#5E49A6]">
                    <span className="text-[10px] font-bold uppercase">
                      {formatDate(schedule.date, { month: 'short' })}
                    </span>
                    <span className="text-lg font-bold leading-5">
                      {new Date(schedule.date).getUTCDate()}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-900">{schedule.subject}</p>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${schedule.type === 'Test' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
                        {schedule.type}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {schedule.batchName} · {schedule.facultyName}
                    </p>
                  </div>
                  <div className="hidden items-center gap-1.5 text-xs font-medium text-slate-500 sm:flex">
                    <Clock3 size={14} /> {schedule.startTime}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              detail="Your upcoming classes and tests will appear here."
              icon={CalendarDays}
              title="No upcoming schedule"
              action={
                <button className={secondaryButton} onClick={() => onNavigate('Schedules')} type="button">
                  Add a schedule
                </button>
              }
            />
          )}
        </Panel>

        <div className="space-y-5">
          <div className="overflow-hidden rounded-2xl bg-[#5E49A6] p-6 text-white shadow-sm">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Sparkles size={20} />
            </span>
            <h2 className="mt-5 text-lg font-bold">Set up your demo workspace</h2>
            <p className="mt-2 text-sm leading-6 text-white/75">
              Add sample students, attendance, schedules, test scores, assignments and study resources.
            </p>
            <button
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#5E49A6] transition hover:bg-violet-50 disabled:opacity-60"
              disabled={seedBusy}
              onClick={onSeed}
              type="button"
            >
              {seedBusy ? <LoaderCircle className="animate-spin" size={16} /> : <Sparkles size={16} />}
              {seedBusy ? 'Preparing demo data…' : 'Seed demo data'}
            </button>
          </div>

          <Panel title="Quick actions">
            <div className="grid grid-cols-2 gap-3 p-4">
              {[
                { label: 'Add student', icon: Users, page: 'Students' },
                { label: 'Take attendance', icon: CheckCircle2, page: 'Attendance' },
                { label: 'Add schedule', icon: CalendarDays, page: 'Schedules' },
                { label: 'View feedback', icon: MessageSquareText, page: 'Student feedback' },
              ].map(({ label, icon: Icon, page }) => (
                <button
                  className="flex min-h-20 flex-col items-start justify-between rounded-xl border border-slate-100 p-3 text-left transition hover:border-violet-200 hover:bg-violet-50/60"
                  key={label}
                  onClick={() => onNavigate(page)}
                  type="button"
                >
                  <Icon className="text-[#5E49A6]" size={17} />
                  <span className="text-xs font-semibold text-slate-700">{label}</span>
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </>
  )
}

function StudentsPage({ students, onSave, onDelete, busy }) {
  const [modal, setModal] = useState(null)
  const [search, setSearch] = useState('')
  const filtered = students.filter((student) =>
    `${student.fullName} ${student.email} ${student.batchName}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  )

  async function submit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const payload = Object.fromEntries(formData.entries())
    if (modal.student && !payload.password) delete payload.password
    if (await onSave(modal.student?._id, payload)) setModal(null)
  }

  return (
    <>
      <PageHeading
        description="Create student profiles and keep contact and batch information up to date."
        eyebrow="People"
        title="Students"
        action={
          <button className={primaryButton} onClick={() => setModal({ student: null })} type="button">
            <Plus size={17} /> Add student
          </button>
        }
      />
      <Panel
        action={
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              aria-label="Search students"
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#5E49A6]"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search students..."
              value={search}
            />
          </div>
        }
        subtitle={`${students.length} student${students.length === 1 ? '' : 's'} in your portal`}
        title="Student directory"
      >
        <DataTable
          columns={['Student', 'Batch', 'Phone', 'Date of birth', 'Institute', 'Actions']}
          empty={
            filtered.length === 0 && (
              <EmptyState
                detail={search ? 'Try another name, email or batch.' : 'Add students or seed demo data to get started.'}
                icon={Users}
                title={search ? 'No matching students' : 'No students yet'}
                action={
                  !search && (
                    <button className={secondaryButton} onClick={() => setModal({ student: null })} type="button">
                      Add your first student
                    </button>
                  )
                }
              />
            )
          }
        >
          {filtered.map((student) => (
            <tr className="transition hover:bg-slate-50/70" key={student._id}>
              <td className="px-5 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <Avatar name={student.fullName} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{student.fullName}</p>
                    <p className="truncate text-xs text-slate-500">{student.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-5 py-4 text-slate-600 sm:px-6">{student.batchName}</td>
              <td className="px-5 py-4 text-slate-600 sm:px-6">{student.phone}</td>
              <td className="px-5 py-4 text-slate-600 sm:px-6">{formatDate(student.dob)}</td>
              <td className="px-5 py-4 text-slate-600 sm:px-6">{student.instituteName}</td>
              <td className="px-5 py-4 sm:px-6">
                <div className="flex items-center gap-1">
                  <button
                    aria-label={`Edit ${student.fullName}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-violet-50 hover:text-[#5E49A6]"
                    onClick={() => setModal({ student })}
                    type="button"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    aria-label={`Delete ${student.fullName}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    onClick={() => onDelete(student)}
                    type="button"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </Panel>

      {modal && (
        <Modal
          description="Student profile details and account information."
          onClose={() => setModal(null)}
          title={modal.student ? 'Edit student' : 'Add a student'}
        >
          <form className="space-y-4" onSubmit={submit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name">
                <input className={controlClass} defaultValue={modal.student?.fullName || ''} name="fullName" placeholder="e.g. Gayatri Patil" required />
              </Field>
              <Field label="Email address">
                <input className={controlClass} defaultValue={modal.student?.email || ''} name="email" placeholder="student@example.com" required type="email" />
              </Field>
              <Field label="Phone number">
                <input className={controlClass} defaultValue={modal.student?.phone || ''} name="phone" placeholder="+91 98765 43210" required />
              </Field>
              <Field label="Date of birth">
                <input className={controlClass} defaultValue={dateValue(modal.student?.dob)} name="dob" required type="date" />
              </Field>
              <Field label="Gender">
                <select className={controlClass} defaultValue={modal.student?.gender || 'Female'} name="gender" required>
                  {['Female', 'Male', 'Other'].map((gender) => <option key={gender}>{gender}</option>)}
                </select>
              </Field>
              <Field label="Batch name">
                <input className={controlClass} defaultValue={modal.student?.batchName || ''} name="batchName" placeholder="12th CET PCM-02" required />
              </Field>
              <Field className="sm:col-span-2" label="Institute name">
                <input className={controlClass} defaultValue={modal.student?.instituteName || ''} name="instituteName" placeholder="Institute name" required />
              </Field>
              <Field className="sm:col-span-2" label={modal.student ? 'New password (optional)' : 'Password'}>
                <input
                  autoComplete="new-password"
                  className={controlClass}
                  minLength={8}
                  name="password"
                  placeholder={modal.student ? 'Leave blank to keep current password' : 'At least 8 characters'}
                  required={!modal.student}
                  type="password"
                />
              </Field>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button className={secondaryButton} onClick={() => setModal(null)} type="button">Cancel</button>
              <button className={primaryButton} disabled={busy} type="submit">
                {busy ? <LoaderCircle className="animate-spin" size={16} /> : <Check size={16} />}
                {modal.student ? 'Save changes' : 'Create student'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

function SchedulesPage({ schedules, batches, onSave, onDelete, busy }) {
  const [modal, setModal] = useState(false)
  async function submit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget).entries())
    values.topics = values.topics.split(',').map((topic) => topic.trim()).filter(Boolean)
    if (await onSave(values)) setModal(false)
  }

  const sorted = [...schedules].sort((a, b) => new Date(a.date) - new Date(b.date))
  return (
    <>
      <PageHeading
        description="Plan lectures and tests for each coaching batch."
        eyebrow="Planning"
        title="Schedules"
        action={<button className={primaryButton} onClick={() => setModal(true)} type="button"><Plus size={17} /> Add schedule</button>}
      />
      <Panel subtitle="Upcoming and past classes across all batches." title="Class calendar">
        <DataTable
          columns={['Date & time', 'Session', 'Batch', 'Faculty', 'Topics', 'Actions']}
          empty={sorted.length === 0 && <EmptyState detail="Add a lecture or test to your institute calendar." icon={CalendarDays} title="No schedules yet" />}
        >
          {sorted.map((schedule) => (
            <tr className="hover:bg-slate-50/70" key={schedule._id}>
              <td className="px-5 py-4 sm:px-6">
                <p className="font-semibold text-slate-900">{formatDate(schedule.date)}</p>
                <p className="mt-1 text-xs text-slate-500">{schedule.startTime} – {schedule.endTime}</p>
              </td>
              <td className="px-5 py-4 sm:px-6">
                <p className="font-semibold text-slate-800">{schedule.subject}</p>
                <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${schedule.type === 'Test' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>{schedule.type}</span>
              </td>
              <td className="px-5 py-4 text-slate-600 sm:px-6">{schedule.batchName}</td>
              <td className="px-5 py-4 text-slate-600 sm:px-6">{schedule.facultyName}</td>
              <td className="max-w-56 px-5 py-4 text-slate-500 sm:px-6">{(schedule.topics || []).join(', ') || '—'}</td>
              <td className="px-5 py-4 sm:px-6">
                <button aria-label={`Delete ${schedule.subject} schedule`} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" onClick={() => onDelete(schedule)} type="button"><Trash2 size={16} /></button>
              </td>
            </tr>
          ))}
        </DataTable>
      </Panel>

      {modal && (
        <Modal description="Add a lecture or assessment to the batch calendar." onClose={() => setModal(false)} title="Add schedule">
          <form className="space-y-4" onSubmit={submit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Batch">
                <input className={controlClass} list="schedule-batches" name="batchName" placeholder="Select or enter a batch" required />
                <datalist id="schedule-batches">{batches.map((batch) => <option key={batch} value={batch} />)}</datalist>
              </Field>
              <Field label="Session type">
                <select className={controlClass} name="type"><option>Lecture</option><option>Test</option></select>
              </Field>
              <Field label="Date"><input className={controlClass} defaultValue={todayValue()} name="date" required type="date" /></Field>
              <Field label="Subject"><input className={controlClass} name="subject" placeholder="Physics" required /></Field>
              <Field label="Start time"><input className={controlClass} name="startTime" required type="time" /></Field>
              <Field label="End time"><input className={controlClass} name="endTime" required type="time" /></Field>
              <Field label="Faculty name"><input className={controlClass} name="facultyName" placeholder="Faculty name" required /></Field>
              <Field label="Topics (comma separated)"><input className={controlClass} name="topics" placeholder="Electrostatics, Capacitance" /></Field>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button className={secondaryButton} onClick={() => setModal(false)} type="button">Cancel</button>
              <button className={primaryButton} disabled={busy} type="submit">{busy ? <LoaderCircle className="animate-spin" size={16} /> : <Plus size={16} />} Add schedule</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

function AttendancePage({ students, attendance, batches, onSave, busy }) {
  const [batchName, setBatchName] = useState('')
  const [date, setDate] = useState(todayValue())
  const [subject, setSubject] = useState('Physics')
  const [timeSlot, setTimeSlot] = useState('09:00-10:30')
  const [markOverrides, setMarkOverrides] = useState(null)
  const selectedBatch = batchName || batches[0] || ''
  const batchStudents = useMemo(
    () => students.filter((student) => student.batchName === selectedBatch),
    [selectedBatch, students],
  )
  const selectionKey = JSON.stringify([selectedBatch, date, subject, timeSlot])
  const savedMarks = useMemo(
    () => Object.fromEntries(batchStudents.map((student) => {
      const saved = attendance.find((entry) =>
        String(entry.studentId?._id || entry.studentId) === String(student._id) &&
        dateValue(entry.date) === date &&
        entry.subject === subject &&
        entry.timeSlot === timeSlot,
      )
      return [student._id, saved?.status || '']
    })),
    [attendance, batchStudents, date, subject, timeSlot],
  )
  const marks = markOverrides?.key === selectionKey ? markOverrides.values : savedMarks

  const markedCount = batchStudents.filter((student) => marks[student._id]).length
  const absentCount = batchStudents.filter((student) => marks[student._id] === 'absent').length

  async function save() {
    const saved = await onSave({
      batchName: selectedBatch,
      date,
      subject,
      records: batchStudents.map((student) => ({
        studentId: student._id,
        status: marks[student._id],
        timeSlot,
      })),
    })
    if (saved) setMarkOverrides(null)
  }

  return (
    <>
      <PageHeading
        description="Mark attendance for a batch. Students marked absent receive an automatic message."
        eyebrow="Daily operations"
        title="Attendance & auto-alerts"
      />
      <Panel className="mb-5" subtitle="Choose the session you are taking attendance for." title="Session details">
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Batch">
            <select className={controlClass} onChange={(event) => { setBatchName(event.target.value); setMarkOverrides(null) }} value={selectedBatch}>
              {batches.map((batch) => <option key={batch}>{batch}</option>)}
              {!batches.length && <option value="">Add students to create a batch</option>}
            </select>
          </Field>
          <Field label="Date"><input className={controlClass} onChange={(event) => { setDate(event.target.value); setMarkOverrides(null) }} type="date" value={date} /></Field>
          <Field label="Subject"><input className={controlClass} onChange={(event) => { setSubject(event.target.value); setMarkOverrides(null) }} placeholder="Physics" value={subject} /></Field>
          <Field label="Time slot"><input className={controlClass} onChange={(event) => { setTimeSlot(event.target.value); setMarkOverrides(null) }} placeholder="09:00-10:30" value={timeSlot} /></Field>
        </div>
      </Panel>
      <Panel
        action={
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-slate-500">{markedCount}/{batchStudents.length} marked</span>
            <button className={primaryButton} disabled={busy || !batchStudents.length || markedCount !== batchStudents.length} onClick={save} type="button">
              {busy ? <LoaderCircle className="animate-spin" size={16} /> : <Check size={16} />} Save attendance
            </button>
          </div>
        }
        subtitle={`${batchStudents.length} student${batchStudents.length === 1 ? '' : 's'} · ${absentCount} marked absent`}
        title="Mark your students"
      >
        {batchStudents.length ? (
          <div className="divide-y divide-slate-100">
            {batchStudents.map((student) => (
              <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-6" key={student._id}>
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar name={student.fullName} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{student.fullName}</p>
                    <p className="truncate text-xs text-slate-500">{student.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:w-64">
                  {[
                    { status: 'present', label: 'Present', icon: Check },
                    { status: 'absent', label: 'Absent', icon: X },
                  ].map(({ status, label, icon: Icon }) => (
                    <button
                      className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition ${marks[student._id] === status ? (status === 'present' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-rose-400 bg-rose-50 text-rose-700') : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                      key={status}
                      onClick={() => setMarkOverrides((current) => ({
                        key: selectionKey,
                        values: { ...(current?.key === selectionKey ? current.values : savedMarks), [student._id]: status },
                      }))}
                      type="button"
                    >
                      <Icon size={15} /> {label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState detail="Create or seed student profiles to mark attendance." icon={Users} title="No students in this batch" />
        )}
        <div className="flex items-start gap-3 border-t border-violet-100 bg-violet-50/70 px-5 py-4 text-sm text-violet-900 sm:px-6">
          <MessageSquareText className="mt-0.5 shrink-0 text-[#5E49A6]" size={17} />
          <p>Saving attendance automatically sends a dated absence alert to each student marked absent.</p>
        </div>
      </Panel>
    </>
  )
}

function PunchesPage({ students, punches, onSave, onDelete, busy }) {
  const [studentId, setStudentId] = useState('')
  const [date, setDate] = useState(todayValue())
  const [modal, setModal] = useState(false)
  const selectedStudentId = studentId || students[0]?._id || ''
  const student = students.find((item) => item._id === selectedStudentId)
  const records = punches
    .filter((punch) =>
      String(punch.studentId?._id || punch.studentId) === selectedStudentId &&
      dateValue(punch.date) === date,
    )
    .sort((a, b) => a.punchTime.localeCompare(b.punchTime))

  async function submit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget).entries())
    if (await onSave({ studentId: selectedStudentId, date, ...values })) setModal(false)
  }

  return (
    <>
      <PageHeading
        description="Review check-in and check-out activity, or add a biometric punch manually."
        eyebrow="Access log"
        title="Biometric punches"
        action={<button className={primaryButton} disabled={!selectedStudentId} onClick={() => setModal(true)} type="button"><Plus size={17} /> Add punch</button>}
      />
      <Panel className="mb-5" title="Find punches">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Field label="Student">
            <select className={controlClass} onChange={(event) => setStudentId(event.target.value)} value={selectedStudentId}>
              {students.map((item) => <option key={item._id} value={item._id}>{item.fullName} · {item.batchName}</option>)}
              {!students.length && <option value="">No students available</option>}
            </select>
          </Field>
          <Field label="Date"><input className={controlClass} onChange={(event) => setDate(event.target.value)} type="date" value={date} /></Field>
        </div>
      </Panel>
      <Panel subtitle={student ? `${student.fullName} · ${formatDate(date)}` : 'Select a student to view their log.'} title="Punch history">
        <DataTable
          columns={['Direction', 'Punch time', 'Student', 'Batch', 'Actions']}
          empty={records.length === 0 && <EmptyState detail="No punches recorded for this student on the selected date." icon={Fingerprint} title="No punches found" />}
        >
          {records.map((punch) => (
            <tr className="hover:bg-slate-50/70" key={punch._id}>
              <td className="px-5 py-4 sm:px-6"><span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${punch.direction === 'IN' ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'}`}><span className="h-1.5 w-1.5 rounded-full bg-current" /> Punch - {punch.direction}</span></td>
              <td className="px-5 py-4 font-semibold text-slate-800 sm:px-6">{punch.punchTime}</td>
              <td className="px-5 py-4 text-slate-600 sm:px-6">{student?.fullName || '—'}</td>
              <td className="px-5 py-4 text-slate-600 sm:px-6">{student?.batchName || '—'}</td>
              <td className="px-5 py-4 sm:px-6"><button aria-label="Delete punch" className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" onClick={() => onDelete(punch)} type="button"><Trash2 size={16} /></button></td>
            </tr>
          ))}
        </DataTable>
      </Panel>

      {modal && (
        <Modal description={`Create a manual attendance punch for ${student?.fullName || 'the selected student'}.`} onClose={() => setModal(false)} title="Add biometric punch">
          <form className="space-y-4" onSubmit={submit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Direction"><select className={controlClass} name="direction"><option value="IN">Punch - IN</option><option value="OUT">Punch - OUT</option></select></Field>
              <Field label="Punch time"><input className={controlClass} name="punchTime" placeholder="08:59 AM" required /></Field>
            </div>
            <p className="text-xs text-slate-500">Punch date: {formatDate(date)}</p>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button className={secondaryButton} onClick={() => setModal(false)} type="button">Cancel</button>
              <button className={primaryButton} disabled={busy} type="submit">{busy ? <LoaderCircle className="animate-spin" size={16} /> : <Plus size={16} />} Save punch</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

function TestResultsPage({ students, results, onSave, onDelete, busy }) {
  const [modal, setModal] = useState(false)
  async function submit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget).entries())
    values.subjects = values.subjects.split(',').map((subject) => subject.trim()).filter(Boolean)
    values.marksObtained = Number(values.marksObtained)
    values.maxMarks = Number(values.maxMarks)
    values.rank = values.rank === '' ? null : Number(values.rank)
    if (await onSave(values)) setModal(false)
  }

  return (
    <>
      <PageHeading
        description="Record test results and track student performance over time."
        eyebrow="Assessments"
        title="Test performances"
        action={<button className={primaryButton} onClick={() => setModal(true)} type="button"><Plus size={17} /> Add test score</button>}
      />
      <Panel subtitle={`${results.length} test result${results.length === 1 ? '' : 's'} recorded.`} title="Student results">
        <DataTable
          columns={['Student', 'Test', 'Date', 'Subjects', 'Score', 'Rank', 'Actions']}
          empty={results.length === 0 && <EmptyState detail="Add test scores or seed demo data to get started." icon={BarChart3} title="No results yet" />}
        >
          {[...results].sort((a, b) => new Date(b.testDate) - new Date(a.testDate)).map((result) => {
            const student = students.find((item) => item._id === (result.studentId?._id || result.studentId))
            return (
              <tr className="hover:bg-slate-50/70" key={result._id}>
                <td className="px-5 py-4 sm:px-6"><div className="flex items-center gap-3"><Avatar name={student?.fullName || 'Student'} size="sm" /><span className="font-semibold text-slate-800">{student?.fullName || 'Student'}</span></div></td>
                <td className="px-5 py-4 font-semibold text-[#5E49A6] sm:px-6">{result.testCode}</td>
                <td className="px-5 py-4 text-slate-600 sm:px-6">{formatDate(result.testDate)}</td>
                <td className="px-5 py-4 text-slate-600 sm:px-6">{(result.subjects || []).join(', ')}</td>
                <td className="px-5 py-4 font-semibold text-slate-800 sm:px-6">{result.marksObtained}<span className="font-normal text-slate-400"> / {result.maxMarks}</span></td>
                <td className="px-5 py-4 text-slate-600 sm:px-6">{result.rank ? `#${result.rank}` : '—'}</td>
                <td className="px-5 py-4 sm:px-6"><button aria-label={`Delete result ${result.testCode}`} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" onClick={() => onDelete(result)} type="button"><Trash2 size={16} /></button></td>
              </tr>
            )
          })}
        </DataTable>
      </Panel>
      {modal && (
        <Modal description="Enter the student's score and test details." onClose={() => setModal(false)} title="Add test score">
          <form className="space-y-4" onSubmit={submit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field className="sm:col-span-2" label="Student">
                <select className={controlClass} name="studentId" required>
                  {students.map((student) => <option key={student._id} value={student._id}>{student.fullName} · {student.batchName}</option>)}
                </select>
              </Field>
              <Field label="Test code"><input className={controlClass} name="testCode" placeholder="MT-02" required /></Field>
              <Field label="Test date"><input className={controlClass} defaultValue={todayValue()} name="testDate" required type="date" /></Field>
              <Field className="sm:col-span-2" label="Subjects (comma separated)"><input className={controlClass} name="subjects" placeholder="Physics, Chemistry, Mathematics" required /></Field>
              <Field label="Marks obtained"><input className={controlClass} min="0" name="marksObtained" required type="number" /></Field>
              <Field label="Maximum marks"><input className={controlClass} min="1" name="maxMarks" required type="number" /></Field>
              <Field label="Rank (optional)"><input className={controlClass} min="1" name="rank" type="number" /></Field>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button className={secondaryButton} onClick={() => setModal(false)} type="button">Cancel</button>
              <button className={primaryButton} disabled={busy || !students.length} type="submit">{busy ? <LoaderCircle className="animate-spin" size={16} /> : <Plus size={16} />} Save score</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

function StudyContentPage({ assignments, resources, batches, onSaveAssignment, onSaveResource, onDeleteAssignment, onDeleteResource, busy }) {
  const [tab, setTab] = useState('Assignments')
  const [modal, setModal] = useState(false)
  const tabs = [
    { name: 'Assignments', icon: ClipboardListIcon },
    { name: 'Documents', icon: FileText },
    { name: 'Videos', icon: Video },
  ]
  const category = tab === 'Documents' ? 'document' : 'video'
  const shownResources = resources.filter((resource) => resource.category === category)

  async function submit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget).entries())
    const saved = tab === 'Assignments'
      ? await onSaveAssignment(values)
      : await onSaveResource({ ...values, category })
    if (saved) setModal(false)
  }

  return (
    <>
      <PageHeading
        description="Share assignments, notes and recorded lessons with each batch."
        eyebrow="Learning library"
        title="Assignments & study content"
        action={<button className={primaryButton} onClick={() => setModal(true)} type="button"><Plus size={17} /> Add {tab === 'Assignments' ? 'assignment' : tab === 'Documents' ? 'document' : 'video'}</button>}
      />
      <div className="mb-5 flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1">
        {tabs.map(({ name, icon: Icon }) => (
          <button className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${tab === name ? 'bg-violet-50 text-[#5E49A6]' : 'text-slate-500 hover:bg-slate-50'}`} key={name} onClick={() => setTab(name)} type="button">
            <Icon size={16} /> {name}
          </button>
        ))}
      </div>

      {tab === 'Assignments' ? (
        <Panel subtitle={`${assignments.length} assignment${assignments.length === 1 ? '' : 's'} shared with your batches.`} title="Assignments">
          <DataTable
            columns={['Assignment', 'Batch', 'Subject', 'Due date', 'File', 'Actions']}
            empty={assignments.length === 0 && <EmptyState detail="Create your first assignment for a batch." icon={BookOpen} title="No assignments yet" />}
          >
            {[...assignments].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).map((assignment) => (
              <tr className="hover:bg-slate-50/70" key={assignment._id}>
                <td className="px-5 py-4 font-semibold text-slate-900 sm:px-6">{assignment.title}</td>
                <td className="px-5 py-4 text-slate-600 sm:px-6">{assignment.batchName}</td>
                <td className="px-5 py-4 text-slate-600 sm:px-6">{assignment.subject}</td>
                <td className="px-5 py-4 text-slate-600 sm:px-6">{formatDate(assignment.dueDate)}</td>
                <td className="px-5 py-4 sm:px-6"><a className="inline-flex items-center gap-1 text-sm font-semibold text-[#5E49A6] hover:underline" href={assignment.fileUrl} rel="noreferrer" target="_blank"><ArrowDownToLine size={15} /> Open file</a></td>
                <td className="px-5 py-4 sm:px-6"><button aria-label="Delete assignment" className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" onClick={() => onDeleteAssignment(assignment)} type="button"><Trash2 size={16} /></button></td>
              </tr>
            ))}
          </DataTable>
        </Panel>
      ) : (
        <Panel subtitle={`${shownResources.length} ${tab.toLowerCase()} available to students.`} title={tab}>
          <DataTable
            columns={['Title', 'Batch', 'Link', 'Actions']}
            empty={shownResources.length === 0 && <EmptyState detail={`Add a ${tab.toLowerCase().slice(0, -1)} resource for your students.`} icon={tab === 'Documents' ? FileText : Video} title={`No ${tab.toLowerCase()} yet`} />}
          >
            {shownResources.map((resource) => (
              <tr className="hover:bg-slate-50/70" key={resource._id}>
                <td className="px-5 py-4 font-semibold text-slate-900 sm:px-6">{resource.title}</td>
                <td className="px-5 py-4 text-slate-600 sm:px-6">{resource.batchName}</td>
                <td className="max-w-sm truncate px-5 py-4 sm:px-6"><a className="text-sm font-medium text-[#5E49A6] hover:underline" href={resource.url} rel="noreferrer" target="_blank">{resource.url}</a></td>
                <td className="px-5 py-4 sm:px-6"><button aria-label={`Delete ${tab.slice(0, -1).toLowerCase()}`} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" onClick={() => onDeleteResource(resource)} type="button"><Trash2 size={16} /></button></td>
              </tr>
            ))}
          </DataTable>
        </Panel>
      )}

      {modal && (
        <Modal description={`Share ${tab === 'Assignments' ? 'an assignment' : `a ${tab.slice(0, -1).toLowerCase()}`} with a batch.`} onClose={() => setModal(false)} title={`Add ${tab === 'Assignments' ? 'assignment' : tab.slice(0, -1).toLowerCase()}`}>
          <form className="space-y-4" onSubmit={submit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field className="sm:col-span-2" label="Batch">
                <input className={controlClass} list="content-batches" name="batchName" placeholder="Select or enter a batch" required />
                <datalist id="content-batches">{batches.map((batch) => <option key={batch} value={batch} />)}</datalist>
              </Field>
              <Field className="sm:col-span-2" label="Title"><input className={controlClass} name="title" placeholder={tab === 'Assignments' ? 'Electrostatics Problem Set 04' : 'CET PCM Formula Handbook'} required /></Field>
              {tab === 'Assignments' ? (
                <>
                  <Field label="Subject"><input className={controlClass} name="subject" placeholder="Physics" required /></Field>
                  <Field label="Due date"><input className={controlClass} name="dueDate" required type="date" /></Field>
                  <Field className="sm:col-span-2" label="File URL"><input className={controlClass} name="fileUrl" placeholder="https://..." required type="url" /></Field>
                </>
              ) : (
                <Field className="sm:col-span-2" label="Resource URL"><input className={controlClass} name="url" placeholder="https://..." required type="url" /></Field>
              )}
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button className={secondaryButton} onClick={() => setModal(false)} type="button">Cancel</button>
              <button className={primaryButton} disabled={busy} type="submit">{busy ? <LoaderCircle className="animate-spin" size={16} /> : <Plus size={16} />} Save</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

function ClipboardListIcon(props) {
  return <FileText {...props} />
}

function FeedbackPage({ feedback, students }) {
  const sorted = [...feedback].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  return (
    <>
      <PageHeading
        description="Feedback submitted by students through the mobile app."
        eyebrow="Student voice"
        title="Student feedback"
      />
      <Panel subtitle={`${feedback.length} message${feedback.length === 1 ? '' : 's'} received.`} title="Recent feedback">
        <DataTable
          columns={['Student', 'Feedback', 'Submitted']}
          empty={sorted.length === 0 && <EmptyState detail="Feedback from the student app will show up here." icon={MessageSquareText} title="No feedback yet" />}
        >
          {sorted.map((entry) => {
            const student = students.find((item) => item._id === (entry.studentId?._id || entry.studentId))
            return (
              <tr className="align-top hover:bg-slate-50/70" key={entry._id}>
                <td className="min-w-56 px-5 py-5 sm:px-6">
                  <div className="flex items-center gap-3">
                    <Avatar name={entry.studentName || student?.fullName || 'Student'} size="sm" />
                    <div>
                      <p className="font-semibold text-slate-900">{entry.studentName || student?.fullName || 'Student'}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{student?.batchName || 'Student portal'}</p>
                    </div>
                  </div>
                </td>
                <td className="max-w-2xl whitespace-pre-wrap px-5 py-5 leading-6 text-slate-600 sm:px-6">{entry.message}</td>
                <td className="whitespace-nowrap px-5 py-5 text-sm text-slate-500 sm:px-6">{formatDate(entry.createdAt)}</td>
              </tr>
            )
          })}
        </DataTable>
      </Panel>
    </>
  )
}

function Sidebar({ active, onNavigate, mobileOpen, onClose }) {
  return (
    <>
      {mobileOpen && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" onClick={onClose} type="button" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5E49A6] text-white shadow-sm">
            <GraduationCap size={22} />
          </span>
          <div>
            <p className="text-sm font-bold tracking-tight text-slate-900">Bansal Classes Jalgaon</p>
            <p className="text-[11px] font-medium text-slate-500">Studentpro portal</p>
          </div>
          <button aria-label="Close navigation" className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden" onClick={onClose} type="button"><X size={18} /></button>
        </div>
        <div className="px-4 pt-6">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
          <nav className="mt-3 space-y-1">
            {navigation.map(({ name, icon: Icon }) => (
              <button
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold transition ${active === name ? 'bg-violet-50 text-[#5E49A6]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                key={name}
                onClick={() => { onNavigate(name); onClose() }}
                type="button"
              >
                <Icon size={17} strokeWidth={active === name ? 2.3 : 1.8} />
                <span>{name}</span>
                {active === name && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#5E49A6]" />}
              </button>
            ))}
          </nav>
        </div>
        <div className="mt-auto p-4">
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <ShieldCheck className="text-[#5E49A6]" size={16} /> Admin workspace
            </div>
            <p className="mt-2 text-[11px] leading-5 text-slate-500">Manage learning, attendance and student success from one place.</p>
          </div>
          <div className="mt-4 flex items-center gap-3 px-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-[#5E49A6]">AD</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-800">Institute Admin</p>
              <p className="truncate text-[10px] text-slate-500">Portal administrator</p>
            </div>
            <ChevronDown className="text-slate-400" size={15} />
          </div>
        </div>
      </aside>
    </>
  )
}

function App() {
  const [currentDate] = useState(() => new Date())
  const [active, setActive] = useState('Overview')
  const [data, setData] = useState(emptyData)
  const [loading, setLoading] = useState(true)
  const [busyAction, setBusyAction] = useState('')
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [backendSleeping, setBackendSleeping] = useState(false)
  const [seedBusy, setSeedBusy] = useState(false)

  const refreshData = useCallback(async () => {
    const endpoints = [
      ['students', '/students'],
      ['schedules', '/schedules'],
      ['attendance', '/attendance'],
      ['punches', '/punches'],
      ['testResults', '/test-results'],
      ['assignments', '/assignments'],
      ['resources', '/resources'],
      ['feedback', '/feedback'],
      ['messages', '/messages'],
    ]
    const results = await Promise.allSettled(endpoints.map(([, path]) => api.get(path)))
    const nextData = {}
    const failures = []
    results.forEach((result, index) => {
      const [key, path] = endpoints[index]
      if (result.status === 'fulfilled') {
        nextData[key] = Array.isArray(result.value.data) ? result.value.data : []
      } else {
        failures.push(`${path}: ${getErrorMessage(result.reason)}`)
      }
    })
    setData((current) => ({ ...current, ...nextData }))
    if (failures.length) throw new Error(failures[0])
    return nextData
  }, [])

  const reportLoadError = useCallback((loadError) => {
    setError(`Could not load portal data. ${getErrorMessage(loadError)}`)
  }, [])

  useEffect(() => {
    let activeEffect = true
    const timer = window.setTimeout(() => {
      if (activeEffect) setBackendSleeping(true)
    }, 3000)
    api.get('/health', { timeout: 20000 })
      .then(() => setBackendSleeping(false))
      .catch(() => setBackendSleeping(false))
      .finally(() => window.clearTimeout(timer))
    return () => {
      activeEffect = false
      window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    let activeEffect = true
    // Initial API hydration is the external synchronization handled by this effect.
    // oxlint-disable-next-line react/set-state-in-effect
    refreshData()
      .catch((loadError) => {
        if (activeEffect) reportLoadError(loadError)
      })
      .finally(() => {
        if (activeEffect) setLoading(false)
      })
    return () => { activeEffect = false }
  }, [refreshData, reportLoadError])

  const batches = useMemo(
    () => [...new Set(data.students.map((student) => student.batchName).filter(Boolean))].sort(),
    [data.students],
  )

  function showToast(message, type = 'success') {
    setToast({ message, type })
    window.setTimeout(() => setToast(null), 4200)
  }

  async function runAction(action, successMessage, actionName = 'saving') {
    setBusyAction(actionName)
    setError('')
    try {
      await action()
      showToast(successMessage)
      try {
        await refreshData()
      } catch (refreshError) {
        setError(`Saved successfully, but the latest data could not be refreshed. ${getErrorMessage(refreshError)}`)
      }
      return true
    } catch (actionError) {
      const message = getErrorMessage(actionError)
      setError(message)
      showToast(message, 'error')
      return false
    } finally {
      setBusyAction('')
    }
  }

  async function saveRecord(path, id, values, label) {
    const saved = await runAction(
      () => (id ? api.put(`${path}/${id}`, values) : api.post(path, values)),
      label,
    )
    return saved
  }

  async function deleteRecord(path, record, label) {
    const name = record.fullName || record.title || record.subject || record.testCode || 'this record'
    if (!window.confirm(`Delete ${name}? This action cannot be undone.`)) return
    await runAction(() => api.delete(`${path}/${record._id}`), label)
  }

  async function seedDemoData() {
    setSeedBusy(true)
    const seeded = await runAction(
      () => api.post('/seed', {}, { headers: { 'x-demo-secret': DEMO_SECRET } }),
      'Demo data is ready. Student profiles, classes and learning resources have been added.',
      'seeding',
    )
    setSeedBusy(false)
    return seeded
  }

  async function retryDataLoad() {
    setLoading(true)
    setError('')
    try {
      await refreshData()
    } catch (loadError) {
      setError(`Could not load portal data. ${getErrorMessage(loadError)}`)
    } finally {
      setLoading(false)
    }
  }

  async function saveAttendance(values) {
    const absentCount = values.records.filter((record) => record.status === 'absent').length
    const saved = await runAction(
      () => api.post('/attendance/bulk', values),
      absentCount
        ? `Attendance saved. ${absentCount} automatic absence alert${absentCount === 1 ? ' was' : 's were'} sent to Messages.`
        : 'Attendance saved successfully.',
    )
    return saved
  }

  function navigate(name) {
    setActive(name)
    setError('')
  }

  const activeSection = navigation.find((item) => item.name === active)
  const ActiveIcon = activeSection?.icon || LayoutDashboard

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-800">
      <Sidebar active={active} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} onNavigate={navigate} />

      <div className="min-h-screen lg:ml-[260px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button aria-label="Open navigation" className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden" onClick={() => setMobileOpen(true)} type="button"><Menu size={19} /></button>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <span className="hidden sm:inline">Workspace</span>
              <span className="hidden sm:inline">/</span>
              <span className="inline-flex items-center gap-2 font-semibold text-slate-800"><ActiveIcon className="text-[#5E49A6]" size={16} />{active}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Institute portal
            </span>
            <button aria-label="Notifications" className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100">
              <Bell size={18} />
              {data.messages.length > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-white bg-[#5E49A6]" />}
            </button>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-[#5E49A6]">AD</span>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
          {backendSleeping && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900" role="status">
              <LoaderCircle className="mt-0.5 shrink-0 animate-spin text-amber-600" size={17} />
              <div><p className="font-semibold">Waking up the backend…</p><p className="mt-0.5 text-amber-800">This can take a few seconds. Your dashboard will load as soon as the API is ready.</p></div>
            </div>
          )}
          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800" role="alert">
              <CircleAlert className="mt-0.5 shrink-0" size={17} />
              <div className="min-w-0 flex-1"><p className="font-semibold">Something needs attention</p><p className="mt-0.5 break-words">{error}</p></div>
              <button className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100" onClick={retryDataLoad} type="button"><RefreshCw size={14} /> Retry</button>
              <button aria-label="Dismiss error" className="rounded-md p-1 hover:bg-rose-100" onClick={() => setError('')} type="button"><X size={16} /></button>
            </div>
          )}

          {loading && active === 'Overview' ? (
            <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-[#5E49A6]"><LoaderCircle className="animate-spin" size={22} /></span>
              <p className="mt-4 font-semibold text-slate-800">Loading your workspace</p>
              <p className="mt-1 text-sm text-slate-500">Connecting to the institute portal API…</p>
            </div>
          ) : (
            <>
              {active === 'Overview' && <OverviewPage data={{ ...data, currentDate }} dataBusy={loading} onNavigate={navigate} onSeed={seedDemoData} seedBusy={seedBusy} />}
              {active === 'Students' && <StudentsPage busy={busyAction === 'saving'} onDelete={(student) => deleteRecord('/students', student, 'Student deleted.')} onSave={(id, values) => saveRecord('/students', id, values, id ? 'Student profile updated.' : 'Student added.')} students={data.students} />}
              {active === 'Schedules' && <SchedulesPage batches={batches} busy={busyAction === 'saving'} onDelete={(schedule) => deleteRecord('/schedules', schedule, 'Schedule deleted.')} onSave={(values) => saveRecord('/schedules', null, values, 'Schedule added.')} schedules={data.schedules} />}
              {active === 'Attendance' && <AttendancePage attendance={data.attendance} batches={batches} busy={busyAction === 'saving'} onSave={saveAttendance} students={data.students} />}
              {active === 'Biometric punches' && <PunchesPage busy={busyAction === 'saving'} onDelete={(punch) => deleteRecord('/punches', punch, 'Punch deleted.')} onSave={(values) => saveRecord('/punches', null, values, 'Punch recorded.')} punches={data.punches} students={data.students} />}
              {active === 'Test performances' && <TestResultsPage busy={busyAction === 'saving'} onDelete={(result) => deleteRecord('/test-results', result, 'Test score deleted.')} onSave={(values) => saveRecord('/test-results', null, values, 'Test score added.')} results={data.testResults} students={data.students} />}
              {active === 'Assignments & content' && <StudyContentPage assignments={data.assignments} batches={batches} busy={busyAction === 'saving'} onDeleteAssignment={(assignment) => deleteRecord('/assignments', assignment, 'Assignment deleted.')} onDeleteResource={(resource) => deleteRecord('/resources', resource, 'Study resource deleted.')} onSaveAssignment={(values) => saveRecord('/assignments', null, values, 'Assignment added.')} onSaveResource={(values) => saveRecord('/resources', null, values, 'Study resource added.')} resources={data.resources} />}
              {active === 'Student feedback' && <FeedbackPage feedback={data.feedback} students={data.students} />}
            </>
          )}

          <footer className="mt-10 flex flex-col gap-2 border-t border-slate-200 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>© {currentDate.getFullYear()} Bansal Classes Jalgaon · Studentpro</p>
            <p className="inline-flex items-center gap-1.5"><ShieldCheck size={13} /> Admin workspace</p>
          </footer>
        </main>
      </div>

      {toast && (
        <div className={`fixed bottom-5 right-4 z-[60] flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-xl sm:right-6 ${toast.type === 'error' ? 'border-rose-200 bg-white text-rose-800' : 'border-emerald-200 bg-white text-slate-800'}`} role="status">
          {toast.type === 'error' ? <CircleAlert className="mt-0.5 shrink-0 text-rose-600" size={18} /> : <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-600" size={18} />}
          <p className="text-sm font-medium leading-5">{toast.message}</p>
          <button aria-label="Dismiss notification" className="ml-1 rounded-md p-1 text-slate-400 hover:bg-slate-100" onClick={() => setToast(null)} type="button"><X size={15} /></button>
        </div>
      )}
    </div>
  )
}

export default App
