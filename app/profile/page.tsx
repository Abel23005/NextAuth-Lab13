import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import Image from 'next/image';

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/signin');
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Perfil</h1>
        <div className="space-y-3">
          <p>
            <span className="font-semibold">Nombre:</span>{' '}
            {session?.user?.name}
          </p>
          <p>
            <span className="font-semibold">Email:</span>{' '}
            {session?.user?.email}
          </p>
          {session?.user?.image && (
            <div className="flex justify-center">
              <Image
                src={session.user.image}
                alt="Profile"
                width={100}
                height={100}
                className="w-16 h-16 rounded-full mt-4"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
