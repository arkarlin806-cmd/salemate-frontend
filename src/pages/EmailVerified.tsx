
import { CheckCircle2 } from 'lucide-react';

function EmailVerified() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
            <div className="w-full max-w-md rounded-3xl bg-white p-10 text-center shadow-xl">

                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600">
                    <CheckCircle2 size={45} />
                </div>

                <h1 className="mt-6 text-3xl font-black text-slate-900">
                    Email Verified!
                </h1>

                <p className="mt-3 text-slate-500">
                    Your email address has been successfully verified.
                    Your account is now ready.
                </p>

            </div>
        </div>
    );
}

export default EmailVerified;
