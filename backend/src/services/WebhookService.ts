export interface Webhook {
  id: string;
  url: string;
  events: string[];
  secret?: string;
  active: boolean;
  createdAt: string;
}

export interface WebhookEvent {
  event: string;
  timestamp: string;
  data: any;
  applicationId?: string;
  userId?: string;
}

export class WebhookService {
  private webhooks: Map<string, Webhook> = new Map();
  private eventQueue: WebhookEvent[] = [];

  constructor() {
    this.initializeSampleWebhooks();
  }

  private initializeSampleWebhooks() {
    const sampleWebhook: Webhook = {
      id: 'webhook_1',
      url: 'https://api.example.com/webhooks/multicloud',
      events: ['application.deployed', 'migration.completed', 'health.alert'],
      secret: 'webhook-secret-key',
      active: true,
      createdAt: new Date().toISOString()
    };
    
    this.webhooks.set(sampleWebhook.id, sampleWebhook);
  }

  createWebhook(webhook: Omit<Webhook, 'id' | 'createdAt'>): Webhook {
    const newWebhook: Webhook = {
      ...webhook,
      id: `webhook_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    
    this.webhooks.set(newWebhook.id, newWebhook);
    return newWebhook;
  }

  async triggerEvent(event: string, data: any, applicationId?: string): Promise<void> {
    const webhookEvent: WebhookEvent = {
      event,
      timestamp: new Date().toISOString(),
      data,
      applicationId,
      userId: 'current-user'
    };

    this.eventQueue.push(webhookEvent);
    await this.processWebhooks(webhookEvent);
  }

  private async processWebhooks(event: WebhookEvent): Promise<void> {
    const relevantWebhooks = Array.from(this.webhooks.values())
      .filter(webhook => webhook.active && webhook.events.includes(event.event));

    for (const webhook of relevantWebhooks) {
      try {
        await this.sendWebhook(webhook, event);
      } catch (error) {
        console.error(`Failed to send webhook to ${webhook.url}:`, error);
        // Implement retry logic here
      }
    }
  }

  private async sendWebhook(webhook: Webhook, event: WebhookEvent): Promise<void> {
    const payload = {
      ...event,
      signature: this.generateSignature(webhook.secret, JSON.stringify(event))
    };

    // In a real implementation, this would make an HTTP request
    console.log(`Sending webhook to ${webhook.url}:`, payload);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  private generateSignature(secret?: string, payload?: string): string {
    if (!secret || !payload) return '';
    
    // In a real implementation, use HMAC-SHA256
    return `signature_${Buffer.from(payload).toString('base64')}`;
  }

  getWebhooks(): Webhook[] {
    return Array.from(this.webhooks.values());
  }

  getWebhook(id: string): Webhook | undefined {
    return this.webhooks.get(id);
  }

  updateWebhook(id: string, updates: Partial<Webhook>): Webhook | null {
    const webhook = this.webhooks.get(id);
    if (!webhook) return null;

    const updatedWebhook = { ...webhook, ...updates };
    this.webhooks.set(id, updatedWebhook);
    return updatedWebhook;
  }

  deleteWebhook(id: string): boolean {
    return this.webhooks.delete(id);
  }

  getEventHistory(): WebhookEvent[] {
    return this.eventQueue.slice().reverse(); // Most recent first
  }
}
