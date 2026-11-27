import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 pt-24 text-center">
      <img src="/img/carabinieri-logo-light.png" alt="" className="h-24 opacity-40" />
      <h1 className="mt-6 text-5xl uppercase">Pagina non trovata</h1>
      <p className="mt-3 text-notte-200">L'indirizzo che hai cercato non esiste o è stato spostato.</p>
      <Link to="/" className="btn-primary mt-8">
        Torna alla home
      </Link>
    </div>
  )
}
