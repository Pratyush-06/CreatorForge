import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { id: conversationId } = params;

    const { data: messages, error } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    if (error) throw error;

    // Also mark conversation as read
    await supabase
      .from("conversations")
      .update({ unread_count: 0 })
      .eq("id", conversationId)
      .eq("user_id", user.id);

    return NextResponse.json({
      success: true,
      messages: messages || []
    });
  } catch (error: any) {
    console.error("Message History GET error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
