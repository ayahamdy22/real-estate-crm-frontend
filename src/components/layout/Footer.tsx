export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-xs text-slate-500 sm:flex-row">
        <p>
          © {new Date().getFullYear()}{" "}
          <span className="font-semibold text-slate-700">EstateFlow CRM</span>.
          All rights reserved.
        </p>
        <p className="text-slate-400">
          Real Estate Lead & Property Management Platform
        </p>
      </div>
    </footer>
  );
}
