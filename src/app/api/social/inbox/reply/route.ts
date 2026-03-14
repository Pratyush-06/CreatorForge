import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { conversationId, content } = await request.json();

    if (!conversationId || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 1. Insert the message
    const { data: message, error: messageError } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        sender_handle: "me",
        content,
        is_from_me: true
      })
      .select()
      .single();

    if (messageError) throw messageError;

    // 2. Update conversation last activity
    await supabase
      .from("conversations")
      .update({ 
        last_message_preview: content,
        last_activity_at: new Date().toISOString()
      })
      .eq("id", conversationId)
      .eq("user_id", user.id);

    return NextResponse.json({
      success: true,
      message
    });
  } catch (error: any) {
    console.error("Reply POST error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
