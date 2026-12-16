import { useState, type FormEvent } from "react";
import {
  X,
  User,
  Mail,
  Phone,
  KeyRound,
  Shield,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  useCreateUserMutation,
  useUpdateUserMutation,
  type TeamMember,
  type UserStatus,
} from "../../store/slices/usersApiSlice";
import { type UserRole } from "../../store/slices/authSlice";
import { useAppDispatch } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";
import { validateEnglishEmail, validatePassword } from "../../common/utils";

interface TeamMemberFormModalProps {
  isOpen: boolean;
  editingMember: TeamMember | null;
  currentUserRole?: UserRole;
  isSelf: boolean;
  onClose: () => void;
}

const ROLE_OPTIONS: { value: UserRole; label: string; description: string }[] =
  [
    {
      value: "SALES_AGENT",
      label: "Sales Agent",
      description: "Manages assigned leads, follow-ups, and property viewings.",
    },
    {
      value: "SALES_MANAGER",
      label: "Sales Manager",
      description:
        "Oversees team pipeline, areas, lead sources, and inventory.",
    },
    {
      value: "ADMIN",
      label: "Admin",
      description:
        "Full operational access including team and company settings.",
    },
    {
      value: "OWNER",
      label: "Owner",
      description: "Full workspace ownership and billing/security control.",
    },
  ];

const STATUS_OPTIONS: { value: UserStatus; label: string }[] = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "SUSPENDED", label: "Suspended" },
];

export default function TeamMemberFormModal({
  isOpen,
  editingMember,
  currentUserRole,
  isSelf,
  onClose,
}: TeamMemberFormModalProps) {
  const dispatch = useAppDispatch();

  const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();
  const isSubmitting = isCreating || isUpdating;

  const [form, setForm] = useState({
    name: editingMember?.name || "",
    email: editingMember?.email || "",
    password: "",
    phone: editingMember?.phone || "",
    role: (editingMember?.role || "SALES_AGENT") as UserRole,
    status: (editingMember?.status || "ACTIVE") as UserStatus,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const availableRoles = ROLE_OPTIONS.filter(
    (r) => r.value !== "OWNER" || currentUserRole === "OWNER",
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (form.name.trim().length < 2) {
      setErrorMsg("Full name must be at least 2 characters.");
      return;
    }

    if (!editingMember) {
      const emailErr = validateEnglishEmail(form.email);
      if (emailErr) {
        setErrorMsg(emailErr);
        return;
      }

      const passErr = validatePassword(form.password, true);
      if (passErr) {
        setErrorMsg(passErr);
        return;
      }
    }

    try {
      if (editingMember) {
        await updateUser({
          id: editingMember.id,
          name: form.name.trim(),
          phone: form.phone.trim(),
          ...(!isSelf && {
            role: form.role,
            status: form.status,
          }),
        }).unwrap();

        dispatch(
          showNotification({
            type: "success",
            message: `${form.name.trim()}'s account updated successfully.`,
          }),
        );
      } else {
        await createUser({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          ...(form.phone.trim() ? { phone: form.phone.trim() } : {}),
          role: form.role,
        }).unwrap();

        dispatch(
          showNotification({
            type: "success",
            message: `${form.name.trim()} added to your team.`,
          }),
        );
      }

      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string | string[] } })?.data?.message ||
        "Failed to save team member.";
      setErrorMsg(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {editingMember ? "Edit Team Member" : "Invite / Add Team Member"}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {editingMember
                ? "Update member details, role permissions, or account status."
                : "Create a workspace account and assign an operational role."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Full Name *
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Omar Khaled"
                className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Work Email *
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                dir="ltr"
                required
                disabled={Boolean(editingMember)}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="agent@company.com"
                className={`w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none ${
                  editingMember
                    ? "cursor-not-allowed bg-slate-50 text-slate-500"
                    : ""
                }`}
              />
            </div>
          </div>

          {/* Initial Password (Create Only) */}
          {!editingMember && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Temporary Password *
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  required
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="Min 6 chars (Upper, lower, number)"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pr-10 pl-10 text-sm focus:border-brand-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Phone */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                dir="ltr"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+20 100 000 0000"
                className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Role Selection */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Shield className="h-3.5 w-3.5 text-brand-600" />
              <span>Workspace Role *</span>
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {availableRoles.map((item) => {
                const isSelected = form.role === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    disabled={isSelf}
                    onClick={() => setForm({ ...form, role: item.value })}
                    className={`rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? "border-brand-600 bg-brand-50/60 ring-1 ring-brand-600"
                        : "border-slate-200 hover:bg-slate-50"
                    } ${isSelf ? "cursor-not-allowed opacity-60" : ""}`}
                  >
                    <p className="text-xs font-bold text-slate-900">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status Selection (Edit Only, and not self) */}
          {editingMember && !isSelf && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Account Status
              </label>
              <div className="grid grid-cols-3 gap-2">
                {STATUS_OPTIONS.map((st) => {
                  const active = form.status === st.value;
                  return (
                    <button
                      key={st.value}
                      type="button"
                      onClick={() => setForm({ ...form, status: st.value })}
                      className={`rounded-xl border py-2 text-xs font-semibold transition ${
                        active
                          ? "border-brand-600 bg-brand-600 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{editingMember ? "Save Changes" : "Add Member"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
