import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { loginUser } from '@/app/actions';

export default function PatientLogin() {
    return (
        <div className="space-y-6">
            <div className="space-y-2 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">Patient Login</h1>
                <p className="text-sm text-muted-foreground">Sign in to manage your appointments</p>
            </div>
            <form className="space-y-4" action={loginUser}>
                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="email">
                        Email Address
                    </label>
                    <input
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        id="email"
                        name="email"
                        placeholder="john.doe@example.com"
                        type="email"
                        required
                    />
                </div>
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="password">
                            Password
                        </label>
                        <Link href="#" className="text-sm font-medium text-brand-green hover:underline">
                            Forgot password?
                        </Link>
                    </div>
                    <input
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        id="password"
                        name="password"
                        type="password"
                        placeholder="Any password works"
                        required
                    />
                </div>
                <button
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-brand-green text-white hover:bg-brand-green/90 h-10 px-4 py-2 w-full"
                    type="submit"
                >
                    Sign In
                </button>
            </form>
            <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                    Don't have an account?{" "}
                    <Link href="/login/patient/register" className="text-brand-green hover:underline font-medium">
                        Register
                    </Link>
                </p>
                <Link href="/" className="text-sm text-muted-foreground hover:text-primary flex items-center justify-center gap-2 pt-2">
                    <ArrowLeft size={14} /> Back to Home
                </Link>
            </div>
        </div>
    );
}
