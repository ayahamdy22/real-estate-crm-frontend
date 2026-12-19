import { useEffect, useId, useState, type FormEvent } from "react";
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
import { isValidPhone, normalizePhone } from "../../common/constants/regex";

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
      label: "Sales agent",
      description: "Manages assigned leads, follow-ups, and property viewings.",
    },
    {
      value: "SALES_MANAGER",
      label: "Sales manager",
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

const STATUS_OPTIONS: { value: UserStatus; label: string; dot: string }[] = [
  { value: "ACTIVE", label: "Active", dot: "bg-emerald-500" },
  { value: "INACTIVE", label: "Inactive", dot: "bg-slate-400" },
  { value: "SUSPENDED", label: "Suspended", dot: "bg-rose-500" },
];

const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder-slate-400 transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

const labelClass = "mb-1.5 block text-xs font-semibold text-slate-700";

const iconClass =
  "pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400";

export default function TeamMemberFormModal({
  isOpen,
  editingMember,
  currentUserRole,
  isSelf,
  onClose,
}: TeamMemberFormModalProps) {
  const dispatch = useAppDispatch();
  const uid = useId();
  const ids = {
    title: `${uid}-title`,
    name: `${uid}-name`,
    email: `${uid}-email`,
    password: `${uid}-password`,
    phone: `${uid}-phone`,
  };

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

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const availableRoles = ROLE_OPTIONS.filter(
    (r) => r.value !== "OWNER" || currentUserRole === "OWNER",
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedName = form.name.trim();
    if (trimmedName.length < 2) {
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

    const cleanPhone = normalizePhone(form.phone);
    if (cleanPhone && !isValidPhone(cleanPhone)) {
      setErrorMsg(
        "Enter a valid Egyptian mobile (010/011/012/015) or international number (e.g. +201000000000).",
      );
      return;
    }

    try {
      if (editingMember) {
        await updateUser({
          id: editingMember.id,
          name: trimmedName,
          phone: cleanPhone,
          ...(!isSelf && {
            role: form.role,
            status: form.status,
          }),
        }).unwrap();

        dispatch(
          showNotification({
            type: "success",
            message: `${trimmedName}'s account updated successfully.`,
          }),
        );
      } else {
        await createUser({
          name: trimmedName,
          email: form.email.trim().toLowerCase(),
          password: form.password,
          ...(cleanPhone ? { phone: cleanPhone } : {}),
          role: form.role,
        }).unwrap();

        dispatch(
          showNotification({
            type: "success",
            message: `${trimmedName} added to your team.`,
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
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={isSubmitting ? undefined : onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={ids.title}
        className="animate-fade-in relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:max-h-[90dvh] sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h3
              id={ids.title}
              className="text-base font-semibold text-slate-900"
            >
              {editingMember ? "Edit team member" : "Add team member"}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {editingMember
                ? "Update member details, role, or account status."
                : "Create a workspace account and assign a role."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mt-1 -mr-1.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <label htmlFor={ids.name} className={labelClass}>
                Full name
              </label>
              <div className="relative">
                <User className={iconClass} aria-hidden="true" />
                <input
                  id={ids.name}
                  type="text"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Aya Bandary"
                  className={`${inputClass} pr-3 pl-10`}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={ids.email} className={labelClass}>
                  Work email
                </label>
                <div className="relative">
                  <Mail className={iconClass} aria-hidden="true" />
                  <input
                    id={ids.email}
                    type="email"
                    dir="ltr"
                    required
                    autoComplete="off"
                    disabled={Boolean(editingMember)}
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="agent@company.com"
                    className={`${inputClass} pr-3 pl-10`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor={ids.phone} className={labelClass}>
                  Phone number{" "}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <div className="relative">
                  <Phone className={iconClass} aria-hidden="true" />
                  <input
                    id={ids.phone}
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                    autoComplete="off"
                    value={form.phone}
                    onChange={(e) => {
                      const next = e.target.value.replace(/[^\d+\s()-]/g, "");
                      setForm({ ...form, phone: next });
                    }}
                    placeholder="+20 100 000 0000"
                    className={`${inputClass} pr-3 pl-10`}
                  />
                </div>
              </div>
            </div>

            {!editingMember && (
              <div>
                <label htmlFor={ids.password} className={labelClass}>
                  Temporary password
                </label>
                <div className="relative">
                  <KeyRound className={iconClass} aria-hidden="true" />
                  <input
                    id={ids.password}
                    type={showPassword ? "text" : "password"}
                    dir="ltr"
                    required
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    placeholder="Min 6 characters"
                    className={`${inputClass} pr-11 pl-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-1.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Use upper and lower case letters and at least one number.
                </p>
              </div>
            )}

            <fieldset>
              <legend className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Shield
                  className="h-3.5 w-3.5 text-brand-600"
                  aria-hidden="true"
                />
                <span>Workspace role</span>
              </legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {availableRoles.map((item) => {
                  const isSelected = form.role === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      disabled={isSelf}
                      aria-pressed={isSelected}
                      onClick={() => setForm({ ...form, role: item.value })}
                      className={`rounded-xl border p-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ${
                        isSelected
                          ? "border-brand-600 bg-brand-50/60 ring-1 ring-brand-600"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      } ${isSelf ? "cursor-not-allowed opacity-60" : ""}`}
                    >
                      <p className="text-sm font-semibold text-slate-900">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-slate-500">
                        {item.description}
                      </p>
                    </button>
                  );
                })}
              </div>
              {isSelf && (
                <p className="mt-1.5 text-[11px] text-slate-500">
                  You can’t change your own role.
                </p>
              )}
            </fieldset>

            {editingMember && !isSelf && (
              <fieldset>
                <legend className={labelClass}>Account status</legend>
                <div className="grid grid-cols-3 gap-2">
                  {STATUS_OPTIONS.map((st) => {
                    const active = form.status === st.value;
                    return (
                      <button
                        key={st.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setForm({ ...form, status: st.value })}
                        className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ${
                          active
                            ? "border-brand-600 bg-brand-50 text-brand-700 ring-1 ring-brand-600"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${st.dot}`}
                        />
                        {st.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-white px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:opacity-60 sm:flex-none"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 disabled:opacity-60 sm:flex-none"
            >
              {isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>{editingMember ? "Save changes" : "Add member"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
