/**
 * ServiceM8 Integration Module
 * Australia's dominant trade management software integration
 *
 * ServiceM8 API Documentation: https://developer.servicem8.com/docs
 */

export interface ServiceM8Config {
  email: string;
  password: string;
  baseUrl?: string;
}

export interface ServiceM8Job {
  uuid: string;
  job_address: string;
  job_contact_name: string;
  job_contact_phone: string;
  job_description: string;
  status: 'Quote' | 'Card' | 'Work Order' | 'Completed' | 'Cancelled';
  work_start_date: string;
  work_end_date: string;
  job_value?: number;
  urgency?: 'emergency' | 'urgent' | 'standard';
}

export interface ServiceM8Client {
  uuid: string;
  mobile: string;
  email?: string;
  first_name: string;
  last_name: string;
  company_name?: string;
  billing_address?: string;
}

export interface ServiceM8Appointment {
  uuid: string;
  job_uuid: string;
  start_date: string;
  end_date: string;
  staff_uuid?: string;
  description?: string;
  completed_datetime?: string;
}

/**
 * ServiceM8 API Client
 */
export class ServiceM8Client {
  private email: string;
  private password: string;
  private baseUrl: string;

  constructor(config: ServiceM8Config) {
    this.email = config.email;
    this.password = config.password;
    this.baseUrl = config.baseUrl || 'https://api.servicem8.com/api_1.0';
  }

  /**
   * Make authenticated request to ServiceM8 API
   */
  private async makeRequest<T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = 'GET',
    body?: any
  ): Promise<T> {
    const auth = Buffer.from(`${this.email}:${this.password}`).toString('base64');

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method,
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`ServiceM8 API Error: ${response.status} - ${error}`);
    }

    return response.json();
  }

  /**
   * Create a new job/work order in ServiceM8
   */
  async createJob(data: {
    contactName: string;
    contactPhone: string;
    contactEmail?: string;
    address: string;
    description: string;
    urgency: 'emergency' | 'urgent' | 'standard';
    estimatedValue?: number;
    scheduledDate?: string;
  }): Promise<ServiceM8Job> {
    // First, create or find the client
    const client = await this.createOrFindClient({
      mobile: data.contactPhone,
      first_name: data.contactName.split(' ')[0],
      last_name: data.contactName.split(' ').slice(1).join(' ') || data.contactName,
      email: data.contactEmail,
    });

    // Create the job
    const jobData = {
      client_uuid: client.uuid,
      job_address: data.address,
      job_contact_name: data.contactName,
      job_contact_phone: data.contactPhone,
      job_description: data.description,
      status: data.urgency === 'emergency' ? 'Work Order' : 'Quote',
      work_start_date: data.scheduledDate || new Date().toISOString(),
      job_value: data.estimatedValue,
      // Custom field for urgency (requires custom field setup in ServiceM8)
      'custom_field_urgency': data.urgency,
    };

    const job = await this.makeRequest<ServiceM8Job>('/job.json', 'POST', jobData);

    // If scheduled, create appointment
    if (data.scheduledDate) {
      await this.createAppointment({
        job_uuid: job.uuid,
        start_date: data.scheduledDate,
        description: data.description,
      });
    }

    return job;
  }

  /**
   * Create or find existing client by phone number
   */
  async createOrFindClient(data: {
    mobile: string;
    first_name: string;
    last_name: string;
    email?: string;
    company_name?: string;
  }): Promise<ServiceM8Client> {
    // Search for existing client by mobile
    try {
      const clients = await this.makeRequest<ServiceM8Client[]>(
        `/company.json?%24filter=mobile eq '${data.mobile}'`
      );

      if (clients && clients.length > 0) {
        return clients[0];
      }
    } catch (error) {
      console.log('Client not found, creating new:', error);
    }

    // Create new client
    const clientData = {
      mobile: data.mobile,
      email: data.email,
      first_name: data.first_name,
      last_name: data.last_name,
      company_name: data.company_name,
    };

    return this.makeRequest<ServiceM8Client>('/company.json', 'POST', clientData);
  }

  /**
   * Create an appointment/scheduled time for a job
   */
  async createAppointment(data: {
    job_uuid: string;
    start_date: string;
    end_date?: string;
    staff_uuid?: string;
    description?: string;
  }): Promise<ServiceM8Appointment> {
    const appointmentData = {
      job_uuid: data.job_uuid,
      start_date: data.start_date,
      end_date: data.end_date || new Date(new Date(data.start_date).getTime() + 2 * 60 * 60 * 1000).toISOString(),
      staff_uuid: data.staff_uuid,
      description: data.description,
    };

    return this.makeRequest<ServiceM8Appointment>('/jobactivity.json', 'POST', appointmentData);
  }

  /**
   * Update job status
   */
  async updateJobStatus(
    jobUuid: string,
    status: 'Quote' | 'Card' | 'Work Order' | 'Completed' | 'Cancelled'
  ): Promise<void> {
    await this.makeRequest(`/job.json/${jobUuid}`, 'PATCH', { status });
  }

  /**
   * Get job details
   */
  async getJob(jobUuid: string): Promise<ServiceM8Job> {
    return this.makeRequest<ServiceM8Job>(`/job.json/${jobUuid}`);
  }

  /**
   * Get all jobs for a date range
   */
  async getJobsByDateRange(startDate: string, endDate: string): Promise<ServiceM8Job[]> {
    return this.makeRequest<ServiceM8Job[]>(
      `/job.json?%24filter=work_start_date ge '${startDate}' and work_start_date le '${endDate}'`
    );
  }

  /**
   * Get client history
   */
  async getClientHistory(mobile: string): Promise<{
    client: ServiceM8Client | null;
    jobs: ServiceM8Job[];
    totalValue: number;
  }> {
    try {
      const clients = await this.makeRequest<ServiceM8Client[]>(
        `/company.json?%24filter=mobile eq '${mobile}'`
      );

      if (!clients || clients.length === 0) {
        return { client: null, jobs: [], totalValue: 0 };
      }

      const client = clients[0];

      const jobs = await this.makeRequest<ServiceM8Job[]>(
        `/job.json?%24filter=client_uuid eq '${client.uuid}'`
      );

      const totalValue = jobs.reduce((sum, job) => sum + (job.job_value || 0), 0);

      return { client, jobs, totalValue };
    } catch (error) {
      console.error('Error fetching client history:', error);
      return { client: null, jobs: [], totalValue: 0 };
    }
  }

  /**
   * Sync appointment to calendar
   */
  async syncAppointmentToCalendar(appointmentUuid: string): Promise<void> {
    // ServiceM8 has built-in calendar sync to Google Calendar, iCal
    // This is typically configured per-business in ServiceM8 settings
    // We just need to ensure the appointment is created
    console.log(`Appointment ${appointmentUuid} will sync via ServiceM8 calendar integration`);
  }

  /**
   * Add notes to a job
   */
  async addJobNote(jobUuid: string, note: string): Promise<void> {
    await this.makeRequest('/jobnote.json', 'POST', {
      job_uuid: jobUuid,
      note,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Check staff availability (requires staff module)
   */
  async getStaffAvailability(staffUuid: string, date: string): Promise<ServiceM8Appointment[]> {
    return this.makeRequest<ServiceM8Appointment[]>(
      `/jobactivity.json?%24filter=staff_uuid eq '${staffUuid}' and start_date ge '${date}'`
    );
  }
}

/**
 * Helper: Convert VoiceRoo appointment to ServiceM8 job
 */
export async function syncVoiceRooToServiceM8(
  servicem8: ServiceM8Client,
  appointment: {
    customer_name: string;
    customer_phone: string;
    customer_email?: string;
    customer_address: string;
    service_description: string;
    urgency: 'emergency' | 'urgent' | 'standard';
    quoted_price?: number;
    scheduled_date: string;
  }
): Promise<ServiceM8Job> {
  return servicem8.createJob({
    contactName: appointment.customer_name,
    contactPhone: appointment.customer_phone,
    contactEmail: appointment.customer_email,
    address: appointment.customer_address,
    description: appointment.service_description,
    urgency: appointment.urgency,
    estimatedValue: appointment.quoted_price,
    scheduledDate: appointment.scheduled_date,
  });
}

/**
 * Helper: Check if customer is VIP in ServiceM8
 */
export async function isServiceM8VIP(
  servicem8: ServiceM8Client,
  phone: string
): Promise<{ isVIP: boolean; totalJobs: number; totalValue: number }> {
  const history = await servicem8.getClientHistory(phone);

  const isVIP = history.jobs.length >= 3 || history.totalValue >= 2000;

  return {
    isVIP,
    totalJobs: history.jobs.length,
    totalValue: history.totalValue,
  };
}

/**
 * Initialize ServiceM8 client from environment
 */
export function createServiceM8Client(): ServiceM8Client {
  const email = process.env.SERVICEM8_EMAIL;
  const password = process.env.SERVICEM8_PASSWORD;

  if (!email || !password) {
    throw new Error('ServiceM8 credentials not configured. Set SERVICEM8_EMAIL and SERVICEM8_PASSWORD.');
  }

  return new ServiceM8Client({ email, password });
}
