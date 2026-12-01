import EncryptedText from '../components/EncryptedText.jsx'
import { VALID_ROUTES } from '../utils/router.js'
import { playConfirm, playNavTick } from '../utils/soundEffects.js'

function NotFound({ attemptedPath = '/desconocido', onNavigate, disabled = false }) {
  return (
    <section
      aria-labelledby="not-found-title"
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#050505]/80 px-5 pt-24 pb-16"
    >
      {/* Haz de luz rojo alerta estilo táctico (espejo del haz azul de Projects) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-full w-full -translate-x-1/2"
        style={{ filter: 'blur(34px)' }}
      >
        <div
          className="h-full w-full"
          style={{
            background:
              'linear-gradient(to bottom, rgba(214,45,50,0.34) 0%, rgba(214,45,50,0.12) 42%, rgba(59,112,176,0.05) 75%, transparent 100%)',
            clipPath: 'polygon(42% 0%, 58% 0%, 92% 100%, 8% 100%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        {/* Etiqueta diagonal de alerta estilo Persona 5 */}
        <div className="mb-5 inline-flex -skew-x-[18deg] border-2 border-[#D62D32] bg-[#D62D32]/15 px-4 py-1.5 shadow-[4px_4px_0px_rgba(0,0,0,0.95)]">
          <span className="flex skew-x-[18deg] items-center gap-2 font-mono text-[11px] font-bold tracking-[0.25em] text-[#D62D32] uppercase sm:text-xs">
            <span className="h-2 w-2 rounded-full bg-[#D62D32] animate-pulse" />
            SEÑAL PERDIDA · HTTP 404
          </span>
        </div>

        {/* Código 404 con aberración cromática rojo/azul */}
        <div className="relative select-none leading-none" aria-hidden="true">
          <span className="pointer-events-none absolute inset-0 -translate-x-1.5 -translate-y-1 font-mono text-7xl font-black tracking-[0.14em] text-[#D62D32]/75 sm:text-9xl">
            404
          </span>
          <span className="pointer-events-none absolute inset-0 translate-x-1.5 translate-y-1 font-mono text-7xl font-black tracking-[0.14em] text-[#3B70B0]/75 sm:text-9xl">
            404
          </span>
          <span className="relative font-mono text-7xl font-black tracking-[0.14em] text-zinc-100 drop-shadow-[6px_6px_0px_rgba(0,0,0,0.95)] sm:text-9xl">
            404
          </span>
        </div>

        {/* Título decodificable */}
        <h1
          id="not-found-title"
          className="mt-4 font-mono text-xl font-extrabold tracking-[0.22em] text-zinc-100 uppercase sm:text-2xl"
        >
          <EncryptedText
            text="SECTOR NO ENCONTRADO"
            revealedClassName="text-zinc-100"
            encryptedClassName="text-[#D62D32]"
            revealDelayMs={35}
            flipDelayMs={40}
          />
        </h1>

        <p className="mt-3 font-mono text-xs tracking-[0.15em] text-zinc-400 sm:text-sm">
          La ruta <span className="text-[#D62D32]">{attemptedPath}</span> no existe en el índice.
        </p>

        {/* Accesos rápidos a las subrutas válidas */}
        <div className="mt-8 w-full">
          <p className="mb-3 font-mono text-[11px] tracking-[0.25em] text-zinc-500 uppercase">
            Sectores disponibles — selecciona un destino
          </p>
          <nav
            aria-label="Rutas disponibles"
            className="grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {VALID_ROUTES.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onMouseEnter={() => !disabled && playNavTick()}
                onClick={() => {
                  if (disabled) return
                  playConfirm()
                  onNavigate?.(item.path)
                }}
                className="group cursor-pointer -skew-x-[14deg] border border-[#3B70B0]/50 bg-[#0d0d0d] px-3 py-2.5 text-left shadow-[4px_4px_0px_rgba(0,0,0,0.95)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3B70B0] hover:bg-[#142844] disabled:pointer-events-none disabled:opacity-60"
              >
                <div className="flex skew-x-[14deg] flex-col">
                  <span className="font-mono text-[10px] font-bold tracking-widest text-[#3B70B0] group-hover:text-white">
                    {item.code} · {item.path}
                  </span>
                  <span className="font-mono text-xs font-extrabold tracking-[0.15em] text-zinc-100 uppercase">
                    {item.label}
                  </span>
                </div>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  )
}

export default NotFound
