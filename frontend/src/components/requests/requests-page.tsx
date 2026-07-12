"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RequestsTable } from "./requests-table";
import { RequestReviewDrawer } from "./request-review-drawer";
import { toast } from "sonner";

// ─── MOCK DATA ─────────────────────────────────────────────────────────────

const INITIAL_MOCK_REQUESTS = [
  { 
    id: "REQ-1042", 
    type: "RETURN", 
    asset: "MacBook Pro 14\"", 
    assetId: "AF-0114",
    requestedBy: "Priya Shah", 
    department: "Engineering", 
    submittedOn: "12 Jul 2026", 
    submittedTime: "11:42 AM",
    priority: "NORMAL", 
    status: "PENDING" 
  },
  { 
    id: "REQ-1041", 
    type: "MAINTENANCE", 
    asset: "Dell Monitor 27\"", 
    assetId: "AF-0002",
    requestedBy: "Raj Patel", 
    department: "Operations", 
    submittedOn: "12 Jul 2026", 
    submittedTime: "10:18 AM",
    priority: "HIGH", 
    status: "PENDING" 
  },
  { 
    id: "REQ-1039", 
    type: "TRANSFER", 
    asset: "MacBook Pro 16\"", 
    assetId: "AF-0089",
    requestedBy: "Aman Verma", 
    department: "Engineering", 
    submittedOn: "11 Jul 2026", 
    submittedTime: "04:36 PM",
    priority: "NORMAL", 
    status: "APPROVED" 
  },
  { 
    id: "REQ-1038", 
    type: "ALLOCATION", 
    asset: "Ergonomic Chair", 
    assetId: "AF-0199",
    requestedBy: "Sanya Mir", 
    department: "Design", 
    submittedOn: "10 Jul 2026", 
    submittedTime: "09:15 AM",
    priority: "NORMAL", 
    status: "REJECTED" 
  },
  { 
    id: "REQ-1037", 
    type: "BOOKING", 
    asset: "Conference Room B2", 
    assetId: "RES-002",
    requestedBy: "Arjun Kumar", 
    department: "Sales", 
    submittedOn: "10 Jul 2026", 
    submittedTime: "08:45 AM",
    priority: "NORMAL", 
    status: "PENDING" 
  }
];

// ─── COMPONENT ─────────────────────────────────────────────────────────────

export function RequestsPageClient() {
  const [requests, setRequests] = useState(INITIAL_MOCK_REQUESTS);
  const [activeTab, setActiveTab] = useState("ALL");
  const [activeStatus, setActiveStatus] = useState("PENDING");
  const [searchQuery, setSearchQuery] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);

  const handleStatusChange = (id: string, newStatus: string) => {
    setRequests((prev) => 
      prev.map((req) => req.id === id ? { ...req, status: newStatus } : req)
    );
    
    // Update local selected request state to reflect instantly in drawer
    if (selectedRequest && selectedRequest.id === id) {
      setSelectedRequest({ ...selectedRequest, status: newStatus });
    }

    toast("Request Updated", {
      description: `${id} has been ${newStatus.toLowerCase()} successfully.`,
      className: "font-[family-name:var(--font-inter)]",
    });
  };

  const filteredRequests = requests.filter((req) => {
    const matchesTab = activeTab === "ALL" || req.type === activeTab;
    const matchesStatus = activeStatus === "ALL" || req.status === activeStatus;
    const matchesSearch = 
      req.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
      req.asset.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.requestedBy.toLowerCase().includes(searchQuery.toLowerCase());
      
    return matchesTab && matchesStatus && matchesSearch;
  });

  return (
    <div className="flex flex-col gap-6 w-full">
      
      {/* TABS */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mt-2">
        <TabsList className="flex h-12 w-full justify-start overflow-x-auto rounded-none border-b border-[#10201E]/10 bg-transparent p-0">
          {[
            { value: "ALL", label: "ALL REQUESTS", count: requests.length },
            { value: "ALLOCATION", label: "ALLOCATIONS", count: requests.filter(r => r.type === "ALLOCATION").length },
            { value: "TRANSFER", label: "TRANSFERS", count: requests.filter(r => r.type === "TRANSFER").length },
            { value: "RETURN", label: "RETURNS", count: requests.filter(r => r.type === "RETURN").length },
            { value: "MAINTENANCE", label: "MAINTENANCE", count: requests.filter(r => r.type === "MAINTENANCE").length },
            { value: "BOOKING", label: "BOOKINGS", count: requests.filter(r => r.type === "BOOKING").length },
          ].map((tab) => (
            <TabsTrigger 
              key={tab.value}
              value={tab.value} 
              className="relative flex items-center gap-2 h-12 shrink-0 rounded-none border-b-2 border-transparent bg-transparent px-4 pb-3 pt-4 font-[family-name:var(--font-jakarta)] text-[12px] font-bold tracking-wider text-[#667572] hover:text-[#10201E] data-[state=active]:border-[#0f766e] data-[state=active]:text-[#10201E] data-[state=active]:shadow-none uppercase"
            >
              {tab.label}
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#10201E]/5 font-[family-name:var(--font-inter)] text-[10px] font-bold text-[#667572] data-[state=active]:bg-[#0f766e]/10 data-[state=active]:text-[#0f766e]">
                {tab.count}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* TOOLBAR */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between w-full">
        
        {/* Left: Search */}
        <div className="relative w-full sm:w-[340px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#667572]" />
          <Input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by request ID, asset, employee..." 
            className="h-10 w-full border-[#10201E]/10 pl-9 font-[family-name:var(--font-inter)] text-[13px] bg-white shadow-sm"
          />
        </div>

        {/* Right: Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <select 
            value={activeStatus}
            onChange={(e) => setActiveStatus(e.target.value)}
            className="h-10 rounded-md border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E] outline-none shadow-sm"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <Button variant="outline" className="h-10 border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E] shadow-sm">Department ▼</Button>
          <Button variant="outline" className="h-10 border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E] shadow-sm">Priority ▼</Button>
          <Button variant="outline" className="h-10 border-[#10201E]/10 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-[#10201E] shadow-sm">Date Range ▼</Button>
        </div>
      </div>

      {/* TABLE */}
      <RequestsTable data={filteredRequests} onReview={setSelectedRequest} />

      {/* DRAWER */}
      <RequestReviewDrawer 
        open={!!selectedRequest}
        onOpenChange={(open) => !open && setSelectedRequest(null)}
        request={selectedRequest}
        onStatusChange={handleStatusChange}
      />
      
    </div>
  );
}
