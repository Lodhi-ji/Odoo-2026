"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, MoreHorizontal, Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

type Department = {
  id: string;
  name: string;
  isActive: boolean;
  head: { id: string; name: string } | null;
  parent: { id: string; name: string } | null;
  _count: { members: number; assets: number };
};

type Category = {
  id: string;
  name: string;
  description: string | null;
  _count: { assets: number };
};

type Employee = {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  department: { id: string; name: string } | null;
};

type AssignableRole =
  | "ADMIN"
  | "ASSET_MANAGER"
  | "DEPARTMENT_HEAD"
  | "EMPLOYEE";

const ROLE_OPTIONS: { value: AssignableRole; label: string }[] = [
  { value: "EMPLOYEE", label: "Employee" },
  { value: "DEPARTMENT_HEAD", label: "Department Head" },
  { value: "ASSET_MANAGER", label: "Asset Manager" },
  { value: "ADMIN", label: "Admin" },
];

function roleLabel(role: string) {
  return ROLE_OPTIONS.find((r) => r.value === role)?.label ?? role;
}

export default function OrgPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [departments, setDepartments] = useState<Department[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [deptSearch, setDeptSearch] = useState("");
  const [catSearch, setCatSearch] = useState("");
  const [empSearch, setEmpSearch] = useState("");
  const [deptOpen, setDeptOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );
  const [roleForm, setRoleForm] = useState<{
    role: AssignableRole;
    departmentId: string;
  }>({ role: "EMPLOYEE", departmentId: "" });
  const [deptForm, setDeptForm] = useState({
    name: "",
    headId: "",
    parentId: "",
  });
  const [catForm, setCatForm] = useState({ name: "", description: "" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [depts, cats, emps] = await Promise.all([
        api<Department[]>("/organization/departments"),
        api<Category[]>("/organization/categories"),
        api<Employee[]>("/organization/employees"),
      ]);
      setDepartments(depts);
      setCategories(cats);
      setEmployees(emps);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load organization data",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredDepts = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter((d) => d.name.toLowerCase().includes(q));
  }, [departments, deptSearch]);

  const filteredCats = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.description ?? "").toLowerCase().includes(q),
    );
  }, [categories, catSearch]);

  const filteredEmps = useMemo(() => {
    const q = empSearch.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        (e.department?.name ?? "").toLowerCase().includes(q),
    );
  }, [employees, empSearch]);

  async function createDepartment() {
    if (!deptForm.name.trim()) {
      toast.error("Department name is required");
      return;
    }
    setSaving(true);
    try {
      await api("/organization/departments", {
        method: "POST",
        body: JSON.stringify({
          name: deptForm.name.trim(),
          headId: deptForm.headId || null,
          parentId: deptForm.parentId || null,
        }),
      });
      toast.success("Department created");
      setDeptForm({ name: "", headId: "", parentId: "" });
      setDeptOpen(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create");
    } finally {
      setSaving(false);
    }
  }

  async function createCategory() {
    if (!catForm.name.trim()) {
      toast.error("Category name is required");
      return;
    }
    setSaving(true);
    try {
      await api("/organization/categories", {
        method: "POST",
        body: JSON.stringify({
          name: catForm.name.trim(),
          description: catForm.description.trim() || undefined,
        }),
      });
      toast.success("Category created");
      setCatForm({ name: "", description: "" });
      setCatOpen(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create");
    } finally {
      setSaving(false);
    }
  }

  function openChangeRole(employee: Employee) {
    setSelectedEmployee(employee);
    setRoleForm({
      role: (employee.role as AssignableRole) || "EMPLOYEE",
      departmentId: employee.department?.id ?? "",
    });
    setRoleOpen(true);
  }

  async function saveEmployeeRole() {
    if (!selectedEmployee) return;
    if (
      roleForm.role === "DEPARTMENT_HEAD" &&
      !roleForm.departmentId
    ) {
      toast.error("Department Head must belong to a department");
      return;
    }

    setSaving(true);
    try {
      const body: {
        role: AssignableRole;
        departmentId?: string | null;
      } = { role: roleForm.role };

      if (roleForm.departmentId) {
        body.departmentId = roleForm.departmentId;
      }

      await api(`/organization/employees/${selectedEmployee.id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      toast.success(
        `${selectedEmployee.name} is now ${roleLabel(roleForm.role)}`,
      );
      setRoleOpen(false);
      setSelectedEmployee(null);
      await load();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update role",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        title="Organization"
        description="Manage departments, asset categories, employees, and organizational access."
      />

      <div className="mt-8">
        <Tabs defaultValue="departments" className="flex w-full flex-col">
          <TabsList className="flex h-12 w-full items-center justify-start gap-8 rounded-none border-b border-[#10201E]/10 bg-transparent p-0">
            <TabsTrigger
              value="departments"
              className="relative flex h-full items-center rounded-none border-b-2 border-transparent bg-transparent px-1 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] shadow-none transition-colors hover:text-[#10201E] data-[state=active]:border-[#4DE3B1] data-[state=active]:font-semibold data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Departments
            </TabsTrigger>
            <TabsTrigger
              value="categories"
              className="relative flex h-full items-center rounded-none border-b-2 border-transparent bg-transparent px-1 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] shadow-none transition-colors hover:text-[#10201E] data-[state=active]:border-[#4DE3B1] data-[state=active]:font-semibold data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Categories
            </TabsTrigger>
            <TabsTrigger
              value="employees"
              className="relative flex h-full items-center rounded-none border-b-2 border-transparent bg-transparent px-1 font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#667572] shadow-none transition-colors hover:text-[#10201E] data-[state=active]:border-[#4DE3B1] data-[state=active]:font-semibold data-[state=active]:text-[#10201E] data-[state=active]:shadow-none"
            >
              Employees
            </TabsTrigger>
          </TabsList>

          <TabsContent value="departments" className="mt-8 w-full outline-none">
            <div className="flex w-full flex-col">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-[family-name:var(--font-inter)] text-[24px] font-semibold text-[#10201E]">
                    Departments
                  </h2>
                  <p className="mt-1 font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                    Create and manage organizational departments and reporting
                    hierarchy.
                  </p>
                </div>

                <Dialog open={deptOpen} onOpenChange={setDeptOpen}>
                  <DialogTrigger
                    render={
                      <Button className="flex h-10 shrink-0 items-center gap-2 bg-[#061614] px-4 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90" />
                    }
                  >
                    <Plus className="size-4" /> Add Department
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle className="font-[family-name:var(--font-inter)] text-lg">
                        Add Department
                      </DialogTitle>
                      <DialogDescription className="font-[family-name:var(--font-inter)] text-[14px]">
                        Create a new department in the organization.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="flex flex-col gap-2">
                        <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                          Department Name
                        </Label>
                        <Input
                          value={deptForm.name}
                          onChange={(e) =>
                            setDeptForm((f) => ({
                              ...f,
                              name: e.target.value,
                            }))
                          }
                          placeholder="Engineering"
                          className="font-[family-name:var(--font-inter)]"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                          Department Head
                        </Label>
                        <select
                          value={deptForm.headId}
                          onChange={(e) =>
                            setDeptForm((f) => ({
                              ...f,
                              headId: e.target.value,
                            }))
                          }
                          className="h-10 rounded-lg border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[14px]"
                        >
                          <option value="">None</option>
                          {employees.map((e) => (
                            <option key={e.id} value={e.id}>
                              {e.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                          Parent Department
                        </Label>
                        <select
                          value={deptForm.parentId}
                          onChange={(e) =>
                            setDeptForm((f) => ({
                              ...f,
                              parentId: e.target.value,
                            }))
                          }
                          className="h-10 rounded-lg border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[14px]"
                        >
                          <option value="">None</option>
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setDeptOpen(false)}
                        className="font-[family-name:var(--font-inter)]"
                      >
                        Cancel
                      </Button>
                      <Button
                        disabled={saving}
                        onClick={() => void createDepartment()}
                        className="bg-[#061614] font-[family-name:var(--font-inter)] text-white hover:bg-[#061614]/90"
                      >
                        {saving ? "Saving..." : "Create Department"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4">
                <div className="relative max-w-[400px] flex-1">
                  <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#667572]" />
                  <Input
                    value={deptSearch}
                    onChange={(e) => setDeptSearch(e.target.value)}
                    placeholder="Search departments..."
                    className="h-11 border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]"
                  />
                </div>
              </div>

              <div className="mt-4 w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                      <TableHead className="w-[20%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Department
                      </TableHead>
                      <TableHead className="w-[20%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Department Head
                      </TableHead>
                      <TableHead className="w-[20%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Parent
                      </TableHead>
                      <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Employees
                      </TableHead>
                      <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Status
                      </TableHead>
                      <TableHead className="w-[10%] text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center text-[#667572]">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : filteredDepts.length > 0 ? (
                      filteredDepts.map((d) => (
                        <TableRow
                          key={d.id}
                          className="h-14 border-b border-[#10201E]/5 transition-colors hover:bg-[#f4f7f6]/30"
                        >
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
                            {d.name}
                          </TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                            {d.head?.name ?? "—"}
                          </TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                            {d.parent?.name ?? "—"}
                          </TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                            {d._count.members}
                          </TableCell>
                          <TableCell>
                            <StatusBadge
                              value={d.isActive ? "Active" : "Inactive"}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="size-8 text-[#667572]"
                                  />
                                }
                              >
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="size-4" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="font-[family-name:var(--font-inter)]"
                              >
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                          <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">
                            No departments yet
                          </p>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="categories" className="mt-8 w-full outline-none">
            <div className="flex w-full flex-col">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-[family-name:var(--font-inter)] text-[24px] font-semibold text-[#10201E]">
                    Asset Categories
                  </h2>
                  <p className="mt-1 font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                    Define and manage categories used to organize physical
                    assets.
                  </p>
                </div>

                <Dialog open={catOpen} onOpenChange={setCatOpen}>
                  <DialogTrigger
                    render={
                      <Button className="flex h-10 shrink-0 items-center gap-2 bg-[#061614] px-4 font-[family-name:var(--font-inter)] text-[13px] font-semibold text-white hover:bg-[#061614]/90" />
                    }
                  >
                    <Plus className="size-4" /> Add Category
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle className="font-[family-name:var(--font-inter)] text-lg">
                        Add Category
                      </DialogTitle>
                      <DialogDescription className="font-[family-name:var(--font-inter)] text-[14px]">
                        Create a new asset category.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="flex flex-col gap-2">
                        <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                          Category Name
                        </Label>
                        <Input
                          value={catForm.name}
                          onChange={(e) =>
                            setCatForm((f) => ({
                              ...f,
                              name: e.target.value,
                            }))
                          }
                          placeholder="Electronics"
                          className="font-[family-name:var(--font-inter)]"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                          Description
                        </Label>
                        <Input
                          value={catForm.description}
                          onChange={(e) =>
                            setCatForm((f) => ({
                              ...f,
                              description: e.target.value,
                            }))
                          }
                          placeholder="Computers and accessories"
                          className="font-[family-name:var(--font-inter)]"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setCatOpen(false)}
                        className="font-[family-name:var(--font-inter)]"
                      >
                        Cancel
                      </Button>
                      <Button
                        disabled={saving}
                        onClick={() => void createCategory()}
                        className="bg-[#061614] font-[family-name:var(--font-inter)] text-white hover:bg-[#061614]/90"
                      >
                        {saving ? "Saving..." : "Create Category"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4">
                <div className="relative max-w-[400px] flex-1">
                  <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#667572]" />
                  <Input
                    value={catSearch}
                    onChange={(e) => setCatSearch(e.target.value)}
                    placeholder="Search categories..."
                    className="h-11 border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]"
                  />
                </div>
              </div>

              <div className="mt-4 w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                      <TableHead className="w-[25%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Category
                      </TableHead>
                      <TableHead className="w-[35%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Description
                      </TableHead>
                      <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Assets
                      </TableHead>
                      <TableHead className="w-[15%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Status
                      </TableHead>
                      <TableHead className="w-[10%] text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center text-[#667572]">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredCats.map((c) => (
                        <TableRow
                          key={c.id}
                          className="h-14 border-b border-[#10201E]/5 transition-colors hover:bg-[#f4f7f6]/30"
                        >
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
                            {c.name}
                          </TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                            {c.description || "—"}
                          </TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                            {c._count.assets}
                          </TableCell>
                          <TableCell>
                            <StatusBadge value="Active" />
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="size-8 text-[#667572]"
                                  />
                                }
                              >
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="size-4" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="font-[family-name:var(--font-inter)]"
                              >
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="employees" className="mt-8 w-full outline-none">
            <div className="flex w-full flex-col">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-[family-name:var(--font-inter)] text-[24px] font-semibold text-[#10201E]">
                    Employee Directory
                  </h2>
                  <p className="mt-1 font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                    {isAdmin
                      ? "Assign roles, departments, and manage account access."
                      : "View employees, department assignments, and roles."}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex w-full items-center justify-between gap-4">
                <div className="relative max-w-[400px] flex-1">
                  <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#667572]" />
                  <Input
                    value={empSearch}
                    onChange={(e) => setEmpSearch(e.target.value)}
                    placeholder="Search employees..."
                    className="h-11 w-full border-[#10201E]/10 bg-white pl-9 font-[family-name:var(--font-inter)] text-[14px]"
                  />
                </div>
              </div>

              <div className="mt-4 w-full overflow-hidden rounded-2xl border border-[#10201E]/10 bg-white shadow-none">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow className="h-12 border-b border-[#10201E]/5 bg-[#f4f7f6]/50 hover:bg-transparent">
                      <TableHead className="w-[18%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Employee
                      </TableHead>
                      <TableHead className="w-[25%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Email
                      </TableHead>
                      <TableHead className="w-[18%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Department
                      </TableHead>
                      <TableHead className="w-[17%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Role
                      </TableHead>
                      <TableHead className="w-[12%] font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Status
                      </TableHead>
                      <TableHead className="w-[10%] text-right font-[family-name:var(--font-jakarta)] text-[11px] font-semibold tracking-[0.04em] text-[#667572] uppercase">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center text-[#667572]">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : filteredEmps.length > 0 ? (
                      filteredEmps.map((e) => (
                        <TableRow
                          key={e.id}
                          className="h-14 border-b border-[#10201E]/5 transition-colors hover:bg-[#f4f7f6]/30"
                        >
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] font-semibold text-[#10201E]">
                            <div className="flex items-center gap-3">
                              <div className="flex size-7 items-center justify-center rounded-full bg-[#E5F5F0] text-[11px] font-bold text-[#0B302A]">
                                {e.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                                  .slice(0, 2)}
                              </div>
                              {e.name}
                            </div>
                          </TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                            {e.email}
                          </TableCell>
                          <TableCell className="font-[family-name:var(--font-inter)] text-[14px] text-[#667572]">
                            {e.department?.name ?? "—"}
                          </TableCell>
                          <TableCell>
                            <StatusBadge value={e.role} />
                          </TableCell>
                          <TableCell>
                            <StatusBadge
                              value={e.isActive ? "Active" : "Inactive"}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            {isAdmin ? (
                              <DropdownMenu>
                                <DropdownMenuTrigger
                                  render={
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="size-8 text-[#667572]"
                                    />
                                  }
                                >
                                  <span className="sr-only">Open menu</span>
                                  <MoreHorizontal className="size-4" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                  align="end"
                                  className="font-[family-name:var(--font-inter)]"
                                >
                                  <DropdownMenuItem
                                    onClick={() => openChangeRole(e)}
                                  >
                                    Change Role
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            ) : (
                              <span className="font-[family-name:var(--font-inter)] text-[13px] text-[#667572]">
                                —
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                          <p className="font-[family-name:var(--font-inter)] text-[14px] font-medium text-[#10201E]">
                            No employees found
                          </p>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={roleOpen} onOpenChange={setRoleOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-inter)] text-lg">
              Change Role
            </DialogTitle>
            <DialogDescription className="font-[family-name:var(--font-inter)] text-[14px]">
              {selectedEmployee
                ? `Assign a role to ${selectedEmployee.name}.`
                : "Assign a role to this employee."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="flex flex-col gap-2">
              <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                Role
              </Label>
              <select
                value={roleForm.role}
                onChange={(e) =>
                  setRoleForm((f) => ({
                    ...f,
                    role: e.target.value as AssignableRole,
                  }))
                }
                className="h-10 rounded-lg border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[14px]"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <Label className="font-[family-name:var(--font-inter)] text-[13px]">
                Department
                {roleForm.role === "DEPARTMENT_HEAD" ? " *" : ""}
              </Label>
              <select
                value={roleForm.departmentId}
                onChange={(e) =>
                  setRoleForm((f) => ({
                    ...f,
                    departmentId: e.target.value,
                  }))
                }
                className="h-10 rounded-lg border border-[#10201E]/10 bg-white px-3 font-[family-name:var(--font-inter)] text-[14px]"
              >
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              {roleForm.role === "DEPARTMENT_HEAD" ? (
                <p className="font-[family-name:var(--font-inter)] text-[12px] text-[#667572]">
                  This person will be set as the head of the selected
                  department.
                </p>
              ) : null}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRoleOpen(false)}
              className="font-[family-name:var(--font-inter)]"
            >
              Cancel
            </Button>
            <Button
              disabled={saving}
              onClick={() => void saveEmployeeRole()}
              className="bg-[#061614] font-[family-name:var(--font-inter)] text-white hover:bg-[#061614]/90"
            >
              {saving ? "Saving..." : "Save Role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
