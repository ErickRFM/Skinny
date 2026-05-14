import type { NotificationPreference, NotificationRequest } from '@neon-ai/contracts';

const severityWeight = { info: 1, warning: 2, critical: 3 };

export class NotificationRouter {
  route(request: NotificationRequest, preference?: NotificationPreference) {
    const channels = preference?.channels ?? request.channels;
    const minSeverity = preference?.minSeverity ?? 'info';
    if (severityWeight[request.severity] < severityWeight[minSeverity]) return [];
    return channels.filter((channel) => request.channels.includes(channel)).map((channel) => ({
      channel,
      tenantId: request.tenantId,
      userId: request.userId,
      title: request.title,
      body: request.body,
      dedupeKey: `${request.dedupeKey}:${channel}`
    }));
  }
}
