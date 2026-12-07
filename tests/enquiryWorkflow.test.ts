import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppEnquiryMessage,
  buildWhatsAppEnquiryUrl,
  RATAN_IMPEX_WHATSAPP_BASE,
  validateEnquiryPayload,
} from '../src/utils/enquiryValidation.ts';
import {
  ACKNOWLEDGEMENT_SUBJECT,
  buildAcknowledgementEmailContent,
  type EnquiryMailer,
} from '../src/server/resendMailer.ts';
import {
  DuplicateEnquiryError,
  type EmailDeliveryUpdate,
  type EnquiryRepository,
  type NewEnquiryDbRecord,
} from '../src/server/supabaseEnquiryRepo.ts';
import { processEnquirySubmission } from '../src/server/enquiryService.ts';

interface StoredRow extends NewEnquiryDbRecord {
  submittedAt: string;
  emailStatus?: EmailDeliveryUpdate;
}

class InMemoryTestSupabaseRepo implements EnquiryRepository {
  public configured = true;
  public throwOnInsert = false;
  public rows: StoredRow[] = [];

  isConfigured(): boolean {
    return this.configured;
  }

  async findRecentDuplicate(
    idempotencyKey: string,
    submissionFingerprint: string,
    windowMs: number,
  ) {
    const byKey = this.rows.find((r) => r.idempotencyKey === idempotencyKey);
    if (byKey) {
      return { referenceId: byKey.referenceId, submittedAt: byKey.submittedAt };
    }

    const cutoff = Date.now() - windowMs;
    const byFp = this.rows.find(
      (r) =>
        r.submissionFingerprint === submissionFingerprint &&
        new Date(r.submittedAt).getTime() >= cutoff,
    );
    if (byFp) {
      return { referenceId: byFp.referenceId, submittedAt: byFp.submittedAt };
    }

    return null;
  }

  async insertEnquiry(record: NewEnquiryDbRecord) {
    if (this.throwOnInsert) {
      throw new Error('Simulated database failure');
    }
    if (this.rows.some((r) => r.idempotencyKey === record.idempotencyKey)) {
      throw new DuplicateEnquiryError('Duplicate key', record.referenceId);
    }
    const row: StoredRow = {
      ...record,
      submittedAt: new Date().toISOString(),
    };
    this.rows.push(row);
    return {
      referenceId: row.referenceId,
      submittedAt: row.submittedAt,
    };
  }

  async updateEmailStatus(referenceId: string, update: EmailDeliveryUpdate) {
    const target = this.rows.find((r) => r.referenceId === referenceId);
    if (target) {
      target.emailStatus = update;
    }
  }
}

const VALID_PAYLOAD = {
  contactName: 'Aarav Mehta',
  companyName: "Mehta's Gourmet Mart & Sons",
  buyerType: 'Retailer / Supermarket',
  cityState: 'Hyderabad, Telangana',
  phone: '+91 98490 12345',
  email: 'aarav@mehtagourmet.in',
  brands: ["Julie's", 'Roshen'],
  products: [
    "Julie's — Le-Mond Cheddar Cheese Puff Sandwich (Qty: 10)",
    'Roshen — Milky Splash (Qty: 5)',
  ],
  monthlyVolume: '40 master cartons / mo',
  notes: 'Need wholesale price list & dispatch timelines for 3 stores.',
  idempotencyKey: 'test-key-001',
};

test('1. Persists enquiry in repository before sending acknowledgement email or returning 201', async () => {
  const repo = new InMemoryTestSupabaseRepo();
  const callOrder: string[] = [];

  const originalInsert = repo.insertEnquiry.bind(repo);
  repo.insertEnquiry = async (rec) => {
    callOrder.push('db_insert');
    return originalInsert(rec);
  };

  const result = await processEnquirySubmission(VALID_PAYLOAD, {
    repo,
    mailer: {
      async sendCustomerAcknowledgement(params) {
        callOrder.push('send_email');
        assert.equal(params.to, VALID_PAYLOAD.email);
        assert.equal(params.customerName, VALID_PAYLOAD.contactName);
        assert.match(params.referenceId, /^RI-\d{4}-[A-F0-9]{6}$/);
        return { sent: true, emailId: 're_test_123' };
      },
    },
  });

  assert.equal(result.status, 201);
  assert.equal(result.body.ok, true);
  if (result.body.ok) {
    assert.equal(result.body.persisted, true);
    assert.equal(result.body.emailStatus.sent, true);
    assert.equal(result.body.emailStatus.status, 'sent');
  }
  assert.deepEqual(callOrder, ['db_insert', 'send_email']);
  assert.equal(repo.rows.length, 1);
  assert.equal(repo.rows[0].emailStatus?.sent, true);
  assert.equal(repo.rows[0].emailStatus?.emailId, 're_test_123');
});

test('2. Fails closed with 503 / 500 when Supabase is unconfigured or errors, without sending email', async () => {
  const unconfiguredRepo = new InMemoryTestSupabaseRepo();
  unconfiguredRepo.configured = false;
  let emailAttempted = false;

  const res503 = await processEnquirySubmission(VALID_PAYLOAD, {
    repo: unconfiguredRepo,
    mailer: {
      async sendCustomerAcknowledgement() {
        emailAttempted = true;
        return { sent: true, emailId: 'should_not_run' };
      },
    },
  });

  assert.equal(res503.status, 503);
  assert.equal(res503.body.ok, false);
  assert.equal(emailAttempted, false);

  const failingRepo = new InMemoryTestSupabaseRepo();
  failingRepo.throwOnInsert = true;

  const res500 = await processEnquirySubmission(VALID_PAYLOAD, {
    repo: failingRepo,
    mailer: {
      async sendCustomerAcknowledgement() {
        emailAttempted = true;
        return { sent: true, emailId: 'should_not_run' };
      },
    },
  });

  assert.equal(res500.status, 500);
  assert.equal(res500.body.ok, false);
  assert.equal(emailAttempted, false);
  assert.equal(failingRepo.rows.length, 0);
});

test('3. Formats and URL-encodes WhatsApp message with every required field', () => {
  const details = {
    referenceId: 'RI-2026-AB12CD',
    contactName: VALID_PAYLOAD.contactName,
    companyName: VALID_PAYLOAD.companyName,
    cityState: VALID_PAYLOAD.cityState,
    buyerType: VALID_PAYLOAD.buyerType,
    phone: VALID_PAYLOAD.phone,
    email: VALID_PAYLOAD.email,
    brands: VALID_PAYLOAD.brands,
    products: VALID_PAYLOAD.products,
    monthlyVolume: VALID_PAYLOAD.monthlyVolume,
    notes: VALID_PAYLOAD.notes,
  };

  const url = buildWhatsAppEnquiryUrl(details);
  assert.ok(url.startsWith(`${RATAN_IMPEX_WHATSAPP_BASE}?text=`));

  const encodedText = url.slice(`${RATAN_IMPEX_WHATSAPP_BASE}?text=`.length);
  // Ensure '&' and '+' inside companyName, phone, and notes are properly percent-encoded
  assert.ok(!encodedText.includes('&'));
  assert.ok(!encodedText.includes('+'));

  const decoded = decodeURIComponent(encodedText);
  assert.equal(decoded, buildWhatsAppEnquiryMessage(details));
  assert.ok(decoded.includes('RI-2026-AB12CD'));
  assert.ok(decoded.includes('Aarav Mehta'));
  assert.ok(decoded.includes("Mehta's Gourmet Mart & Sons"));
  assert.ok(decoded.includes('Hyderabad, Telangana'));
  assert.ok(decoded.includes('Retailer / Supermarket'));
  assert.ok(decoded.includes('+91 98490 12345'));
  assert.ok(decoded.includes('aarav@mehtagourmet.in'));
  assert.ok(decoded.includes("Julie's, Roshen"));
  assert.ok(decoded.includes("- Julie's — Le-Mond Cheddar Cheese Puff Sandwich (Qty: 10)"));
  assert.ok(decoded.includes('- Roshen — Milky Splash (Qty: 5)'));
  assert.ok(decoded.includes('40 master cartons / mo'));
  assert.ok(decoded.includes('Need wholesale price list & dispatch timelines for 3 stores.'));
});

test('4. Generates customer acknowledgement email with exact required copy and HTML escaping', () => {
  const content = buildAcknowledgementEmailContent({
    customerName: 'Aarav <script>alert(1)</script> & Co',
    referenceId: 'RI-2026-F1E2D3',
  });

  assert.equal(content.subject, ACKNOWLEDGEMENT_SUBJECT);
  assert.ok(content.text.includes('Dear Aarav <script>alert(1)</script> & Co,'));
  assert.ok(content.text.includes('Thank you for your interest in Ratan Impex.'));
  assert.ok(content.text.includes('Your Enquiry Reference: RI-2026-F1E2D3'));
  assert.ok(content.text.includes('+91 80747 05165'));
  assert.ok(content.text.includes('Warm regards,\nTeam Ratan Impex\nHyderabad, India\ncustomercare@ratanimpex.com'));

  // HTML must escape untrusted input
  assert.ok(!content.html.includes('<script>'));
  assert.ok(content.html.includes('&lt;script&gt;'));
  assert.ok(content.html.includes('&amp; Co'));
  assert.ok(content.html.includes('RI-2026-F1E2D3'));
});

test('5. Rejects invalid form submissions cleanly without touching DB or email', async () => {
  const repo = new InMemoryTestSupabaseRepo();
  let emailCalled = false;

  const invalidCases = [
    { ...VALID_PAYLOAD, contactName: 'A' },
    { ...VALID_PAYLOAD, cityState: '' },
    { ...VALID_PAYLOAD, companyName: 'X' },
    { ...VALID_PAYLOAD, buyerType: 'Unknown Buyer' },
    { ...VALID_PAYLOAD, phone: '123' },
    { ...VALID_PAYLOAD, email: 'not-an-email' },
    { ...VALID_PAYLOAD, brands: [] },
    { ...VALID_PAYLOAD, brands: ['NonExistentBrand'] },
  ];

  for (const invalidBody of invalidCases) {
    const clientCheck = validateEnquiryPayload(invalidBody);
    assert.equal(clientCheck.ok, false);

    const outcome = await processEnquirySubmission(invalidBody, {
      repo,
      mailer: {
        async sendCustomerAcknowledgement() {
          emailCalled = true;
          return { sent: true, emailId: 'x' };
        },
      },
    });
    assert.equal(outcome.status, 400);
    assert.equal(outcome.body.ok, false);
  }

  assert.equal(repo.rows.length, 0);
  assert.equal(emailCalled, false);
});

test('6. Handles Resend email failures independently from persisted Supabase record', async () => {
  const repo = new InMemoryTestSupabaseRepo();

  const outcome = await processEnquirySubmission(VALID_PAYLOAD, {
    repo,
    mailer: {
      async sendCustomerAcknowledgement() {
        return { sent: false, error: 'Resend API rate limit reached' };
      },
    },
  });

  assert.equal(outcome.status, 201);
  assert.equal(outcome.body.ok, true);
  if (outcome.body.ok) {
    assert.equal(outcome.body.persisted, true);
    assert.equal(outcome.body.emailStatus.attempted, true);
    assert.equal(outcome.body.emailStatus.sent, false);
    assert.equal(outcome.body.emailStatus.status, 'failed');

    // WhatsApp URL can still be built even when email fails
    const waUrl = buildWhatsAppEnquiryUrl({
      referenceId: outcome.body.referenceId,
      ...outcome.body.summary,
    });
    assert.ok(waUrl.includes(outcome.body.referenceId));
  }

  assert.equal(repo.rows.length, 1);
  assert.equal(repo.rows[0].emailStatus?.sent, false);
  assert.equal(repo.rows[0].emailStatus?.status, 'failed');
  assert.equal(repo.rows[0].emailStatus?.error, 'Resend API rate limit reached');
});

test('7. Prevents duplicate submissions by idempotencyKey and recent payload fingerprint', async () => {
  const repo = new InMemoryTestSupabaseRepo();
  let emailCount = 0;

  const mailer: EnquiryMailer = {
    async sendCustomerAcknowledgement() {
      emailCount += 1;
      return { sent: true, emailId: `re_${emailCount}` };
    },
  };

  const first = await processEnquirySubmission(VALID_PAYLOAD, { repo, mailer });
  assert.equal(first.status, 201);
  assert.equal(repo.rows.length, 1);
  assert.equal(emailCount, 1);

  // Same idempotencyKey replay
  const duplicateKey = await processEnquirySubmission(VALID_PAYLOAD, { repo, mailer });
  assert.equal(duplicateKey.status, 409);
  assert.equal(duplicateKey.body.ok, false);
  if (!duplicateKey.body.ok) {
    assert.equal(duplicateKey.body.duplicate, true);
    assert.equal(duplicateKey.body.referenceId, repo.rows[0].referenceId);
  }
  assert.equal(repo.rows.length, 1);
  assert.equal(emailCount, 1);

  // Different idempotencyKey, identical contact/brands/products within duplicate window
  const duplicateContent = await processEnquirySubmission(
    { ...VALID_PAYLOAD, idempotencyKey: 'test-key-002' },
    { repo, mailer },
  );
  assert.equal(duplicateContent.status, 409);
  assert.equal(duplicateContent.body.ok, false);
  assert.equal(repo.rows.length, 1);
  assert.equal(emailCount, 1);
});
