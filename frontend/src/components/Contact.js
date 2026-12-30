import React, { useState } from 'react';
import Words from './Words';

const API = 'https://api.web3forms.com/submit';

export default function Contact({ email, github, formKey }) {
  const [status, setStatus] = useState(null); // null | 'sending' | 'sent' | error message

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus('sending');
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        // the access key is meant to be public: it can only send mail to the address it was issued to
        body: JSON.stringify({ access_key: formKey, from_name: 'Portfolio contact form', ...Object.fromEntries(new FormData(form)) }),
        signal: AbortSignal.timeout(30000),
      });
      const { success } = await res.json();
      if (!success) {
        setStatus(res.status === 429 ? 'Too many messages just now.' : 'Your message was not sent.');
        return;
      }
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('Your message was not sent.');
    }
  };

  const failed = status && status !== 'sending' && status !== 'sent';

  return (
    <section id="contact" className="contact">
      <div className="wrap">
        <div>
          <h2 className="reveal words"><Words text="Get in touch" /></h2>
          <p className="lead">Tell me about the role or project.</p>
          <div className="direct">
            <a href={`mailto:${email}`}>{email}</a>
            <a href={github}>GitHub profile</a>
          </div>
        </div>
        <form className="card" onSubmit={submit}>
          <label>Name <input name="name" autoComplete="name" required maxLength={120} /></label>
          <label>Email <input type="email" name="email" autoComplete="email" required /></label>
          <label>Subject (optional) <input name="subject" maxLength={160} /></label>
          <label>Message <textarea name="message" rows={5} required maxLength={4000} /></label>
          {/* spam trap: hidden from people, ticked by bots, rejected by Web3Forms */}
          <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" hidden />
          <button className="btn" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending' : 'Send message'}
          </button>
          {status === 'sent' && <p className="status" role="status">Message sent. Thank you.</p>}
          {failed && (
            <p className="status error" role="alert">
              {status} Please email <a href={`mailto:${email}`}>{email}</a> instead.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
