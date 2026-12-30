# Deepak Bansal: developer portfolio

A single-page portfolio with a scroll-driven particle background: a double helix that turns into the stages of a complaint-processing pipeline, then a heartbeat trace.

## Tech stack

| Part | Uses |
|---|---|
| Frontend | React 18 (Create React App), plain CSS |
| 3D background | Three.js with custom shaders |
| Skills sphere | 2D canvas |
| Animations | CSS and IntersectionObserver |
| Fonts | Archivo and Source Sans 3 (Google Fonts) |
| Contact form | Web3Forms (no server of our own) |

There is no backend or database.

## Run locally

You need Node.js 18 or later.

```bash
cd frontend
npm install
npm start
```

The site opens at http://localhost:3000.

## Contact form

The form posts to [Web3Forms](https://web3forms.com), which emails the message to you. Get a free access key for your email address and put it in `web3formsKey` in `frontend/src/profile.json`. Without a key, the form shows an error with your email address instead. The key is safe to publish.

## Edit the content

Name, projects, freelance work, experience and skills all live in [`frontend/src/profile.json`](frontend/src/profile.json).

A project takes `name`, `summary` and `stack` (comma-separated), plus optionally:

- `url`: shows a "View code" link
- `site`: shows a "Visit the site" link
- `flow`: a list of steps; makes it the lead project and fills the pipeline section

## Project layout

```
frontend/src/
  App.js              page sections
  profile.json        all content
  index.css           all styles
  components/         contact form, skills sphere, text and number animations
  three/particles.js  particle background
```

## Build and deploy

```bash
cd frontend
npm run build
```

Host the `frontend/build` folder on any static host.
