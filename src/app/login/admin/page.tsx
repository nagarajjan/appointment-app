import Link from 'next/link';
import { ArrowLeft, Shield } from 'lucide-react';
import { loginUser } from '@/app/actions';

export default function AdminLogin() {
    return (
        <div className="space-y-6">
            <div className="space-y-2 text-center">
                <div className="flex justify-center">
                    <div className="p-3 bg-red-500/10 rounded-full">
                        <Shield className="w-8 h-8 text-red-500" />
                    </div>
                </div>
                <h1 className="text-2xl font-semibold tracking-tight">Admin Portal</h1>
                <p className="text-sm text-muted-foreground">Secure access for administrators</p>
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
                        placeholder="admin@hospital.com"
                        required
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="password">
                        Password
                    </label>
                    <input
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        id="password"
                        type="password"
                        name="password"
                        placeholder="Any password works"
                        required
                    />
                </div>
                <button
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-red-500 text-white hover:bg-red-600 h-10 px-4 py-2 w-full"
                    type="submit"
                >
                    Authenticate
                </button>
            </form>
            <div className="text-center">
                <Link href="/" className="text-sm text-muted-foreground hover:text-primary flex items-center justify-center gap-2">
                    <ArrowLeft size={14} /> Back to Home
                </Link>
            </div>
        </div>
    );
}
