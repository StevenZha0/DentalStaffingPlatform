// This file is modified with cursor and ChatGPT.

import PathCard from '../components/PathCard'
import './Landing.css'

export default function Landing({ onNavigate }) {
  return (
    <main className="landing-main landing-page">
      <section className="landing-hero" aria-labelledby="landing-title">
        <p className="eyebrow">Temporary staffing, simplified</p>
        <h1 id="landing-title">Smarter Staffing.</h1>
        <h1 id="landing-title">Better Communication.</h1>
        <p className="lead">
        Connect with verified dental hygienists, assistants, and associates — all in one platform designed for modern clinics.
        </p>
        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('register')}
          >
            Create an account
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => onNavigate('login')}
          >
            I already have an account
          </button>
        </div>
      </section>

      <section className="paths-section" aria-labelledby="paths-heading">
        <header className="landing-section-head">
          <h2 id="paths-heading">Choose your workflow</h2>
          <p className="landing-section-lead">
            Pick the path that matches how you will use the platform.
          </p>
        </header>
        <div className="path-grid">
          <PathCard
            title="I am looking for work"
            description="Create a candidate profile, upload your resume, and apply to shifts that match your skills."
            actionLabel="Register as a job seeker"
            onAction={() => onNavigate('register-user')}
          />
          <PathCard
            title="I am hiring"
            description="Register your business, post roles, and manage temporary staff from your dashboard."
            actionLabel="Register as a business"
            onAction={() => onNavigate('register-business')}
          />
        </div>
      </section>
    </main>
  )
}
