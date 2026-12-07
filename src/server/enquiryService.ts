import crypto from 'node:crypto';
import {
  validateEnquiryPayload,
  type ValidatedEnquiryPayload,
} from '../utils/enquiryValidation.ts';
import {
  DuplicateEnquiryError,
  type EnquiryRepository,
} from './supabaseEnquiryRepo.ts';
import type { EnquiryMailer } from './resendMailer.ts';

export interface EnquirySubmissionDeps {
  repo: EnquiryRepository;
  mailer: EnquiryMailer;
  duplicateWindowMs?: number;
}

export interface EnquirySuccessResponse {
  status: 201;
  body: {
    ok: true;
    persisted: true;
    referenceId: string;
    submittedAt: string;
    emailStatus: {
      attempted: true;
      sent: boolean;
      status: 'sent' | 'failed';
      emailId?: string;
    };
    summary: {
      companyName: string;
      contactName: string;
      buyerType: string;
      cityState: string;
      phone: string;
      email: string;
      brands: string[];
      products: string[];
      monthlyVolume: string;
      notes: string;
    };
  };
}

export interface EnquiryErrorResponse {
  status: 400 | 409 | 500 | 503;
  body: {
    ok: false;
    error: string;
    duplicate?: boolean;
    referenceId?: string;
  };
}

export type EnquiryServiceResponse = EnquirySuccessResponse | EnquiryErrorResponse;

const DEFAULT_DUPLICATE_WINDOW_MS = 2 * 60 * 1000;

export function computeSubmissionFingerprint(payload: ValidatedEnquiryPayload): string {
  const normalizedPhone = payload.phone.replace(/[^0-9]/g, '');
  const normalized = JSON.stringify({
    email: payload.email.toLowerCase(),
    phone: normalizedPhone,
    companyName: payload.companyName.toLowerCase(),
    brands: [...payload.brands].sort(),
    products: [...payload.products].sort(),
    monthlyVolume: payload.monthlyVolume.toLowerCase(),
    notes: payload.notes.toLowerCase(),
  });
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

export async function processEnquirySubmission(
  rawBody: unknown,
  deps: EnquirySubmissionDeps,
): Promise<EnquiryServiceResponse> {
  const validation = validateEnquiryPayload(rawBody);
  if (!validation.ok) {
    return {
      status: 400,
      body: { ok: false, error: validation.error },
    };
  }

  const payload = validation.data;

  if (!deps.repo.isConfigured()) {
    return {
      status: 503,
      body: {
        ok: false,
        error:
          'Enquiry persistence service is not configured yet. Please reach our Hyderabad desk on +91 80747 05165.',
      },
    };
  }

  const idempotencyKey =
    payload.idempotencyKey || `srv-${crypto.randomUUID()}`;
  const submissionFingerprint = computeSubmissionFingerprint(payload);
  const duplicateWindowMs = deps.duplicateWindowMs ?? DEFAULT_DUPLICATE_WINDOW_MS;

  try {
    const duplicate = await deps.repo.findRecentDuplicate(
      idempotencyKey,
      submissionFingerprint,
      duplicateWindowMs,
    );

    if (duplicate) {
      return {
        status: 409,
        body: {
          ok: false,
          duplicate: true,
          referenceId: duplicate.referenceId,
          error: `This enquiry has already been recorded (Reference: ${duplicate.referenceId}). Use the WhatsApp option or contact +91 80747 05165 if you need to update your request.`,
        },
      };
    }
  } catch (err) {
    console.error('Enquiry duplicate check error:', err);
    return {
      status: 500,
      body: {
        ok: false,
        error:
          'Unable to verify enquiry submission right now. Please try again or call +91 80747 05165.',
      },
    };
  }

  const referenceId = `RI-${new Date().getFullYear()}-${crypto
    .randomBytes(3)
    .toString('hex')
    .toUpperCase()}`;

  let persisted: { referenceId: string; submittedAt: string };
  try {
    persisted = await deps.repo.insertEnquiry({
      referenceId,
      idempotencyKey,
      submissionFingerprint,
      contactName: payload.contactName,
      companyName: payload.companyName,
      buyerType: payload.buyerType,
      cityState: payload.cityState,
      phone: payload.phone,
      email: payload.email,
      brands: payload.brands,
      products: payload.products,
      monthlyVolume: payload.monthlyVolume,
      notes: payload.notes,
    });
  } catch (err) {
    if (err instanceof DuplicateEnquiryError) {
      return {
        status: 409,
        body: {
          ok: false,
          duplicate: true,
          referenceId: err.existingReferenceId,
          error: err.existingReferenceId
            ? `This enquiry has already been recorded (Reference: ${err.existingReferenceId}).`
            : 'This enquiry has already been recorded.',
        },
      };
    }

    console.error('Enquiry persistence error:', err);
    return {
      status: 500,
      body: {
        ok: false,
        error:
          'Unable to save your enquiry to our database right now. Your details have been preserved — please retry or reach us on +91 80747 05165.',
      },
    };
  }

  // Send customer acknowledgement email ONLY after Supabase persistence succeeded.
  // Email failures are recorded cleanly and never cause database persistence to fail.
  const emailResult = await deps.mailer.sendCustomerAcknowledgement({
    to: payload.email,
    customerName: payload.contactName,
    referenceId: persisted.referenceId,
  });

  try {
    await deps.repo.updateEmailStatus(persisted.referenceId, {
      status: emailResult.sent ? 'sent' : 'failed',
      sent: emailResult.sent,
      emailId: emailResult.sent ? emailResult.emailId : undefined,
      error: emailResult.sent ? undefined : emailResult.error,
      sentAt: emailResult.sent ? new Date().toISOString() : undefined,
    });
  } catch (statusErr) {
    console.error('Failed to record email status in Supabase:', statusErr);
  }

  return {
    status: 201,
    body: {
      ok: true,
      persisted: true,
      referenceId: persisted.referenceId,
      submittedAt: persisted.submittedAt,
      emailStatus: {
        attempted: true,
        sent: emailResult.sent,
        status: emailResult.sent ? 'sent' : 'failed',
        emailId: emailResult.sent ? emailResult.emailId : undefined,
      },
      summary: {
        companyName: payload.companyName,
        contactName: payload.contactName,
        buyerType: payload.buyerType,
        cityState: payload.cityState,
        phone: payload.phone,
        email: payload.email,
        brands: payload.brands,
        products: payload.products,
        monthlyVolume: payload.monthlyVolume,
        notes: payload.notes,
      },
    },
  };
}
