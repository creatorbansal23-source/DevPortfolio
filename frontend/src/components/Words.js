import React from 'react';

// One span per word so CSS can stagger them; real spaces keep it readable to screen readers and line wrapping.
export default function Words({ text }) {
  return text.split(' ').map((word, i) => (
    <React.Fragment key={i}>
      <span className="word"><span style={{ '--i': i }}>{word}</span></span>{' '}
    </React.Fragment>
  ));
}
