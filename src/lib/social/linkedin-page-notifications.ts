import { createServiceClient } from "@/lib/supabase/service";

const LINKEDIN_MARKETING_VERSION = process.env.LINKEDIN_MARKETING_VERSION || "202601";
const LINKEDIN_EVENT_TYPE = "ORGANIZATION_SOCIAL_ACTION_NOTIFICATIONS";
const ALL_NOTIFICATION_ACTIONS = [
  "LIKE",
  "COMMENT",
  "SHARE",
  "SHARE_MENTION",
  "ADMIN_COMMENT",
  "COMMENT_EDIT",
  "COMMENT_DELETE",
];

type LinkedInWebhookPayload = {
  type?: string;
  notifications?: LinkedInOrganizationNotification[];
};

type LinkedInOrganizationNotification = {
  notificationId?: number;
  organizationalEntity?: string;
  action?: string;
  sourcePost?: string;
  decoratedSourcePost?: any;
  lastModifiedAt?: number;
  generatedActivity?: string;
  decoratedGeneratedActivity?: any;
  subscriber?: string;
};

function getLinkedInHeaders(accessToken: string) {
  return {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
    "LinkedIn-Version": LINKEDIN_MARKETING_VERSION,
    "X-Restli-Protocol-Version": "2.0.0",
  };
}

function getWebhookUrl() {
  const explicitWebhookUrl = process.env.LINKEDIN_WEBHOOK_URL?.trim();
  if (explicitWebhookUrl) {
    return explicitWebhookUrl;
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!appUrl) {
    throw new Error("Missing NEXT_PUBLIC_APP_URL or LINKEDIN_WEBHOOK_URL for LinkedIn webhooks.");
  }

  return `${appUrl.replace(/\/$/, "")}/api/webhooks/linkedin`;
}

function getDeveloperApplicationUrn() {
  const explicitUrn = process.env.LINKEDIN_DEVELOPER_APPLICATION_URN?.trim();
  if (explicitUrn) {
    return explicitUrn;
  }

  const appId = process.env.LINKEDIN_DEVELOPER_APPLICATION_ID?.trim();
  if (!appId) {
    throw new Error("Missing LINKEDIN_DEVELOPER_APPLICATION_ID or LINKEDIN_DEVELOPER_APPLICATION_URN.");
  }

  return `urn:li:developerApplication:${appId}`;
}

function toPersonUrn(personId: string) {
  return personId.startsWith("urn:li:person:") ? personId : `urn:li:person:${personId}`;
}

function encodeUrn(urn: string) {
  return encodeURIComponent(urn);
}

function extractOrganizationUrns(value: unknown, orgs = new Set<string>()) {
  if (typeof value === "string" && value.startsWith("urn:li:organization:")) {
    orgs.add(value);
    return orgs;
  }

  if (Array.isArray(value)) {
    value.forEach((entry) => extractOrganizationUrns(entry, orgs));
    return orgs;
  }

  if (value && typeof value === "object") {
    Object.values(value).forEach((entry) => extractOrganizationUrns(entry, orgs));
  }

  return orgs;
}

function truncateText(value: string | null | undefined, maxLength = 120) {
  if (!value) {
    return undefined;
  }

  const compact = value.replace(/\s+/g, " ").trim();
  if (!compact) {
    return undefined;
  }

  return compact.length <= maxLength ? compact : `${compact.slice(0, maxLength - 1)}...`;
}

function getDecoratedText(value: any): string | undefined {
  return (
    value?.commentary?.text ||
    value?.commentary ||
    value?.text ||
    value?.share?.text ||
    value?.comment?.message?.text ||
    value?.comment?.text ||
    value?.message?.text ||
    value?.message
  );
}

function mapNotificationType(action: string | undefined) {
  switch (action) {
    case "LIKE":
      return "reaction";
    case "SHARE":
      return "repost";
    case "SHARE_MENTION":
      return "mention";
    case "COMMENT":
    case "ADMIN_COMMENT":
    case "COMMENT_EDIT":
    case "COMMENT_DELETE":
      return "comment";
    default:
      return "mention";
  }
}

function buildNotificationContent(notification: LinkedInOrganizationNotification) {
  const preview =
    truncateText(getDecoratedText(notification.decoratedGeneratedActivity), 160) ||
    truncateText(getDecoratedText(notification.decoratedSourcePost), 160);

  switch (notification.action) {
    case "LIKE":
      return "Someone reacted to your LinkedIn Page post.";
    case "COMMENT":
      return preview ? `New LinkedIn Page comment: "${preview}"` : "New LinkedIn Page comment on your post.";
    case "ADMIN_COMMENT":
      return preview ? `New admin comment on your LinkedIn Page: "${preview}"` : "New admin comment on your LinkedIn Page.";
    case "COMMENT_EDIT":
      return preview ? `A LinkedIn Page comment was edited: "${preview}"` : "A LinkedIn Page comment was edited.";
    case "COMMENT_DELETE":
      return "A LinkedIn Page comment was deleted.";
    case "SHARE":
      return preview ? `Your LinkedIn Page post was shared: "${preview}"` : "Your LinkedIn Page post was shared.";
    case "SHARE_MENTION":
      return preview ? `Your LinkedIn Page was mentioned in a share: "${preview}"` : "Your LinkedIn Page was mentioned in a share.";
    default:
      return preview || "New LinkedIn Page activity.";
  }
}

function buildPostTitle(notification: LinkedInOrganizationNotification) {
  const decoratedText = truncateText(getDecoratedText(notification.decoratedSourcePost), 100);
  if (decoratedText) {
    return decoratedText;
  }

  return notification.sourcePost || notification.generatedActivity;
}

async function linkedinRestRequest<T>(
  accessToken: string,
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`https://api.linkedin.com/rest${path}`, {
    ...init,
    headers: {
      ...getLinkedInHeaders(accessToken),
      ...(init?.headers || {}),
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`LinkedIn API error (${response.status}): ${errorText}`);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

async function getExistingLinkedInNotificationIds(userId: string) {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("metadata")
    .eq("user_id", userId)
    .eq("platform", "linkedin")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    throw error;
  }

  return new Set(
    (data || [])
      .map((row) => row.metadata?.notification_id)
      .filter((value) => value !== null && value !== undefined)
      .map((value) => String(value))
  );
}

export function isLinkedInNotificationsConfigured() {
  return Boolean(
    process.env.LINKEDIN_CLIENT_SECRET &&
      (process.env.LINKEDIN_DEVELOPER_APPLICATION_URN || process.env.LINKEDIN_DEVELOPER_APPLICATION_ID) &&
      (process.env.LINKEDIN_WEBHOOK_URL || process.env.NEXT_PUBLIC_APP_URL)
  );
}

export async function fetchLinkedInAdminOrganizations(accessToken: string) {
  const response = await linkedinRestRequest<{ elements?: any[] }>(
    accessToken,
    "/organizationAcls?q=roleAssignee&role=ADMINISTRATOR&state=APPROVED&count=100",
    { method: "GET" }
  );

  return [...extractOrganizationUrns(response.elements || [])];
}

export async function subscribeLinkedInPageNotifications(
  accessToken: string,
  personId: string,
  organizationUrn: string
) {
  const developerApplicationUrn = getDeveloperApplicationUrn();
  const webhook = getWebhookUrl();
  const personUrn = toPersonUrn(personId);
  const resourceKey = `(developerApplication:${encodeUrn(
    developerApplicationUrn
  )},user:${encodeUrn(personUrn)},entity:${encodeUrn(organizationUrn)},eventType:${LINKEDIN_EVENT_TYPE})`;

  return linkedinRestRequest<{ expiresAt?: string; webhook?: string }>(
    accessToken,
    `/eventSubscriptions/${resourceKey}`,
    {
      method: "PUT",
      body: JSON.stringify({ webhook }),
    }
  );
}

export async function pullLinkedInPageNotifications(
  accessToken: string,
  organizationUrn: string,
  startMs?: number
) {
  const params = new URLSearchParams({
    q: "criteria",
    actions: `List(${ALL_NOTIFICATION_ACTIONS.join(",")})`,
    organizationalEntity: organizationUrn,
  });

  if (startMs) {
    params.set("timeRange.start", String(startMs));
  }

  return linkedinRestRequest<{ elements?: LinkedInOrganizationNotification[] }>(
    accessToken,
    `/organizationalEntityNotifications?${params.toString()}`,
    { method: "GET" }
  );
}

export async function syncLinkedInPageSubscriptions(input: {
  userId: string;
  connectionId: string;
  accessToken: string;
  personId: string;
}) {
  if (!isLinkedInNotificationsConfigured()) {
    throw new Error(
      "LinkedIn page notifications are not fully configured. Set LINKEDIN_DEVELOPER_APPLICATION_ID or LINKEDIN_DEVELOPER_APPLICATION_URN and LINKEDIN_WEBHOOK_URL or NEXT_PUBLIC_APP_URL."
    );
  }

  const organizations = await fetchLinkedInAdminOrganizations(input.accessToken);
  const bootstrapWindowHours = Number(process.env.LINKEDIN_NOTIFICATION_BOOTSTRAP_WINDOW_HOURS || "24");
  const bootstrapStartMs = Date.now() - bootstrapWindowHours * 60 * 60 * 1000;
  const existingNotificationIds = await getExistingLinkedInNotificationIds(input.userId);
  const supabase = createServiceClient();

  let insertedNotifications = 0;
  let subscribedOrganizations = 0;

  for (const organizationUrn of organizations) {
    await subscribeLinkedInPageNotifications(input.accessToken, input.personId, organizationUrn);
    subscribedOrganizations += 1;

    const pulled = await pullLinkedInPageNotifications(input.accessToken, organizationUrn, bootstrapStartMs);
    const notificationsToInsert = (pulled.elements || [])
      .filter((notification) => notification.notificationId !== undefined)
      .filter((notification) => !existingNotificationIds.has(String(notification.notificationId)))
      .map((notification) => {
        existingNotificationIds.add(String(notification.notificationId));

        return {
          user_id: input.userId,
          platform: "linkedin",
          type: mapNotificationType(notification.action),
          source_user_handle: "LinkedIn Page",
          content: buildNotificationContent(notification),
          post_title: buildPostTitle(notification),
          metadata: {
            event_type: LINKEDIN_EVENT_TYPE,
            notification_id: notification.notificationId,
            action: notification.action,
            organization_urn: notification.organizationalEntity || organizationUrn,
            source_post: notification.sourcePost,
            generated_activity: notification.generatedActivity,
            last_modified_at: notification.lastModifiedAt,
            subscriber: notification.subscriber,
            raw: notification,
          },
          created_at: notification.lastModifiedAt
            ? new Date(notification.lastModifiedAt).toISOString()
            : new Date().toISOString(),
        };
      });

    if (notificationsToInsert.length > 0) {
      const { error } = await supabase.from("notifications").insert(notificationsToInsert);
      if (error) {
        throw error;
      }

      insertedNotifications += notificationsToInsert.length;
    }
  }

  const { error: updateError } = await supabase
    .from("social_connections")
    .update({ last_synced_at: new Date().toISOString() })
    .eq("id", input.connectionId)
    .eq("user_id", input.userId);

  if (updateError) {
    throw updateError;
  }

  return {
    subscribedOrganizations,
    insertedNotifications,
    organizations,
  };
}

export async function handleLinkedInWebhookPayload(payload: LinkedInWebhookPayload) {
  if (payload.type !== LINKEDIN_EVENT_TYPE || !Array.isArray(payload.notifications)) {
    return { processed: 0 };
  }

  const supabase = createServiceClient();
  const personIds = [...new Set(
    payload.notifications
      .map((notification) => notification.subscriber)
      .filter((value): value is string => Boolean(value))
      .map((value) => value.replace("urn:li:person:", ""))
  )];

  if (personIds.length === 0) {
    return { processed: 0 };
  }

  const { data: connections, error: connectionsError } = await supabase
    .from("social_connections")
    .select("user_id, platform_user_id")
    .eq("platform", "linkedin")
    .eq("is_active", true)
    .in("platform_user_id", personIds);

  if (connectionsError) {
    throw connectionsError;
  }

  const userIdByPersonId = new Map(
    (connections || []).map((connection) => [connection.platform_user_id, connection.user_id])
  );

  const existingNotificationIds = new Map<string, Set<string>>();
  let processed = 0;

  for (const notification of payload.notifications) {
    const subscriber = notification.subscriber?.replace("urn:li:person:", "");
    const userId = subscriber ? userIdByPersonId.get(subscriber) : null;
    if (!userId || notification.notificationId === undefined) {
      continue;
    }

    if (!existingNotificationIds.has(userId)) {
      existingNotificationIds.set(userId, await getExistingLinkedInNotificationIds(userId));
    }

    const ids = existingNotificationIds.get(userId)!;
    const notificationId = String(notification.notificationId);
    if (ids.has(notificationId)) {
      continue;
    }

    const { error } = await supabase.from("notifications").insert({
      user_id: userId,
      platform: "linkedin",
      type: mapNotificationType(notification.action),
      source_user_handle: "LinkedIn Page",
      content: buildNotificationContent(notification),
      post_title: buildPostTitle(notification),
      metadata: {
        event_type: LINKEDIN_EVENT_TYPE,
        notification_id: notification.notificationId,
        action: notification.action,
        organization_urn: notification.organizationalEntity,
        source_post: notification.sourcePost,
        generated_activity: notification.generatedActivity,
        last_modified_at: notification.lastModifiedAt,
        subscriber: notification.subscriber,
        raw: notification,
      },
      created_at: notification.lastModifiedAt
        ? new Date(notification.lastModifiedAt).toISOString()
        : new Date().toISOString(),
    });

    if (error) {
      throw error;
    }

    ids.add(notificationId);
    processed += 1;
  }

  return { processed };
}
