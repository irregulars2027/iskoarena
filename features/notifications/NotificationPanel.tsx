"use client";

// ─── NotificationPanel ───────────────────────────────────────────────────────
// Floating dropdown showing the notification list. Positioned relative to the
// anchor rect of the bell button that opened it. Closes on backdrop click,
// X button, or Escape key.

import { useEffect, type CSSProperties, type ReactNode } from "react";
import { Bell, Circle, Trophy, CalendarPlus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { timeAgo } from "./helpers";
import { useNotifications } from "./NotificationProvider";
import type { NotificationType } from "./types";

// Per-type icon (kept inline — purely presentational, not worth a separate file)
const ICON: Record<NotificationType, ReactNode> = {
  new_match: <CalendarPlus size={14} className="text-ia-gold" />,
  match_live: <Circle size={14} className="text-ia-accent fill-ia-accent animate-pulse" />,
  match_finished: <Trophy size={14} className="text-white/60" />,
};

interface Props {
  onClose: () => void;
  anchorRect: DOMRect | null;  // The bell button's bounding box, used for positioning
}

export function NotificationPanel({ onClose, anchorRect }: Props) {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();

  // Only ever rendered after a click, so window is always available here.
  const style: CSSProperties = anchorRect
    ? { position: "fixed", top: anchorRect.bottom + 8, right: Math.max(8, window.innerWidth - anchorRect.right) }
    : { position: "fixed", top: 64, right: 24 };

  // Escape closes the panel — accessibility + power-user habit
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <>
      {/* Backdrop — click anywhere outside to close */}
      <div className="fixed inset-0 z-[90]" onClick={onClose} aria-hidden="true" />

      {/* Panel */}
      <div
        style={style}
        role="dialog"
        aria-label="Notifications"
        className="w-80 max-w-[calc(100vw-16px)] z-[100] bg-ia-card-elev border border-white/10 rounded-[3px] shadow-[0_24px_48px_rgba(0,0,0,0.7)] overflow-hidden"
      >
        {/* Header — title + unread badge + mark-all + close */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07]">
          <div className="flex items-center gap-2">
            <Bell size={14} className="text-white/65" />
            <span className="font-bebas text-base tracking-[0.08em] text-white">Notifications</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-ia-accent text-[10px] font-bold text-white leading-none">
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-[10px] font-medium text-white/55 hover:text-white transition-colors px-1"
              >
                Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Close notifications"
              className="w-6 h-6 rounded-md hover:bg-white/10 flex items-center justify-center text-white/65 hover:text-white transition-all"
            >
              <X size={11} />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="max-h-[360px] overflow-y-auto divide-y divide-white/[0.05]">
          {notifications.length === 0 ? (
            // Empty state — neutral, no error tone
            <div className="flex flex-col items-center justify-center py-10 gap-2 text-white/55">
              <Bell size={28} strokeWidth={1.2} />
              <p className="text-xs">No notifications yet</p>
            </div>
          ) : (
            notifications.map(n => (
              <button
                key={n.id}
                onClick={() => markRead(n.id)}
                className={cn(
                  "w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-white/[0.04] transition-colors",
                  !n.read && "bg-white/[0.03]",  // Subtle highlight for unread rows
                )}
              >
                {/* Type icon — visual anchor */}
                <div className="w-7 h-7 rounded-[3px] bg-white/[0.04] border border-white/10 flex items-center justify-center flex-shrink-0">
                  {ICON[n.type]}
                </div>
                {/* Title + body + relative time */}
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    "text-xs font-semibold truncate",
                    n.read ? "text-white/65" : "text-white",
                  )}>
                    {n.title}
                  </p>
                  <p className="text-[11px] text-white/55 mt-0.5 line-clamp-2 leading-relaxed">
                    {n.body}
                  </p>
                  <p className="text-[10px] text-white/55 mt-1">{timeAgo(n.timestamp)}</p>
                </div>
                {/* Unread dot — only when n.read is false */}
                {!n.read && (
                  <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-ia-accent flex-shrink-0" aria-label="Unread" />
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </>
  );
}
