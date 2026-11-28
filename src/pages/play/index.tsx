import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Header from '@components/Header';
import Main from '@components/Main';
import Footer from '@components/Footer';
import { useSoundboard } from '@/hooks/useSoundboard';

/** "/play": the soundboard. Only for signed-in users. */
const Play = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const soundboard = useSoundboard(session?.user.id);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  return (
    <div className="min-h-screen bg-discord-dark text-white flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center text-center">
        <Main {...soundboard} />
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
};

export default Play;
