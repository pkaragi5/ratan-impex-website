import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface NewEnquiryDbRecord {
  referenceId: string;
  idempotencyKey: string;
  submissionFingerprint: string;
  contactName: string;
  companyName: string;
  buyerType: string;
  cityState: string;
  phone: string;
  email: string;
  brands: string[];
  products: string[];
  monthlyVolume: string;
  notes: string;
}

export interface PersistedEnquiryResult {
  referenceId: string;
  submittedAt: string;
}

export interface EmailDeliveryUpdate {
  status: 'sent' | 'failed';
  sent: boolean;
  emailId?: string;
  error?: string;
  sentAt?: string;
}

export interface EnquiryRepository {
  isConfigured(): boolean;
  findRecentDuplicate(
    idempotencyKey: string,
    submissionFingerprint: string,
    windowMs: number,
  ): Promise<PersistedEnquiryResult | null>;
  insertEnquiry(record: NewEnquiryDbRecord): Promise<PersistedEnquiryResult>;
  updateEmailStatus(referenceId: string, update: EmailDeliveryUpdate): Promise<void>;
}

export class DuplicateEnquiryError extends Error {
  readonly existingReferenceId?: string;

  constructor(message: string, existingReferenceId?: string) {
    super(message);
    this.name = 'DuplicateEnquiryError';
    this.existingReferenceId = existingReferenceId;
  }
}

export function createSupabaseEnquiryRepository(): EnquiryRepository {
  let cachedClient: SupabaseClient | null = null;

  const getConfig = () => {
    const url = process.env.SUPABASE_URL?.trim() || '';
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
    return { url, serviceRoleKey };
  };

  const getClient = (): SupabaseClient => {
    if (cachedClient) return cachedClient;
    const { url, serviceRoleKey } = getConfig();
    if (!url || !serviceRoleKey) {
      throw new Error('Supabase server credentials are not configured.');
    }
    cachedClient = createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    return cachedClient;
  };

  return {
    isConfigured(): boolean {
      const { url, serviceRoleKey } = getConfig();
      return Boolean(url && serviceRoleKey);
    },

    async findRecentDuplicate(
      idempotencyKey: string,
      submissionFingerprint: string,
      windowMs: number,
    ): Promise<PersistedEnquiryResult | null> {
      const client = getClient();

      // 1. Check exact idempotency key match first
      const { data: idempMatch, error: idempErr } = await client
        .from('trade_enquiries')
        .select('reference_id, created_at')
        .eq('idempotency_key', idempotencyKey)
        .limit(1)
        .maybeSingle();

      if (idempErr) {
        console.error('Supabase duplicate check (idempotency) failed:', idempErr.message);
        throw new Error('Failed to verify enquiry submission state.');
      }

      if (idempMatch) {
        return {
          referenceId: idempMatch.reference_id,
          submittedAt: idempMatch.created_at,
        };
      }

      // 2. Check identical payload fingerprint within the recent submission window
      const cutoffIso = new Date(Date.now() - windowMs).toISOString();
      const { data: fpMatch, error: fpErr } = await client
        .from('trade_enquiries')
        .select('reference_id, created_at')
        .eq('submission_fingerprint', submissionFingerprint)
        .gte('created_at', cutoffIso)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (fpErr) {
        console.error('Supabase duplicate check (fingerprint) failed:', fpErr.message);
        throw new Error('Failed to verify enquiry submission state.');
      }

      if (fpMatch) {
        return {
          referenceId: fpMatch.reference_id,
          submittedAt: fpMatch.created_at,
        };
      }

      return null;
    },

    async insertEnquiry(record: NewEnquiryDbRecord): Promise<PersistedEnquiryResult> {
      const client = getClient();

      const { data, error } = await client
        .from('trade_enquiries')
        .insert({
          reference_id: record.referenceId,
          idempotency_key: record.idempotencyKey,
          submission_fingerprint: record.submissionFingerprint,
          contact_name: record.contactName,
          company_name: record.companyName,
          buyer_type: record.buyerType,
          city_state: record.cityState,
          phone: record.phone,
          email: record.email,
          brands: record.brands,
          products: record.products,
          monthly_volume: record.monthlyVolume,
          notes: record.notes,
          acknowledgement_email_status: 'pending',
          acknowledgement_email_sent: false,
        })
        .select('reference_id, created_at')
        .single();

      if (error) {
        if (error.code === '23505') {
          const existing = await client
            .from('trade_enquiries')
            .select('reference_id')
            .eq('idempotency_key', record.idempotencyKey)
            .maybeSingle();

          throw new DuplicateEnquiryError(
            'This enquiry has already been recorded.',
            existing.data?.reference_id,
          );
        }

        console.error('Supabase insertEnquiry failed:', error.message);
        throw new Error('Database persistence failed while recording enquiry.');
      }

      return {
        referenceId: data.reference_id,
        submittedAt: data.created_at,
      };
    },

    async updateEmailStatus(referenceId: string, update: EmailDeliveryUpdate): Promise<void> {
      const client = getClient();
      const { error } = await client
        .from('trade_enquiries')
        .update({
          acknowledgement_email_status: update.status,
          acknowledgement_email_sent: update.sent,
          acknowledgement_email_id: update.emailId ?? null,
          acknowledgement_email_error: update.error ? update.error.slice(0, 300) : null,
          acknowledgement_email_sent_at: update.sentAt ?? null,
        })
        .eq('reference_id', referenceId);

      if (error) {
        console.error('Supabase updateEmailStatus failed:', error.message);
        throw new Error('Failed to update acknowledgement email status.');
      }
    },
  };
}
