import { useState, useEffect, type FormEvent } from "react";
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  KeyRound,
  Save,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
  useChangeMyPasswordMutation,
} from "../../store/slices/usersApiSlice";
import { useAppDispatch } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";
import { validatePassword } from "../../common/utils";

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

export default function ProfileSettingsTab() {
  const dispatch = useAppDispatch();
  const { data: profile, isLoading } = useGetMyProfileQuery();

  const [updateProfile, { isLoading: isUpdatingProfile }] =
    useUpdateMyProfileMutation();
  const [changePassword, { isLoading: isChangingPassword }] =
    useChangeMyPasswordMutation();

  const [profileForm, setProfileForm] = useState({ name: "", phone: "" });
  const [profileError, setProfileError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => {
    if (profile) {
      setProfileForm({
        name: profile.name || "",
        phone: profile.phone || "",
      });
      setPhoneError("");
    }
  }, [profile]);

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError("");

    const trimmedName = profileForm.name.trim();
    if (trimmedName.length < 2) {
      setProfileError("Name must be at least 2 characters.");
      return;
    }

    const phoneValidationMsg = validatePhone(profileForm.phone);
    if (phoneValidationMsg) {
      setPhoneError(phoneValidationMsg);
      setProfileError(phoneValidationMsg);
      return;
    }

    const cleanPhone = normalizePhone(profileForm.phone);

    try {
      await updateProfile({
        name: trimmedName,
        phone: cleanPhone,
      }).unwrap();

      setPhoneError("");
      dispatch(
        showNotification({
          type: "success",
          message: "Your personal profile has been updated.",
        }),
      );
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string | string[] } })?.data?.message ||
        "Failed to update profile.";
      setProfileError(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    const pwdValidationError = validatePassword(passwordForm.newPassword, true);
    if (pwdValidationError) {
      setPasswordError(pwdValidationError);
      return;
    }

    if (passwordForm.newPassword === passwordForm.currentPassword) {
      setPasswordError("New password must be different from current password.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      }).unwrap();

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      dispatch(
        showNotification({
          type: "success",
          message: "Password changed successfully.",
        }),
      );
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string | string[] } })?.data?.message ||
        "Failed to change password.";
      setPasswordError(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
      {/* Personal Details Form */}
      <form
        onSubmit={handleProfileSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Personal Details
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Manage your display name and contact phone number.
            </p>
          </div>
          {profile?.role && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{profile.role.replace(/_/g, " ")}</span>
            </span>
          )}
        </div>

        {profileError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
          >
            {profileError}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Full Name *
            </label>
            <div className="relative">
              <User
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, name: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Email Address (Read-only)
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
                value={profile?.email || ""}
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
                value={profileForm.phone}
                onChange={(e) => {
                  const next = e.target.value.replace(/[^\d+\s()-]/g, "");
                  setProfileForm({ ...profileForm, phone: next });
                  if (phoneError) setPhoneError(validatePhone(next));
                }}
                onBlur={() => setPhoneError(validatePhone(profileForm.phone))}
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
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={isUpdatingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
          >
            {isUpdatingProfile ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Save Profile</span>
          </button>
        </div>
      </form>

      {/* Change Password Form */}
      <form
        onSubmit={handlePasswordSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Security &amp; Password
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Must be at least 6 English characters with uppercase, lowercase,
              and a number.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            {showPasswords ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show</span>
              </>
            )}
          </button>
        </div>

        {passwordError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
          >
            {passwordError}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Current Password *
            </label>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type={showPasswords ? "text" : "password"}
                dir="ltr"
                required
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    currentPassword: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              New Password *
            </label>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type={showPasswords ? "text" : "password"}
                dir="ltr"
                required
                minLength={6}
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    newPassword: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Confirm New Password *
            </label>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type={showPasswords ? "text" : "password"}
                dir="ltr"
                required
                minLength={6}
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    confirmPassword: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 py-2.5 pr-3 pl-10 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={isChangingPassword}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
          >
            {isChangingPassword ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Update Password</span>
          </button>
        </div>
      </form>
    </div>
  );
}
