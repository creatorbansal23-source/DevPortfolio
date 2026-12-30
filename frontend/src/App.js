import React, { useEffect, useRef } from 'react';
import Contact from './components/Contact';
import Constellation from './components/Constellation';
import Count from './components/Count';
import Words from './components/Words';
import profile from './profile.json';

const SKILL_NAMES = profile.skills.flatMap((s) => s.items.split(', '));
const PIPELINE = profile.projects.find((p) => p.flow);

function Project({ project }) {
  const { name, summary, stack, url, site, flow } = project;
  return (
    <article className={`card project reveal${flow ? ' lead-project' : ''}`}>
      <h3>{name}</h3>
      <p>{summary}</p>
      <p className="stack">{stack}</p>
      {url && <a href={url} aria-label={`View ${name} code`}>View code</a>}
      {site && <a href={site} aria-label={`Visit the ${name} site`}>Visit the site</a>}
    </article>
  );
}

export default function App() {
  const canvas = useRef(null);

  // The 3D code loads after the text, so it never delays the page.
  useEffect(() => {
    let stop = () => {};
    let gone = false;
    import('./three/particles')
      .then((m) => { if (!gone) stop = m.startParticles(canvas.current); })
      .catch(() => {});
    return () => { gone = true; stop(); };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    // Two observers: show just inside the viewport, reset only once well outside it,
    // so the 32px hidden offset can't flip an element back and forth at an edge.
    const show = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((e) => e.target.classList.remove('waiting', 'above'));
    }, { rootMargin: '0px 0px -10% 0px' });
    const reset = new IntersectionObserver((entries) => {
      entries.filter((e) => !e.isIntersecting).forEach((e) => {
        e.target.classList.toggle('above', e.boundingClientRect.top < 0);
        e.target.classList.add('waiting');
      });
    }, { rootMargin: '64px 0px' });
    document.querySelectorAll('.reveal').forEach((el) => {
      el.classList.add('waiting');
      show.observe(el);
      reset.observe(el);
    });
    return () => { show.disconnect(); reset.disconnect(); };
  }, []);

  return (
    <>
      <canvas ref={canvas} className="field" aria-hidden="true" />
      <a className="skip" href="#main">Skip to content</a>
      <header>
        <div className="wrap">
          <a className="brand" href="#main">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" /><path d="M3 12h5l2-6 4 12 2-6h5" /></svg>
            {profile.name}
          </a>
          <nav aria-label="Main">
            <a href="#projects">Projects</a>
            <a href="#freelance">Freelance</a>
            <a href="#experience">Experience</a>
            <a href="#skills">Skills</a>
            <a className="btn" href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="hero">
          <div className="wrap">
            <div className="col">
              <h1><Words text={profile.name} /></h1>
              <p className="role">{profile.title}</p>
              <a className="btn" href="#contact">Contact me</a>
              <ul className="index" aria-label="Projects">
                {profile.projects.map((p, i) => (
                  <li key={p.name} style={{ '--i': i }}><a href="#projects"><span>{p.name}</span><small>{p.stack.split(', ').slice(0, 2).join(' / ')}</small></a></li>
                ))}
              </ul>
            </div>
            <div className="col info">
              <h2>[about]</h2>
              <p>{profile.summary}</p>
              <h2>[now]</h2>
              <p><strong>{profile.current.company}.</strong> {profile.current.role}</p>
              <h2>[awards]</h2>
              <ul>{profile.awards.map((a) => <li key={a.name}>{a.name}, {a.date}</li>)}</ul>
              <h2>[connect]</h2>
              <p><a href={`mailto:${profile.email}`}>{profile.email}</a><br /><a href={profile.github}>GitHub profile</a></p>
            </div>
          </div>
        </section>

        <section id="pipeline" className="pipeline">
          <div className="wrap">
            <h2 className="reveal words"><Words text="From complaint to notification" /></h2>
            <p className="meta">How the {PIPELINE.name} works</p>
            <ol>{PIPELINE.flow.map((step, i) => <li className="reveal" style={{ '--i': i }} key={step}>{step}</li>)}</ol>
          </div>
        </section>

        <section className="stats" aria-label="Impact">
          <div className="wrap reveal">
            <dl>
              {profile.stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd><Count value={s.value} /></dd></div>)}
            </dl>
          </div>
        </section>

        <section id="projects">
          <div className="wrap">
            <h2 className="reveal words"><Words text="Projects" /></h2>
            <div className="grid two">
              {profile.projects.map((p) => <Project key={p.name} project={p} />)}
            </div>
          </div>
        </section>

        <section id="freelance">
          <div className="wrap">
            <h2 className="reveal words"><Words text="Freelance" /></h2>
            {profile.freelance.map((job) => (
              <article className="job reveal" key={job.client}>
                <div><h3>{job.client}</h3><p className="meta">{job.status}</p></div>
                <div>
                  <h3>{job.title}</h3>
                  <p>{job.summary}</p>
                  <p className="meta">{job.stack}</p>
                  {job.url && <a href={job.url}>Visit the site</a>}
                </div>
              </article>
            ))}
            <a className="btn" href="#contact">Hire me for a project</a>
          </div>
        </section>

        <section id="experience">
          <div className="wrap">
            <h2 className="reveal words"><Words text="Experience" /></h2>
            {profile.experience.map((job) => (
              <article className="job reveal" key={job.period}>
                <div><h3>{job.company}</h3><p className="meta">{job.period}</p></div>
                <div>
                  <h3>{job.title}</h3>
                  <ul>{job.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
                </div>
              </article>
            ))}
            <p className="edu">{profile.education}</p>
          </div>
        </section>

        <section id="skills" className="skills">
          <div className="wrap">
            <h2 className="reveal words"><Words text="Skills" /></h2>
            <Constellation names={SKILL_NAMES} />
            <div className="grid two four">
              {profile.skills.map((s) => <div key={s.group}><h3>{s.group}</h3><p>{s.items}</p></div>)}
            </div>
          </div>
        </section>

        <Contact email={profile.email} github={profile.github} formKey={profile.web3formsKey} />
      </main>

      <footer><div className="wrap">© {new Date().getFullYear()} {profile.name}</div></footer>
    </>
  );
}
