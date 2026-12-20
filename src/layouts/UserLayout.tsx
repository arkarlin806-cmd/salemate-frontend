import { Outlet } from 'react-router-dom';
import UserNavbar from '../components/user/UserNavbar';
import UserFooter from '../components/user/UserFooter';

export default function UserLayout() {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
            <UserNavbar />

            <main className="flex-1">
                <Outlet />
            </main>

            <UserFooter />
        </div>
    );
}