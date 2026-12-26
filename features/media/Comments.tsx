"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Loader2, Send, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { supabase } from "@/lib/supabase/client";
import { useRole } from "@/providers/RoleProvider";
import { btn, field, label } from "@/components/dashboard/PageKit";
import { cn } from "@/lib/utils";

type Comment = { id: string; user_id: string; user_name: string; content: string; created_at: string };
const COLUMNS = "id, user_id, user_name, content, created_at";

/** Comments of one post, live through Supabase realtime. */
export function Comments({ mediaId }: { mediaId: string }) {
  const { isAdmin } = useRole();
  const { data: auth } = trpc.auth.getSession.useQuery();
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const list = useRef<HTMLUListElement>(null);

  const add = (row: Comment) => setComments((all) => (all?.some((c) => c.id === row.id) ? all : [...(all ?? []), row]));
  const drop = (id: string) => setComments((all) => all?.filter((c) => c.id !== id) ?? null);

  useEffect(() => {
    let active = true;
    supabase.from("media_comments").select(COLUMNS).eq("media_id", mediaId).order("created_at", { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setFailed(true);
        else setComments(data as Comment[]);
      });

    const channel = supabase
      .channel(`media_comments:${mediaId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "media_comments", filter: `media_id=eq.${mediaId}` }, (p) => add(p.new as Comment))
      // Postgres can't filter deletes by media_id; matching on id is enough.
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "media_comments" }, (p) => drop((p.old as { id: string }).id))
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [mediaId]);

  // Keep the newest comment in view without scrolling the whole dialog.
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [comments?.length]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const content = text.trim();
    const user = auth?.user;
    if (!content || !user || sending) return;
    setSending(true);
    const { data, error } = await supabase
      .from("media_comments")
      .insert({ media_id: mediaId, user_id: user.id, user_name: auth.profile?.full_name || "Isko", content })
      .select(COLUMNS)
      .single();
    setSending(false);
    if (error) return void toast.error(error.message);
    add(data as Comment);
    setText("");
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("media_comments").delete().eq("id", id);
    if (error) toast.error(error.message);
    else drop(id);
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col" aria-label="Comments">
      <h3 className={cn(label, "border-b border-white/[0.07] pb-2")}>Comments{comments?.length ? ` (${comments.length})` : ""}</h3>
      <ul ref={list} className="max-h-64 min-h-24 flex-1 space-y-3.5 overflow-y-auto py-3">
        {failed ? (
          <li className="py-6 text-center text-sm text-white/50">Couldn&apos;t load comments.</li>
        ) : !comments ? (
          <li><Loader2 className="mx-auto my-6 size-4 animate-spin text-white/40" /></li>
        ) : comments.length === 0 ? (
          <li className="py-6 text-center text-sm text-white/50">No comments yet.</li>
        ) : (
          comments.map((c) => (
            <li key={c.id} className="flex items-start gap-2.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ia-maroon text-xs font-bold text-white" aria-hidden="true">
                {c.user_name[0]?.toUpperCase() ?? "?"}
              </span>
              <div className="min-w-0 flex-1 text-[13px]">
                <span className="font-semibold text-white">{c.user_name}</span>
                <span className="ml-2 text-[11px] text-white/45">{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</span>
                <p className="break-words leading-relaxed text-white/80">{c.content}</p>
              </div>
              {(isAdmin || c.user_id === auth?.user?.id) && (
                <button type="button" onClick={() => remove(c.id)} aria-label={`Delete comment by ${c.user_name}`} className="flex size-6 shrink-0 items-center justify-center text-white/40 hover:text-white">
                  <X className="size-3.5" />
                </button>
              )}
            </li>
          ))
        )}
      </ul>
      <form onSubmit={submit} className="flex gap-2 border-t border-white/[0.07] pt-3">
        <input aria-label="Add a comment" placeholder="Add a comment" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} className={field} />
        <button type="submit" aria-label="Send comment" disabled={!text.trim() || sending} className={cn(btn.primary, "w-10 shrink-0 px-0")}>
          {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        </button>
      </form>
    </section>
  );
}
