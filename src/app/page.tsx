import Link from 'next/link';

export default function Page() {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
      <div className="bg-white shadow-md rounded-lg p-8 max-w-md w-full text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Welcome to Your Customer Portal</h1>
        <p className="text-gray-600 mb-8">
          Access your projects, files, and company-specific data securely.
        </p>
        <div className="space-y-4">
          <Link href="/login" className="block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-md transition duration-300 ease-in-out">
            Login to Your Account
          </Link>
          <p className="text-sm text-gray-500">
            New here? Please contact support for account setup.
          </p>
        </div>
      </div>
    </div>
  );
}
