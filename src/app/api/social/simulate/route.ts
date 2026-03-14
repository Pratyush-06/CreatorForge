import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type SimulatedNotification = {
  user_id: string;
  platform: string;
  type: string;
  source_user_handle: string;
  source_user_avatar: string;
  content: string;
  post_title?: string;
  created_at: string;
  metadata: {
    simulated: boolean;
    seed_key: string;
  };
};

type SimulatedConversation = {
  user_id: string;
  platform: string;
  participant_handle: string;
  participant_avatar: string;
  last_message_preview: string;
  unread_count: number;
  status: string;
  last_activity_at: string;
};

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { data: connections } = await supabase
      .from("social_connections")
      .select("platform")
      .eq("user_id", user.id)
      .eq("is_active", true);

    const realConnections = connections?.map((connection) => connection.platform) || [];
    const demoPlatforms = ["linkedin", "twitter", "instagram", "telegram"];
    const connectedPlatforms = [...new Set([...realConnections, ...demoPlatforms])];
    const isDemoMode = realConnections.length === 0;

    console.log(`[Simulate] User: ${user.id} (${user.email})`);
    console.log(`[Simulate] Real connections: ${realConnections.join(", ") || "NONE"}`);
    console.log(`[Simulate] Total simulated: ${connectedPlatforms.join(", ")}`);

    const notifications: SimulatedNotification[] = [
      {
        user_id: user.id,
        platform: "twitter",
        type: "mention",
        source_user_handle: "@design_system_guru",
        source_user_avatar: "DS",
        content: "Just tried the new layout from @CreatorForge and it's absolutely gorgeous. Finally a tool that gets SaaS aesthetics right.",
        created_at: new Date(Date.now() - 4 * 60000).toISOString(),
        metadata: { simulated: true, seed_key: "twitter-design-system-guru-mention" },
      },
      {
        user_id: user.id,
        platform: "linkedin",
        type: "comment",
        source_user_handle: "Elena Rodriguez",
        source_user_avatar: "ER",
        content: "This is exactly what our agency has been looking for to manage multiple clients. Will this support approval workflows?",
        post_title: "Announcing CreatorForge 2.0",
        created_at: new Date(Date.now() - 25 * 60000).toISOString(),
        metadata: { simulated: true, seed_key: "linkedin-elena-rodriguez-comment" },
      },
      {
        user_id: user.id,
        platform: "instagram",
        type: "reaction",
        source_user_handle: "techie_steve",
        source_user_avatar: "TS",
        content: "Liked your comment: 'Dark mode everything.'",
        created_at: new Date(Date.now() - 3600000).toISOString(),
        metadata: { simulated: true, seed_key: "instagram-techie-steve-reaction" },
      },
      {
        user_id: user.id,
        platform: "youtube",
        type: "comment",
        source_user_handle: "CreatorHQ",
        source_user_avatar: "HQ",
        content: "Great breakdown of the new algorithm changes! Would love to see a deep dive into the retention metrics next.",
        post_title: "Beating the 2026 YouTube Algorithm",
        created_at: new Date(Date.now() - 3 * 3600000).toISOString(),
        metadata: { simulated: true, seed_key: "youtube-creatorhq-comment" },
      },
      {
        user_id: user.id,
        platform: "facebook",
        type: "reaction",
        source_user_handle: "Sarah Jenkins",
        source_user_avatar: "SJ",
        content: "Loved your post.",
        post_title: "Weekly Update: Building in Public",
        created_at: new Date(Date.now() - 5 * 3600000).toISOString(),
        metadata: { simulated: true, seed_key: "facebook-sarah-jenkins-reaction" },
      },
      {
        user_id: user.id,
        platform: "telegram",
        type: "mention",
        source_user_handle: "@ForwardThinkingBot",
        source_user_avatar: "FT",
        content: "New subscriber alert. Welcome aboard. Type /help to see what CreatorForge can do for your community.",
        created_at: new Date(Date.now() - 15 * 60000).toISOString(),
        metadata: { simulated: true, seed_key: "telegram-forwardthinkingbot-mention" },
      },
    ].filter((notification) => connectedPlatforms.includes(notification.platform));

    if (notifications.length > 0) {
      const { data: existingNotifications, error: existingNotificationsError } = await supabase
        .from("notifications")
        .select("platform, source_user_handle, content, post_title")
        .eq("user_id", user.id);

      if (existingNotificationsError) {
        throw existingNotificationsError;
      }

      const existingNotificationKeys = new Set(
        (existingNotifications || []).map((notification) =>
          [
            notification.platform,
            notification.source_user_handle,
            notification.content,
            notification.post_title || "",
          ].join("::")
        )
      );

      const notificationsToInsert = notifications.filter((notification) => {
        const key = [
          notification.platform,
          notification.source_user_handle,
          notification.content,
          notification.post_title || "",
        ].join("::");

        return !existingNotificationKeys.has(key);
      });

      if (notificationsToInsert.length > 0) {
        const { error: insertNotificationsError } = await supabase
          .from("notifications")
          .insert(notificationsToInsert);

        if (insertNotificationsError) {
          throw insertNotificationsError;
        }
      }
    }

    const conversations: SimulatedConversation[] = [
      {
        user_id: user.id,
        platform: "instagram",
        participant_handle: "Sarah Jenkins",
        participant_avatar: "SJ",
        last_message_preview: "Are you accepting new brand deals for Q4?",
        unread_count: 1,
        status: "open",
        last_activity_at: new Date(Date.now() - 12 * 60000).toISOString(),
      },
      {
        user_id: user.id,
        platform: "linkedin",
        participant_handle: "TechStart Inc.",
        participant_avatar: "TI",
        last_message_preview: "Loved your latest post about scaling architectures. We'd love to chat.",
        unread_count: 1,
        status: "open",
        last_activity_at: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        user_id: user.id,
        platform: "telegram",
        participant_handle: "Alex (Telegram)",
        participant_avatar: "A",
        last_message_preview: "Is the Telegram bot API ready for testing? I'd love to integrate it.",
        unread_count: 0,
        status: "open",
        last_activity_at: new Date(Date.now() - 2 * 3600000).toISOString(),
      },
    ].filter((conversation) => connectedPlatforms.includes(conversation.platform));

    const { data: existingConversations, error: existingConversationsError } = await supabase
      .from("conversations")
      .select("id, platform, participant_handle")
      .eq("user_id", user.id);

    if (existingConversationsError) {
      throw existingConversationsError;
    }

    const existingConversationMap = new Map(
      (existingConversations || []).map((conversation) => [
        `${conversation.platform}::${conversation.participant_handle}`,
        conversation.id,
      ])
    );

    for (const conversation of conversations) {
      const conversationKey = `${conversation.platform}::${conversation.participant_handle}`;
      let conversationId = existingConversationMap.get(conversationKey);

      if (conversationId) {
        const { error: updateConversationError } = await supabase
          .from("conversations")
          .update({
            last_message_preview: conversation.last_message_preview,
            unread_count: conversation.unread_count,
            status: conversation.status,
            last_activity_at: conversation.last_activity_at,
          })
          .eq("id", conversationId)
          .eq("user_id", user.id);

        if (updateConversationError) {
          throw updateConversationError;
        }
      } else {
        const { data: newConversation, error: insertConversationError } = await supabase
          .from("conversations")
          .insert(conversation)
          .select("id")
          .single();

        if (insertConversationError) {
          throw insertConversationError;
        }

        conversationId = newConversation?.id;

        if (conversationId) {
          existingConversationMap.set(conversationKey, conversationId);
        }
      }

      if (!conversationId) {
        continue;
      }

      const { data: existingMessages, error: existingMessagesError } = await supabase
        .from("messages")
        .select("sender_handle, content")
        .eq("conversation_id", conversationId);

      if (existingMessagesError) {
        throw existingMessagesError;
      }

      const alreadyHasSeedMessage = (existingMessages || []).some(
        (message) =>
          message.sender_handle === conversation.participant_handle &&
          message.content === conversation.last_message_preview
      );

      if (!alreadyHasSeedMessage) {
        const { error: insertMessageError } = await supabase.from("messages").insert({
          conversation_id: conversationId,
          sender_handle: conversation.participant_handle,
          content: conversation.last_message_preview,
          is_from_me: false,
          created_at: conversation.last_activity_at,
        });

        if (insertMessageError) {
          throw insertMessageError;
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: isDemoMode
        ? "Demo Mode Active: Simulated activity for all platforms (Instagram, Twitter, YouTube, LinkedIn, Facebook, Telegram)."
        : `Simulated activity for: ${connectedPlatforms.join(", ")}`,
      counts: {
        notifications: notifications.length,
        conversations: conversations.length,
      },
    });
  } catch (error: any) {
    console.error("Simulation error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
