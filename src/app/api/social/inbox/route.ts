import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { data: conversations, error } = await supabase
      .from("conversations")
      .select("*")
      .eq("user_id", user.id)
      .order("last_activity_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      conversations: conversations || []
    });
  } catch (error: any) {
    console.error("Inbox GET error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
