import { useState, useEffect, type FormEvent } from "react";
import {
  Building2,
  Mail,
  Phone,
  Globe,
  Users,
  Building,
  Loader2,
  Save,
  Calendar,
} from "lucide-react";
import {
  useGetCompanyProfileQuery,
  useUpdateCompanyProfileMutation,
} from "../../store/slices/companyApiSlice";
import { useAppDispatch } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";

const normalizePhone = (phone: string) => phone.replace(/[\s()-]/g, "").trim();

const validatePhone = (raw: string): string => {
  const clean = normalizePhone(raw);
  if (!clean) return "";
  if (clean.startsWith("+20")) {
    return /^\+201[0125]\d{8}$/.test(clean)
      ? ""
      : "Invalid Egyptian international number (e.g. +201000000000).";
  }
  if (clean.startsWith("+")) {
    return /^\+[1-9]\d{6,14}$/.test(clean)
      ? ""
      : "Invalid international phone number (must start with + and 7–15 digits).";
  }
  return /^01[0125]\d{8}$/.test(clean)
    ? ""
    : "Enter a valid Egyptian mobile (010/011/012/015 + 8 digits) or international number (+...).";
};

export default function CompanySettingsTab() {
  const dispatch = useAppDispatch();
  const { data: company, isLoading } = useGetCompanyProfileQuery();
  const [updateCompany, { isLoading: isSaving }] =
    useUpdateCompanyProfileMutation();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    website: "",
  });
  const [errorMsg, setErrorMsg] = useState("");
  const [phoneError, setPhoneError] = useState("");

  useEffect(() => {
    if (company) {
      setForm({
        name: company.name || "",
        email: company.email || "",
        phone: company.phone || "",
        website: company.website || "",
      });
      setPhoneError("");
    }
  }, [company]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedName = form.name.trim();
    if (trimmedName.length < 2) {
      setErrorMsg("Company name must be at least 2 characters.");
      return;
    }

    const phoneValidationMsg = validatePhone(form.phone);
    if (phoneValidationMsg) {
      setPhoneError(phoneValidationMsg);
      setErrorMsg(phoneValidationMsg);
      return;
    }

    const cleanPhone = normalizePhone(form.phone);

    const rawWebsite = form.website.trim();
    let normalizedWebsite = "";
    if (rawWebsite) {
      const candidate = /^https?:\/\//i.test(rawWebsite)
        ? rawWebsite
        : `https://${rawWebsite}`;
      try {
        const parsed = new URL(candidate);
        normalizedWebsite = parsed.toString();
      } catch {
        setErrorMsg(
          "Enter a valid website URL (e.g. https://yourcompany.com).",
        );
        return;
      }
    }

    try {
      await updateCompany({
        name: trimmedName,
        phone: cleanPhone,
        ...(normalizedWebsite ? { website: normalizedWebsite } : {}),
      }).unwrap();

      setPhoneError("");
      dispatch(
        showNotification({
          type: "success",
          message: "Company workspace profile updated successfully.",
        }),
      );
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string | string[] } })?.data?.message ||
        "Failed to update company profile.";
      setErrorMsg(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  if (isLoading) {
    return (
      <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* Left: Company Summary & Stats Card */}
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm">
            <Building2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold text-slate-900">
              {company?.name || "Workspace"}
            </h3>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Active Workspace
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 border-y border-slate-100 py-4 text-center">
          <div className="rounded-xl bg-slate-50 p-2.5">
            <Users
              className="mx-auto h-4 w-4 text-brand-600"
              aria-hidden="true"
            />
            <p className="mt-1 text-base font-extrabold text-slate-900">
              {company?._count?.users ?? 0}
            </p>
            <p className="text-[11px] text-slate-500">Members</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-2.5">
            <Users
              className="mx-auto h-4 w-4 text-emerald-600"
              aria-hidden="true"
            />
            <p className="mt-1 text-base font-extrabold text-slate-900">
              {company?._count?.leads ?? 0}
            </p>
            <p className="text-[11px] text-slate-500">Leads</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-2.5">
            <Building
              className="mx-auto h-4 w-4 text-amber-600"
              aria-hidden="true"
            />
            <p className="mt-1 text-base font-extrabold text-slate-900">
              {company?._count?.properties ?? 0}
            </p>
            <p className="text-[11px] text-slate-500">Units</p>
          </div>
        </div>

        {company?.createdAt && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span>
              Registered on{" "}
              <strong className="text-slate-700">
                {new Date(company.createdAt).toLocaleDateString()}
              </strong>
            </span>
          </div>
        )}
      </div>

      {/* Right: Edit Company Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-8"
      >
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Company Information
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Update your brokerage identity and official contact details.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
          >
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Company / Brokerage Name *
            </label>
            <div className="relative">
              <Building2
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Official Email (Read-only)
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="email"
                dir="ltr"
                disabled
                value={form.email}
                className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-10 text-sm text-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Phone Number
            </label>
            <div className="relative">
              <Phone
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="tel"
                inputMode="tel"
                dir="ltr"
                value={form.phone}
                onChange={(e) => {
                  const next = e.target.value.replace(/[^\d+\s()-]/g, "");
                  setForm({ ...form, phone: next });
                  if (phoneError) setPhoneError(validatePhone(next));
                }}
                onBlur={() => setPhoneError(validatePhone(form.phone))}
                placeholder="+20 100 000 0000"
                className={`w-full rounded-xl border py-2.5 pr-3 pl-10 text-sm focus:outline-none ${
                  phoneError
                    ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                    : "border-slate-200 focus:border-brand-600"
                }`}
              />
            </div>
            {phoneError && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {phoneError}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Website URL
            </label>
            <div className="relative">
              <Globe
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="url"
                dir="ltr"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="https://yourcompany.com"
                className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Save Company Details</span>
          </button>
        </div>
      </form>
    </div>
  );
}
