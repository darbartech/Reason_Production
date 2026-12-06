import { redirect } from 'next/navigation';
import LoginForm from '@/components/admin/LoginForm';
import { currentStaffUser } from '@/lib/server/current-staff';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  if (await currentStaffUser()) redirect('/reasons_portal/admin_1593');
  return <LoginForm />;
}
