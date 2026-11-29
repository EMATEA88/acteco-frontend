
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const carouselImages = [
  { src: "B1.PNG" },
  { src: "B2.PNG" },
  { src: "B3.PNG" },
  { src: "B4.PNG" },
  { src: "B5.PNG" },
  { src: "B6.PNG" },
  { src: "B7.PNG" },
  { src: "B8.PNG" },
];

export default function Carousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Movimento automático a cada 5 segundos
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex(
        (prevIndex) => (prevIndex + 1) % carouselImages.length
      );
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const goToPrev = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? carouselImages.length - 1 : prevIndex - 1
    );
  };

  const goToNext = () => {
    setCurrentIndex(
      (prevIndex) => (prevIndex + 1) % carouselImages.length
    );
  };

  return (
    <div className="relative h-[220px] w-full overflow-hidden rounded-3xl border border-cyan-500/20 bg-[#0a2533] shadow-[0_15px_30px_rgba(10,37,51,0.5)] mb-12">

      {/* Imagens do carrossel */}
      <div
        className="absolute inset-0 flex transition-transform duration-500 ease-in-out"
        style={{
          transform: `translateX(-${currentIndex * 100}%)`,
        }}
      >
        {carouselImages.map((image, index) => (
          <div
            key={index}
            className="relative flex h-full min-w-full items-center justify-center"
          >
            <img
              src={image.src}
              alt={`Banner ${index + 1}`}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </div>
        ))}
      </div>

      {/* Indicadores */}
      <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
        {carouselImages.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            aria-label={`Ir para imagem ${index + 1}`}
            className={`
              h-1.5 rounded-full transition-all duration-300
              ${
                currentIndex === index
                  ? "w-3 bg-cyan-400 shadow-sm shadow-cyan-400/50"
                  : "w-1.5 bg-cyan-200/40"
              }
            `}
          />
        ))}
      </div>

      {/* Navegação anterior */}
      <button
        onClick={goToPrev}
        aria-label="Imagem anterior"
        className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-xl border border-cyan-500/20 bg-[#0a2533]/70 p-2 text-cyan-200 shadow-sm transition hover:bg-[#0e364a] hover:text-white"
      >
        <ChevronLeft size={18} />
      </button>

      {/* Navegação seguinte */}
      <button
        onClick={goToNext}
        aria-label="Próxima imagem"
        className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-xl border border-cyan-500/20 bg-[#0a2533]/70 p-2 text-cyan-200 shadow-sm transition hover:bg-[#0e364a] hover:text-white"
      >
        <ChevronRight size={18} />
      </button>

    </div>
  );
}
