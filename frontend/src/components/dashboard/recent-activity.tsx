import { Activity } from "lucide-react";

export interface ActivityItem {
  id: string;
  action: string;
  entity: string;
  timestamp: string;
}

export function RecentActivity({ activities }: { activities: ActivityItem[] }) {
  return (
    <div className="flex flex-col rounded-2xl border border-[rgba(16,32,30,0.10)] bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
      <div className="mb-4 flex items-center gap-2">
        <Activity className="size-4 text-[#4DE3B1]" />
        <h3 className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
          Recent Activity
        </h3>
      </div>
      <ul className="flex flex-col gap-4">
        {activities.map((item) => {
          // A very simple relative time formatting for mockup
          const time = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const date = new Date(item.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
          
          return (
            <li key={item.id} className="flex gap-3">
              <div className="mt-1 flex h-2 w-2 shrink-0 rounded-full bg-[#4DE3B1]" />
              <div className="flex flex-col">
                <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#10201E]">
                  {item.entity}
                </span>
                <span className="font-[family-name:var(--font-inter)] text-[11px] text-[#667572]">
                  {date} at {time}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
