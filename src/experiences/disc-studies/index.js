import {useLayoutEffect, useRef} from 'react';
import logo from '../../images/logo.png';
import demo from './return.mp3';
import {mount} from './mount';
import './style.css';

export default function DiscStudies({onClose}) {
  const root = useRef(null);
  useLayoutEffect(() => mount(root.current, demo), []);
  return (
    <div ref={root} className="disc-studies">
      <header>
        <img className="mark" src={logo} alt="ROOM" />
        <nav aria-label="Listening tools">
          <input type="file" accept="audio/*" id="file" hidden />
          <button id="load">
            <svg viewBox="0 0 24 24">
              <path d="M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6" />
            </svg>
            Load audio
          </button>
          <button id="info" aria-label="About Disc Studies" title="About Disc Studies">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9.5" />
              <path d="M12 10.5v6m0-10v1.8" strokeWidth="2" />
            </svg>
          </button>
          <button id="expand" aria-label="Enter fullscreen" title="Enter fullscreen">
            <svg viewBox="0 0 24 24">
              <path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6" />
            </svg>
          </button>
          <button onClick={onClose} aria-label="Back to Labs" title="Back to Labs">
            <svg viewBox="0 0 24 24">
              <path d="M5 5l14 14M5 19 19 5" />
            </svg>
          </button>
        </nav>
      </header>
      <main>
        <canvas
          id="art"
          tabIndex="0"
          aria-label="Interactive disc. Drag or use arrow keys to pull. Press Enter to send a ripple."></canvas>
        <div id="unsupported" hidden>
          Enable WebGL 2 to see the disc. You can still play audio.
        </div>
        <section className="study" aria-label="Visual study">
          <div aria-live="polite" aria-atomic="true">
            <div className="index">
              Study <span id="number">01</span> <span className="dash">/</span> 03
            </div>
            <h1>Soft Disc</h1>
          </div>
          <div className="pager">
            <button id="prev" aria-label="Previous study" title="Previous study">
              <svg viewBox="0 0 24 24">
                <path d="M21 12H3m8-8-8 8 8 8" />
              </svg>
            </button>
            <button id="next" aria-label="Next study" title="Next study">
              <svg viewBox="0 0 24 24">
                <path d="M3 12h18m-8-8 8 8-8 8" />
              </svg>
            </button>
          </div>
        </section>
        <div className="guide">
          <svg viewBox="0 0 24 24">
            <path d="M7.5 13V4a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v3-2a1.5 1.5 0 0 1 3 0v3-1a1.5 1.5 0 0 1 3 0v4.5c0 4.8-2.2 7.5-6.2 7.5-3.4 0-4.5-1.5-6.6-4.4l-3.5-5a1.65 1.65 0 0 1 2.5-2.1L7.5 13Z" />
          </svg>
          <span id="gesture">Drag to bend</span>
        </div>
      </main>
      <footer>
        <audio src={demo} preload="auto" loop></audio>
        <button id="play" aria-label="Play" title="Play">
          <svg viewBox="0 0 24 24">
            <path fill="currentColor" stroke="none" d="M6 3.2 21 12 6 20.8Z" />
          </svg>
        </button>
        <div className="track">
          <strong id="name" dir="auto">
            Return Signal
          </strong>
          <span id="source">ROOM Original</span>
        </div>
        <div className="timeline">
          <time id="elapsed">00:00</time>
          <div className="wave">
            <canvas id="waveform"></canvas>
            <input type="range" id="seek" min="0" max="1" step=".01" defaultValue="0" disabled aria-label="Seek" />
          </div>
          <time id="duration">--:--</time>
        </div>
        <div className="volume">
          <button id="mute" aria-label="Mute" title="Mute">
            <svg viewBox="0 0 24 24">
              <path d="M3 9v6h4l6 5V4L7 9Z" />
              <path id="waves" d="M16 8q4 4 0 8m3-11q7 7 0 14" />
            </svg>
          </button>
          <input id="volume" type="range" min="0" max="1" defaultValue=".75" step=".01" aria-label="Volume" />
        </div>
      </footer>
      <div className="notice" role="status" hidden>
        <span></span>
        <button aria-label="Dismiss">×</button>
      </div>
      <div className="drop" hidden>
        Drop audio here
      </div>
      <dialog aria-labelledby="disc-help" onCancel={(event) => event.stopPropagation()}>
        <form method="dialog">
          <button aria-label="Close">×</button>
        </form>
        <div className="index">ROOM / 01–03</div>
        <h2 id="disc-help">Disc Studies</h2>
        <p>
          Three ways to play a ROOM disc. Start the loop and pull the surface. Tap to send a ripple through the grooves.
          Scroll to zoom.
        </p>
        <p>
          Bend Soft Disc to slow the track, pull Echo Stack apart to add delay, or twist Phase Bloom to sweep the
          filter. Release to return to the mix.
        </p>
        <p>Load a local audio file or drag it onto the disc. Playback and analysis stay in this browser.</p>
        <dl>
          <dt>Space</dt>
          <dd>Play or pause</dd>
          <dt>1 / 2 / 3</dt>
          <dd>Change study</dd>
          <dt>Arrow keys</dt>
          <dd>Pull the disc</dd>
          <dt>Enter</dt>
          <dd>Ripple the disc</dd>
        </dl>
        <button id="restore">Use original loop ↩</button>
      </dialog>
    </div>
  );
}
