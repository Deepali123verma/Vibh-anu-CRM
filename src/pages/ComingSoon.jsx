export default function ComingSoon({ department }: { department?: string }) {
  const deptName = department
    ? department.charAt(0).toUpperCase() + department.slice(1)
    : "This module";

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="max-w-xl text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500/10 mx-auto mb-6">
          <svg className="h-8 w-8 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">{deptName} Module</h2>
        <p className="text-slate-400 mb-8">
          This department module is planned for a future development phase. No functionality has been implemented yet.
        </p>
        <a
          href="/dashboard"
          className="inline-flex items-center justify-center px-6 py-2.5 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 transition"
        >
          Back to Dashboard
        </a>
      </div>
    </div>
  );
}
