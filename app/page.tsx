import WarpEndSection from "@/components/WarpEndSection";

export default function Home() {
  return (
    <main>
      <section className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-white">Scroll Down</h1>
          <p className="mt-4 text-lg text-zinc-400">
            Experience the floating 3D tiles animation
          </p>
          <div className="mt-8 animate-bounce">
            <svg
              className="mx-auto h-8 w-8 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          </div>
        </div>
      </section>

      <WarpEndSection
        images={[
          "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1579762715118-a6f1d4b934f1?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1604871000636-074fa5117945?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1614850715649-1d0106293bd1?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=800&h=600&fit=crop",
        ]}
      />

      <section className="flex min-h-screen items-center justify-center bg-zinc-900">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-white">End of Demo</h2>
          <p className="mt-4 text-lg text-zinc-400">
            Scroll back up to replay the animation
          </p>
        </div>
      </section>
    </main>
  );
}
