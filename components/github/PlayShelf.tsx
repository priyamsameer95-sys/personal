'use client';

import { useState } from 'react';
import DemoLauncher from './DemoLauncher';
import styles from './play-shelf.module.css';

// A small interpretation of the colours of Tumult, the painting above.
const firstPalette = ['#233A36', '#427D86', '#DEC34A', '#F2DBA8', '#A33E29'];

const channels = [
  { name: 'Nature', colour: '#132C21' },
  { name: 'LoFi', colour: '#352039' },
  { name: 'Space', colour: '#13203B' },
  { name: 'Classic', colour: '#382115' },
];

function ChannelDial() {
  const [tuned, setTuned] = useState({ index: 0, offset: 37 });
  const { name, colour } = channels[tuned.index];

  function tune(direction: number) {
    const offset = Math.floor(Math.random() * 300);
    setTuned(previous => ({
      index: (previous.index + direction + channels.length) % channels.length,
      offset,
    }));
  }

  return <div className={styles.remote} role="group" aria-label="TV Surf channel controls"
    style={{ backgroundColor: colour }} onKeyDown={event => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      tune(event.key === 'ArrowUp' ? 1 : -1);
    }}>
    <div role="status" aria-atomic="true">
      <span>CH 0{tuned.index + 3}</span>
      <strong>{name}</strong>
      Start {Math.floor(tuned.offset / 60)}:{String(tuned.offset % 60).padStart(2, '0')}
    </div>
    <div>
      <button type="button" aria-label="Previous channel" onClick={() => tune(-1)}>CH −</button>
      <button type="button" aria-label="Next channel" onClick={() => tune(1)}>CH +</button>
    </div>
  </div>;
}

function Palette() {
  const [colours, setColours] = useState(firstPalette);
  const [message, setMessage] = useState('Inspired by Tumult. Tap a colour to copy its hex code.');

  async function copy(hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      setMessage(`Copied ${hex}`);
    } catch {
      setMessage(`Select and copy ${hex}`);
    }
  }

  function shuffle() {
    setColours(firstPalette.map(() =>
      '#' + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0').toUpperCase()
    ));
    setMessage('New colours. Tap one to copy its hex code.');
  }

  return <>
    <div role="group" aria-label="Five colours" className={styles.swatches}>
      {colours.map((hex, index) => (
        <button key={index} type="button" style={{ backgroundColor: hex }} onClick={() => copy(hex)}
          aria-label={`Copy ${hex}`} title={hex} />
      ))}
    </div>
    <p className={styles.note} role="status">{message}</p>
    <button className={styles.shuffle} type="button" onClick={shuffle}>Shuffle colours</button>
  </>;
}

export default function PlayShelf() {
  return <div className={styles.shelf}>
    <section className={styles.round}>
      <h3>Scrambl</h3>
      <p>Could two friends play the same puzzle without sharing a code?</p>
      <div className={styles.letters} aria-hidden="true">
        {['L', 'P', 'A', 'Y'].map(letter => <span key={letter}>{letter}</span>)}
      </div>
      <p className={styles.note}>I used the date to pick the words. You get 10 seconds per word.</p>
      <DemoLauncher title="Scrambl" path="/github-demos/scrambl/index.html" label="Play Scrambl" />
    </section>
    <section>
      <h3>TV Surf</h3>
      <p>Why do I enjoy stumbling into a show halfway through?</p>
      <ChannelDial />
      <p className={styles.note}>Simulated channels. No video playback.</p>
    </section>
    <section>
      <h3>Colour Palette</h3>
      <p>What colours would I never think to put together?</p>
      <Palette />
    </section>
  </div>;
}
