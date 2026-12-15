import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Building,
  Building2,
  Mail,
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useRegisterMutation } from "../../store/slices/authApiSlice";
import { useAppDispatch } from "../../store/store";
import { showNotification } from "../../store/slices/uiSlice";
import { validateEnglishEmail, validatePassword } from "../../common/utils";

export default function RegisterPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [register, { isLoading }] = useRegisterMutation();

  const [formData, setFormData] = useState({
    companyName: "",
    companyEmail: "",
    userName: "",
    userEmail: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const companyEmailError = validateEnglishEmail(formData.companyEmail);
    if (companyEmailError) {
      dispatch(
        showNotification({
          type: "error",
          message: `Company Email: ${companyEmailError}`,
        }),
      );
      return;
    }

    const userEmailError = validateEnglishEmail(formData.userEmail);
    if (userEmailError) {
      dispatch(
        showNotification({
          type: "error",
          message: `Login Email: ${userEmailError}`,
        }),
      );
      return;
    }

    const passwordError = validatePassword(formData.password, true);
    if (passwordError) {
      dispatch(showNotification({ type: "error", message: passwordError }));
      return;
    }

    try {
      await register({
        companyName: formData.companyName.trim(),
        companyEmail: formData.companyEmail.trim().toLowerCase(),
        userName: formData.userName.trim(),
        userEmail: formData.userEmail.trim().toLowerCase(),
        password: formData.password,
      }).unwrap();

      dispatch(
        showNotification({
          type: "success",
          message: "Company workspace created successfully! Welcome aboard.",
        }),
      );
      navigate("/", { replace: true });
    } catch (err: any) {
      const errorMessage =
        err?.data?.message || "Registration failed. Please check your details.";
      dispatch(
        showNotification({
          type: "error",
          message: Array.isArray(errorMessage) ? errorMessage[0] : errorMessage,
        }),
      );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-5/12 lg:flex-col lg:justify-between bg-brand-600 p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
            <Building className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            EstateFlow CRM
          </span>
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl font-bold leading-tight">
            Launch your agency workspace in seconds.
          </h1>
          <p className="text-sm text-brand-100 leading-relaxed">
            Create your company profile and owner account to start organizing
            properties, assigning leads, and tracking sales conversions.
          </p>
        </div>

        <p className="text-xs text-brand-100/80">
          © {new Date().getFullYear()} EstateFlow Real Estate Solutions.
        </p>
      </div>

      {/* Right Registration Form */}
      <div className="flex w-full flex-col justify-center px-6 py-10 sm:px-12 lg:w-7/12 lg:px-16">
        <div className="mx-auto w-full max-w-lg">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Building className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-slate-900">
              EstateFlow CRM
            </span>
          </div>

          <div className="mb-7">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Register your agency
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Set up your company account and primary administrator credentials.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Company Information Section */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-2xs">
              <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Company Details
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Agency Name
                  </label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={formData.companyName}
                      onChange={(e) =>
                        handleChange("companyName", e.target.value)
                      }
                      placeholder="Nile Horizon Realty"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Company Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={formData.companyEmail}
                      onChange={(e) =>
                        handleChange("companyEmail", e.target.value)
                      }
                      placeholder="info@nilehorizon.com"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Owner Account Section */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-2xs">
              <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Owner Account
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={formData.userName}
                      onChange={(e) => handleChange("userName", e.target.value)}
                      placeholder="Sara Ahmed"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Your Login Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={formData.userEmail}
                      onChange={(e) =>
                        handleChange("userEmail", e.target.value)
                      }
                      placeholder="sara@nilehorizon.com"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    dir="ltr"
                    value={formData.password}
                    onChange={(e) => handleChange("password", e.target.value)}
                    placeholder="Minimum 6 characters (A-z, 0-9)"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-11 pl-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  Must be at least 6 English characters with uppercase,
                  lowercase, and a number.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:ring-2 focus:ring-brand-600/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating workspace...</span>
                </>
              ) : (
                <>
                  <span>Create Agency Account</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-brand-600 hover:text-brand-700"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
