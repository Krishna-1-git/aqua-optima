import React from "react";
import { AlertItem } from "../types";
import { AlertCircle, AlertTriangle, Info, Check, CheckCheck, Trash2, MapPin } from "lucide-react";

interface NotificationPanelProps {
  alerts: AlertItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClear: () => void;
  onFocusLocation: (lat: number, lng: number) => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({
  alerts,
  onMarkRead,
  onMarkAllRead,
  onClear,
  onFocusLocation
}) => {
  const unreadCount = alerts.filter((a) => !a.read).length;

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-xs flex flex-col h-full min-h-[520px]">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <h2 className="text-sm font-bold tracking-tight text-slate-900 uppercase">
            Live Notifications
          </h2>
          {unreadCount > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-red-100 text-red-700 border border-red-200">
              {unreadCount} new
            </span>
          )}
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={onMarkAllRead}
            title="Mark all as read"
            disabled={alerts.length === 0 || unreadCount === 0}
            className="p-1.5 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <CheckCheck className="w-4 h-4" />
          </button>
          <button
            onClick={onClear}
            title="Clear all notifications"
            disabled={alerts.length === 0}
            className="p-1.5 text-xs text-slate-600 hover:text-red-700 hover:bg-red-50 rounded disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Alert List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 max-h-[560px]">
        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center p-4 text-slate-400">
            <Check className="w-8 h-8 text-emerald-500 mb-2" />
            <p className="text-xs font-medium text-slate-600">No active alerts</p>
            <p className="text-[11px] text-slate-400">All hydrometric thresholds within nominal bounds</p>
          </div>
        ) : (
          alerts.map((alert) => {
            const isCritical = alert.level === "CRITICAL";
            const isWarning = alert.level === "WARNING";

            return (
              <div
                key={alert.id}
                id={`alert-item-${alert.id}`}
                className={`p-3 rounded-lg border text-xs transition-all duration-150 relative ${
                  alert.read
                    ? "bg-slate-50/70 border-slate-200 opacity-80"
                    : isCritical
                    ? "bg-red-50/90 border-red-200 text-red-950 shadow-xs"
                    : isWarning
                    ? "bg-amber-50/90 border-amber-200 text-amber-950 shadow-xs"
                    : "bg-blue-50/70 border-blue-200 text-slate-900"
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex items-center space-x-1.5 font-bold">
                    {isCritical ? (
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                    ) : isWarning ? (
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    ) : (
                      <Info className="w-4 h-4 text-blue-600 shrink-0" />
                    )}
                    <span
                      className={`uppercase text-[10px] tracking-wide font-extrabold px-1.5 py-0.5 rounded ${
                        isCritical
                          ? "bg-red-600 text-white"
                          : isWarning
                          ? "bg-amber-600 text-white"
                          : "bg-blue-600 text-white"
                      }`}
                    >
                      {alert.level}
                    </span>
                    <span className="text-slate-800 font-semibold truncate max-w-[160px]">{alert.title}</span>
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono shrink-0">{alert.time_ago}</span>
                </div>

                <div className="flex items-center space-x-1 text-slate-600 font-medium text-[11px] mb-1.5">
                  <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate">{alert.location}</span>
                </div>

                <p className="text-slate-700 text-[11px] leading-relaxed mb-2.5">
                  {alert.message}
                </p>

                <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/60">
                  {alert.latitude && alert.longitude ? (
                    <button
                      onClick={() => onFocusLocation(alert.latitude!, alert.longitude!)}
                      className="inline-flex items-center space-x-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 transition-colors"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>Focus on Map</span>
                    </button>
                  ) : (
                    <span />
                  )}

                  {!alert.read && (
                    <button
                      onClick={() => onMarkRead(alert.id)}
                      className="text-[11px] font-medium text-slate-500 hover:text-slate-800 transition-colors"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div className="p-2.5 border-t border-slate-100 bg-slate-50 text-[11px] text-slate-500 flex items-center justify-between">
        <span>Automatic telemetry trigger</span>
        <span className="font-mono">Auto-refresh active</span>
      </div>
    </div>
  );
};
