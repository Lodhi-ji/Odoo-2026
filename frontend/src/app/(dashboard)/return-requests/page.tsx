"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { EmployeeReturnItemsTab } from "@/components/return-requests/employee-return-items-tab";
import { EmployeeReturnHistoryTab } from "@/components/return-requests/employee-return-history-tab";

const inter = "font-[family-name:var(--font-inter)]";

export default function ReturnRequestsPage() {
  const [activeTab, setActiveTab] = useState<"items" | "history">("items");

  const tabClass = (tab: "items" | "history") =>
    `relative pb-3 px-1 text-[14px] font-semibold border-b-2 transition-colors ${inter} ${
      activeTab === tab
        ? "border-[#0B302A] text-[#10201E]"
        : "border-transparent text-[#667572] hover:text-[#10201E]"
    }`;

  return (
    <div className={`flex w-full flex-col pb-10 gap-6 ${inter}`}>
      {/* PAGE HEADER */}
      <PageHeader
        title="Return Requests"
        description="Return your allocated assets and view your return history."
      />

      {/* NAVIGATION TABS */}
      <div className="flex gap-6 border-b border-[#10201E]/10">
        <button
          id="tab-return-items"
          className={tabClass("items")}
          onClick={() => setActiveTab("items")}
        >
          Return Items
        </button>
        <button
          id="tab-return-history"
          className={tabClass("history")}
          onClick={() => setActiveTab("history")}
        >
          Return History
        </button>
      </div>

      {/* TAB CONTENT */}
      {activeTab === "items" && <EmployeeReturnItemsTab />}
      {activeTab === "history" && <EmployeeReturnHistoryTab />}
    </div>
  );
}
