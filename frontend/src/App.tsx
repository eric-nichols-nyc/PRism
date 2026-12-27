export default function App() {
  return (
    <>
      <header>
        <div className="brand">
          <img src="/favicon.svg" width="28" height="28" alt="" />
          PRism
        </div>
        <span className="scope">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" />
            <ellipse cx="12" cy="12" rx="4" ry="9.5" />
            <path d="M2.5 12h19" />
          </svg>
          Public repositories only
        </span>
      </header>
      <main>
        <h1>Review a pull request</h1>
        <p className="summary">
          Three specialists review your code. <span>A lead reviewer checks their findings.</span>
        </p>
        <form noValidate onSubmit={event => event.preventDefault()}>
          <label className="url-field">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .6a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.3.8-.6v-2.3c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11 11 0 0 1 5.9 0C17.3 4.7 18.3 5 18.3 5c.6 1.7.2 2.9.1 3.2.7.8 1.2 1.9 1.2 3.2 0 4.5-2.8 5.5-5.4 5.8.4.4.8 1.1.8 2.2v3.4c0 .3.2.7.8.6A11.7 11.7 0 0 0 12 .6Z" />
            </svg>
            <input
              type="url"
              aria-label="GitHub pull request URL"
              placeholder="https://github.com/owner/repo/pull/123"
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <button type="button" aria-disabled="true" aria-describedby="availability">
            Preview
          </button>
        </form>
        <p id="availability">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 11v5m0-9v.2" />
          </svg>
          Preview is unavailable. Your URL stays on this page.
        </p>
      </main>
    </>
  )
}
