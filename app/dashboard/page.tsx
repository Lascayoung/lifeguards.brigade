export default function Home() {
  return (
    <main className="min-h-screen bg-black flex flex-col items-center justify-center p-8 text-center">
      <img 
        src="/logo.png" 
        alt="Life Guards Brigade" 
        className="w-48 md:w-64 max-w-full mb-6 object-contain" 
      />
      <p className="text-white max-w-md mb-8 text-lg">
        Share the video with temporary links.<br />
        Track who watched and how far they got.
      </p>
      <a
        href="/login"
        className="bg-lime-500 hover:bg-lime-400 text-black px-10 py-3 rounded-lg font-semibold transition text-lg"
      >
        Member Login
      </a>
      <p className="mt-8 text-sm text-lime-500">lifeguardsbrigade.com / your-name</p>
    </main>
  );
}
