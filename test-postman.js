/**
 * Automated Postman Test Suite Runner for Findora API
 */
const BASE_URL = 'http://localhost:5000';

async function runTests() {
  console.log('====================================================');
  console.log('🚀 RUNNING AUTOMATED POSTMAN SUITE: FINDORA API');
  console.log(`🌐 Target: ${BASE_URL}`);
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      const res = await fn();
      console.log(`✅ [PASS] ${name}`);
      passed++;
      return res;
    } catch (err) {
      console.log(`❌ [FAIL] ${name}: ${err.message}`);
      failed++;
      return null;
    }
  }

  // 1. Root & Health Check
  await test('GET / - API Root Information', async () => {
    const res = await fetch(`${BASE_URL}/`);
    const data = await res.json();
    if (!data.project.includes('Findora')) throw new Error('Invalid project info');
    return data;
  });

  await test('GET /api/health - System Health Check', async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    const data = await res.json();
    if (data.status !== 'healthy') throw new Error('Health check failed');
    return data;
  });

  // 2. Authentication: Student Login
  let studentToken = '';
  await test('POST /api/auth/login - Student Login (Harshpreet Kaur)', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'harshpreet2410990339@chitkara.edu.in',
        password: 'DemoPass@123',
      }),
    });
    const data = await res.json();
    if (!data.success || !data.token) throw new Error('Login failed');
    studentToken = data.token;
    return data;
  });

  // 3. User Profile
  await test('GET /api/auth/me - Authenticated Student Profile', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const data = await res.json();
    if (!data.success || data.user.role !== 'student') throw new Error('Failed to get student profile');
    return data;
  });

  // 4. Browse & Search Items
  let sampleItem = null;
  await test('GET /api/items - Browse All Campus Items', async () => {
    const res = await fetch(`${BASE_URL}/api/items`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.items)) throw new Error('Failed to fetch items');
    sampleItem = data.items[0];
    return data;
  });

  await test('GET /api/items?type=found&category=Electronics - Search Filters', async () => {
    const res = await fetch(`${BASE_URL}/api/items?type=found&category=Electronics`);
    const data = await res.json();
    if (!data.success) throw new Error('Filtered search failed');
    return data;
  });

  if (sampleItem) {
    await test(`GET /api/items/${sampleItem._id} - Single Item Details`, async () => {
      const res = await fetch(`${BASE_URL}/api/items/${sampleItem._id}`);
      const data = await res.json();
      if (!data.success || !data.item) throw new Error('Failed to fetch single item');
      return data;
    });

    await test(`GET /api/items/${sampleItem._id}/smart-matches - Smart Match (Sec 6.4)`, async () => {
      const res = await fetch(`${BASE_URL}/api/items/${sampleItem._id}/smart-matches`);
      const data = await res.json();
      if (!data.success) throw new Error('Smart match failed');
      return data;
    });
  }

  // 5. Claims Tracking
  await test('GET /api/claims/my-claims - Get My Claims', async () => {
    const res = await fetch(`${BASE_URL}/api/claims/my-claims`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const data = await res.json();
    if (!data.success) throw new Error('Failed to fetch claims');
    return data;
  });

  // 6. Moderation: Moderator Login & Claims Review
  let modToken = '';
  await test('POST /api/auth/login - Moderator Login', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'moderator@chitkara.edu.in',
        password: 'DemoPass@123',
      }),
    });
    const data = await res.json();
    if (!data.success || !data.token) throw new Error('Moderator login failed');
    modToken = data.token;
    return data;
  });

  await test('GET /api/moderation/stats - Moderator Dashboard Statistics', async () => {
    const res = await fetch(`${BASE_URL}/api/moderation/stats`, {
      headers: { Authorization: `Bearer ${modToken}` },
    });
    const data = await res.json();
    if (!data.success || !data.stats) throw new Error('Failed to fetch mod stats');
    return data;
  });

  await test('GET /api/moderation/claims - Review Pending Claims Queue', async () => {
    const res = await fetch(`${BASE_URL}/api/moderation/claims`, {
      headers: { Authorization: `Bearer ${modToken}` },
    });
    const data = await res.json();
    if (!data.success) throw new Error('Failed to fetch mod claims');
    return data;
  });

  // 7. Administration: Admin Login & Audit Logs
  let adminToken = '';
  await test('POST /api/auth/login - Admin Login', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@chitkara.edu.in',
        password: 'DemoPass@123',
      }),
    });
    const data = await res.json();
    if (!data.success || !data.token) throw new Error('Admin login failed');
    adminToken = data.token;
    return data;
  });

  await test('GET /api/admin/users - User Management List', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/users`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = await res.json();
    if (!data.success || !Array.isArray(data.users)) throw new Error('Failed to fetch admin users');
    return data;
  });

  await test('GET /api/admin/audit-logs - Security Audit Trail', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/audit-logs`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = await res.json();
    if (!data.success || !Array.isArray(data.logs)) throw new Error('Failed to fetch audit logs');
    return data;
  });

  await test('GET /api/admin/metrics - Platform Summary Aggregation', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/metrics`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = await res.json();
    if (!data.success || !data.summary) throw new Error('Failed to fetch metrics');
    return data;
  });

  // 8. Syllabus Final Evaluation Checks (Validation, Caching, Streams, Virtuals)
  await test('POST /api/auth/register - Input Validation Rejects Bad Payload (400)', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '', email: 'not-an-email', password: '123' }),
    });
    if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    return await res.json();
  });

  await test('GET /api/items - Cache HIT Header & Mongoose Virtual (daysSinceOccurred)', async () => {
    const res = await fetch(`${BASE_URL}/api/items`);
    const cacheHeader = res.headers.get('x-cache');
    const data = await res.json();
    if (!cacheHeader) throw new Error('Missing X-Cache header');
    if (data.items.length > 0 && data.items[0].daysSinceOccurred === undefined) {
      throw new Error('Missing Mongoose virtual daysSinceOccurred');
    }
    return data;
  });

  await test('GET /api/admin/audit-logs/export - Node.js Readable Stream CSV Export', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/audit-logs/export`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const csv = await res.text();
    if (res.status !== 200 || !csv.includes('Timestamp,Action,Actor')) {
      throw new Error('Failed to stream CSV audit logs');
    }
    return csv;
  });

  // 9. Admin Item Approval Workflow (Hidden until Admin approves)
  let pendingItemId = '';
  await test('POST /api/items - Student Report Starts Pending & Hidden From Public List', async () => {
    const form = new FormData();
    form.append('title', 'Test Approval Wallet');
    form.append('description', 'Testing admin approval visibility gate');
    form.append('type', 'lost');
    form.append('category', 'Wallets & Purses');
    form.append('location', 'Turing Hall');

    const createRes = await fetch(`${BASE_URL}/api/items`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: form,
    });
    const created = await createRes.json();
    if (createRes.status !== 201 || created.item.approvalStatus !== 'pending') {
      throw new Error('Expected new student report to have approvalStatus=pending');
    }
    pendingItemId = created.item._id;

    // Verify public GET /api/items hides it
    const listRes = await fetch(`${BASE_URL}/api/items?keyword=Test%20Approval%20Wallet`);
    const listData = await listRes.json();
    if (listData.items.some((i) => i._id === pendingItemId)) {
      throw new Error('Unapproved item should NOT appear in public listings');
    }
    return created;
  });

  await test('PATCH /api/admin/items/:id/approval - Admin Approves & Item Appears Publicly', async () => {
    const approveRes = await fetch(`${BASE_URL}/api/admin/items/${pendingItemId}/approval`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ approvalStatus: 'approved' }),
    });
    const approved = await approveRes.json();
    if (approveRes.status !== 200 || approved.item.approvalStatus !== 'approved') {
      throw new Error('Admin approval failed');
    }

    // Verify it now shows up in public GET /api/items
    const listRes = await fetch(`${BASE_URL}/api/items?keyword=Test%20Approval%20Wallet`);
    const listData = await listRes.json();
    if (!listData.items.some((i) => i._id === pendingItemId)) {
      throw new Error('Approved item should appear in public listings');
    }

    // Clean up test item
    await fetch(`${BASE_URL}/api/items/${pendingItemId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    return approved;
  });

  console.log('\n====================================================');
  console.log(`📊 TEST RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('====================================================');
  if (failed > 0) process.exit(1);
}

runTests();
