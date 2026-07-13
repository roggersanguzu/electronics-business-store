import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
export const metadata={title:"Create Account"};
export default function RegisterPage(){return <div className="card p-7 sm:p-9"><h1 className="text-3xl font-black text-slate-900">Create account</h1><p className="mt-2 text-sm text-slate-500">Shop faster and receive real-time updates.</p><AuthForm mode="register"/><p className="mt-4 text-xs leading-5 text-slate-500">By creating an account you agree to the terms, privacy, and communication policies.</p><p className="mt-6 text-center text-sm text-slate-500">Already registered? <Link className="font-bold text-blue-600" href="/login">Sign in</Link></p></div>}
