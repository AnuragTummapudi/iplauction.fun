import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Join a room | iplauction.fun',
  robots: { index: false, follow: false },
};

export default async function RoomInvite({ params }) {
  const { code } = await params;
  redirect(`/join/${encodeURIComponent(code.toUpperCase())}`);
}
