export default function NotFound() {
  return (
    <main className="club min-h-screen grid place-items-center text-center">
      <section className="paper">
        <p className="kicker">ChillChaska · 404</p>
        <h1 style={{position:'static', transform:'none', whiteSpace:'normal', fontSize:'clamp(36px,6vw,88px)'}}>
          Page not found
        </h1>
        <a className="action mt-8" href="/#menu">Browse the menu</a>
      </section>
    </main>
  )
}
