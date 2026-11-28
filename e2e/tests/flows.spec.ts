import { test, expect, type Page } from '@playwright/test'
// End-to-end tests against the REAL backend + database (patient/ops accounts from backend/seeds/seedUsers.js). Home care and the hospital
// capacity/pre-admission/profile screens still use dev-stubs until the backend implements them.
const API = 'http://localhost:4001/api', STUB = 'http://localhost:4003/api', PW = 'demo1234'
const login = async (page: Page, email: string, password = PW) => {
  await page.goto('/'); await page.getByLabel('Email').fill(email); await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}
const tomorrow = () => new Date(Date.now() + 864e5).toISOString().slice(0, 10)
const nav = (page: Page, name: string) => page.getByRole('button', { name }).first()

test.beforeAll(async ({ playwright }) => {   // the backend allows one active booking per patient: close leftovers, reset stubs
  const r = await playwright.request.newContext(), h = { Authorization: 'Bearer ' + (await (await r.post(API + '/auth/login', { data: { email: 'ops@example.com', password: PW } })).json()).data.token }
  await r.post(STUB + '/dev/reset')
  const next: Record<string, string[]> = { requested: ['cancelled'], dispatched: ['cancelled'], picked_up: ['arriving', 'completed'], arriving: ['completed'] }
  for (const b of (await (await r.get(API + '/bookings?limit=100', { headers: h })).json()).data) for (const s of next[b.status] ?? []) await r.patch(`${API}/bookings/${b.id}/status`, { data: { status: s }, headers: h })
  await r.dispose()
})

test('login rejects a wrong password with the backend message', async ({ page }) => {
  await login(page, 'patient@example.com', 'wrong'); await expect(page.getByText(/invalid email or password/i)).toBeVisible()
})

test('patient books; ops dispatches; patient sees the update and cancels', async ({ page, browser }) => {
  await login(page, 'patient@example.com')
  await page.getByRole('button', { name: /request now/i }).click()
  await expect(page.getByRole('heading', { name: 'Request ambulance' })).toBeVisible()
  await page.getByRole('button', { name: 'Continue to location' }).click(); await expect(page.getByText('Choose the emergency type.')).toBeVisible()
  await page.getByLabel('Emergency type').selectOption('cardiac'); await page.getByRole('button', { name: 'Continue to location' }).click()
  await page.getByLabel('Latitude').fill('26.75'); await page.getByLabel('Longitude').fill('83.38')   // inside the seeded ambulance area
  await page.getByRole('button', { name: 'Confirm location' }).click(); await page.getByRole('button', { name: 'Send ambulance request' }).click()
  await expect(page.getByRole('heading', { name: 'Ambulance tracking' })).toBeVisible(); await expect(page.getByText('Request received')).toBeVisible()
  const ops = await (await browser.newContext()).newPage(); await login(ops, 'ops@example.com')
  await expect(ops.getByRole('heading', { name: 'Hospital overview' })).toBeVisible(); await nav(ops, 'Requests').click()
  await expect(ops.getByRole('heading', { name: 'Booking requests' })).toBeVisible(); await ops.getByRole('button', { name: 'Dispatch' }).first().click()
  await expect(page.getByText('Ambulance dispatched')).toBeVisible({ timeout: 20_000 })       // persisted status reaches the patient
  page.on('dialog', (d) => d.accept()); await page.getByRole('button', { name: 'Cancel request' }).click()
  await expect(page.getByText(/Status:\s*Cancelled/)).toBeVisible({ timeout: 15_000 })
})

test('patient: booking appears in My bookings', async ({ page }) => {
  await login(page, 'patient@example.com'); await nav(page, 'Bookings').click()
  await expect(page.getByRole('heading', { name: 'My bookings' })).toBeVisible(); await expect(page.getByText(/AMBULANCE/).first()).toBeVisible()
})

test('patient: home nurse visit and sample collection (dev stubs)', async ({ page }) => {
  await login(page, 'patient@example.com'); await page.getByRole('button', { name: /home nurse/i }).first().click()
  await page.getByRole('button', { name: 'Book', exact: true }).click(); await expect(page.getByText('Tell us the reason for the visit.')).toBeVisible()
  await page.getByLabel('Reason for visit').fill('Dressing change'); await page.getByLabel('Date').fill(tomorrow()); await page.getByLabel('Time slot').selectOption('10:00-12:00')
  await page.getByLabel('Home address').fill('12 Park Street, Gorakhpur'); await page.getByLabel('Contact phone').fill('9876543210')
  await page.getByRole('button', { name: 'Book', exact: true }).click(); await expect(page.getByText('Booked.')).toBeVisible()
  await page.getByLabel('Service').selectOption('sample'); await page.getByLabel('Tests').selectOption({ label: 'HbA1c' })
  await page.getByLabel('Time slot').selectOption('08:00-10:00'); await page.getByLabel('Date').fill(tomorrow()); await page.getByLabel('Home address').fill('12 Park Street, Gorakhpur'); await page.getByLabel('Contact phone').fill('9876543210')
  await page.getByRole('button', { name: 'Book', exact: true }).click(); await expect(page.getByText('Booked.')).toBeVisible()
})

test('hospital (ops): overview, capacity, pre-admission, profile', async ({ page }) => {
  await login(page, 'ops@example.com')
  await expect(page.getByRole('heading', { name: 'Hospital overview' })).toBeVisible(); await expect(page.getByText('ICU beds free')).toBeVisible()
  await nav(page, 'Admissions').click(); await page.getByLabel('General beds free').fill('9'); await page.getByRole('button', { name: 'Save capacity' }).click(); await expect(page.getByText('Capacity saved.')).toBeVisible()
  await page.getByRole('button', { name: 'Accept' }).first().click(); await expect(page.getByText('accepted').first()).toBeVisible()
  await nav(page, 'Profile').click(); await page.getByRole('button', { name: 'Save profile' }).click(); await expect(page.getByText('Profile saved.')).toBeVisible()
})
