'use strict';
window.onload = function () {
  const ANIMDURATION = 2.5; // in seconds, no warranty

  const RADIUSMIN = 2;
  const RADIUSMAX = 10;
  const MARGIN = 1; // between dots

  let canv, ctx;
  let maxx, maxy;
  let events;

  let firstRun = true;

  /* shortcuts for Math */

  const mrandom = Math.random;
  const mfloor = Math.floor;
  const mround = Math.round;
  const mceil = Math.ceil;
  const mabs = Math.abs;
  const mmin = Math.min;
  const mmax = Math.max;

  const mPI = Math.PI;
  const mPIS2 = Math.PI / 2;
  const m2PI = Math.PI * 2;
  const msin = Math.sin;
  const mcos = Math.cos;
  const matan2 = Math.atan2;
  const mexp = Math.exp;

  const mhypot = Math.hypot;
  const msqrt = Math.sqrt;

  //-----------------------------------------------------------------------------
  // miscellaneous functions
  //-----------------------------------------------------------------------------

  function alea(min, max) {
    // random number [min..max[ . If no max is provided, [0..min[

    if (typeof max == 'undefined') return min * mrandom();
    return min + (max - min) * mrandom();
  }

  // - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

  function intAlea(min, max) {
    // random integer number [min..max[ . If no max is provided, [0..min[

    if (typeof max == 'undefined') {
      max = min;
      min = 0;
    }
    return mfloor(min + (max - min) * mrandom());
  } // intAlea

  // - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

  function randomOrder(n) {
    /* returns an array with values 0..n-1 in a random order */
    let ar = Array.from(new Array(n).keys());
    return arrayShuffle(ar);
  } // randomOrder

  // - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

  function arrayShuffle(array) {
    /* randomly changes the order of items in an array
   only the order is modified, not the elements
*/
    let k1, temp;
    for (let k = array.length - 1; k >= 1; --k) {
      k1 = intAlea(0, k + 1);
      temp = array[k];
      array[k] = array[k1];
      array[k1] = temp;
    } // for k
    return array;
  } // arrayShuffle

  // - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
  /* returns a function which returns an iterator.
  Iterator is used here in the sense defined at https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_Generators
  values returned are [x, y] with x = 0.. width - 1, y = 0..height - 1
  They all are returned exactly once before 'done' becomes true
  They are returned in a 'random' order.
*/

  function get2DShuffler(width, height) {
    let rndx = randomOrder(width);
    let rndy = randomOrder(height);
    let kx = 0,
      ky = 0;

    return {
      next: () => {
        if (ky >= height) return { done: true };
        let value = [rndx[kx], rndy[(kx + ky) % height]];
        ++kx;
        if (kx >= width) {
          kx = 0;
          ++ky;
        }
        return { value: value, done: false };
      }
    };
  } // get2DShuffler

  //--------------------------------------------------------------------
  //------------------------------------------------------------------------
  // S I M P L E X   N O I S E
  //------------------------------------------------------------------------
  /* simplified by Dillon https://codepen.io/Dillo
The original file contains noise2D, noise3D and noise4D
*/
  /*
   * A fast javascript implementation of simplex noise by Jonas Wagner
   *
   * Based on a speed-improved simplex noise algorithm for 2D, 3D and 4D in Java.
   * Which is based on example code by Stefan Gustavson (stegu@itn.liu.se).
   * With Optimisations by Peter Eastman (peastman@drizzle.stanford.edu).
   * Better rank ordering method by Stefan Gustavson in 2012.
   *
   *
   * Copyright (C) 2012 Jonas Wagner
   *
   * Permission is hereby granted, free of charge, to any person obtaining
   * a copy of this software and associated documentation files (the
   * "Software"), to deal in the Software without restriction, including
   * without limitation the rights to use, copy, modify, merge, publish,
   * distribute, sublicense, and/or sell copies of the Software, and to
   * permit persons to whom the Software is furnished to do so, subject to
   * the following conditions:
   *
   * The above copyright notice and this permission notice shall be
   * included in all copies or substantial portions of the Software.
   *
   * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
   * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
   * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
   * NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
   * LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
   * OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
   * WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
   *
   */
  (function () {
    'use strict';

    var F2 = 0.5 * (Math.sqrt(3.0) - 1.0),
      G2 = (3.0 - Math.sqrt(3.0)) / 6.0,
      F3 = 1.0 / 3.0,
      G3 = 1.0 / 6.0,
      F4 = (Math.sqrt(5.0) - 1.0) / 4.0,
      G4 = (5.0 - Math.sqrt(5.0)) / 20.0;

    function SimplexNoise(random) {
      if (!random) random = Math.random;
      this.p = new Uint8Array(256);
      this.perm = new Uint8Array(512);
      this.permMod12 = new Uint8Array(512);
      for (var i = 0; i < 256; i++) {
        this.p[i] = random() * 256;
      }
      for (i = 0; i < 512; i++) {
        this.perm[i] = this.p[i & 255];
        this.permMod12[i] = this.perm[i] % 12;
      }
    }
    SimplexNoise.prototype = {
      grad3: new Float32Array([
        1, 1, 0, -1, 1, 0, 1, -1, 0,

        -1, -1, 0, 1, 0, 1, -1, 0, 1,

        1, 0, -1, -1, 0, -1, 0, 1, 1,

        0, -1, 1, 0, 1, -1, 0, -1, -1
      ]),
      noise2D: function (xin, yin) {
        var permMod12 = this.permMod12,
          perm = this.perm,
          grad3 = this.grad3;
        var n0 = 0,
          n1 = 0,
          n2 = 0; // Noise contributions from the three corners
        // Skew the input space to determine which simplex cell we're in
        var s = (xin + yin) * F2; // Hairy factor for 2D
        var i = Math.floor(xin + s);
        var j = Math.floor(yin + s);
        var t = (i + j) * G2;
        var X0 = i - t; // Unskew the cell origin back to (x,y) space
        var Y0 = j - t;
        var x0 = xin - X0; // The x,y distances from the cell origin
        var y0 = yin - Y0;
        // For the 2D case, the simplex shape is an equilateral triangle.
        // Determine which simplex we are in.
        var i1, j1; // Offsets for second (middle) corner of simplex in (i,j) coords
        if (x0 > y0) {
          i1 = 1;
          j1 = 0;
        } // lower triangle, XY order: (0,0)->(1,0)->(1,1)
        else {
          i1 = 0;
          j1 = 1;
        } // upper triangle, YX order: (0,0)->(0,1)->(1,1)
        // A step of (1,0) in (i,j) means a step of (1-c,-c) in (x,y), and
        // a step of (0,1) in (i,j) means a step of (-c,1-c) in (x,y), where
        // c = (3-sqrt(3))/6
        var x1 = x0 - i1 + G2; // Offsets for middle corner in (x,y) unskewed coords
        var y1 = y0 - j1 + G2;
        var x2 = x0 - 1.0 + 2.0 * G2; // Offsets for last corner in (x,y) unskewed coords
        var y2 = y0 - 1.0 + 2.0 * G2;
        // Work out the hashed gradient indices of the three simplex corners
        var ii = i & 255;
        var jj = j & 255;
        // Calculate the contribution from the three corners
        var t0 = 0.5 - x0 * x0 - y0 * y0;
        if (t0 >= 0) {
          var gi0 = permMod12[ii + perm[jj]] * 3;
          t0 *= t0;
          n0 = t0 * t0 * (grad3[gi0] * x0 + grad3[gi0 + 1] * y0); // (x,y) of grad3 used for 2D gradient
        }
        var t1 = 0.5 - x1 * x1 - y1 * y1;
        if (t1 >= 0) {
          var gi1 = permMod12[ii + i1 + perm[jj + j1]] * 3;
          t1 *= t1;
          n1 = t1 * t1 * (grad3[gi1] * x1 + grad3[gi1 + 1] * y1);
        }
        var t2 = 0.5 - x2 * x2 - y2 * y2;
        if (t2 >= 0) {
          var gi2 = permMod12[ii + 1 + perm[jj + 1]] * 3;
          t2 *= t2;
          n2 = t2 * t2 * (grad3[gi2] * x2 + grad3[gi2 + 1] * y2);
        }
        // Add contributions from each corner to get the final noise value.
        // The result is scaled to return values in the interval [-1,1].
        return 70.0 * (n0 + n1 + n2);
      }
    };

    window.SimplexNoise = SimplexNoise;
  })();
  /* end of simplex noise */

  //--------------------------------------------------------------------
  //--------------------------------------------------------------------

  function startOver() {
    // dimensions of canvas

    maxx = window.innerWidth;
    maxy = window.innerHeight;

    if (canv.width != maxx) canv.width = maxx;
    if (canv.height != maxy) canv.height = maxy;

    canv.style.left = (window.innerWidth - canv.width) / 2 + 'px';
    canv.style.top = (window.innerHeight - canv.height) / 2 + 'px';

    return maxx > 100 && maxy > 100;
  } // function startOver

  //--------------------------------------------------------------------
  //--------------------------------------------------------------------
  let animate;
  {
    let animState = 0; // main animation / drawing

    let event;
    let radius, nbx, nby;
    let offsx, offsy;
    let iter;
    let step; // grid step : 2 * radius = margin
    let simplex;
    let hue = intAlea(360);
    let tInit; // nummber of dots by ms
    let cnt;
    let animDuration;
    let changeRadius;

    animate = function (tStamp) {
      let next;
      let simplexValue;
      let targetNb;

      requestAnimationFrame(animate);
      if (events.length > 0) {
        event = events.shift();
        if (event.event == 'reset' || event.event == 'click') {
          animState = 0;
        }
      }

      switch (
        animState // main animation / drawing
      ) {
        case 0:
          if (startOver()) {
            ++animState;

            animDuration = ANIMDURATION;
            if (firstRun) {
              firstRun = false;
              changeRadius = true;
            } // if firstRun

            if (changeRadius) {
              radius = intAlea(RADIUSMIN, RADIUSMAX);
              animDuration = 0.1; // fast for new Radius
              ctx.clearRect(0, 0, maxx, maxy);
            }
            changeRadius = !changeRadius;

            step = 2 * radius + MARGIN;
            nbx = mceil(maxx / step);
            nby = mceil(maxy / step);
            offsx = (maxx - (nbx - 1) * step) / 2;
            offsy = (maxy - (nby - 1) * step) / 2;
            iter = get2DShuffler(nbx, nby);
            simplex = new SimplexNoise();
            hue = (hue + 180 + intAlea(-90, 91)) % 360;
            tInit = tStamp;
            cnt = 0;
          }
          break;

        case 1:
          targetNb = (nbx * nby * (tStamp - tInit)) / 1000 / animDuration;
          for (let k = cnt; k < targetNb; ++k) {
            next = iter.next();
            if (next.done) {
              ++animState; // finished
              break;
            }
            simplexValue = simplex.noise2D(
              (next.value[0] / nbx) * 5,
              (next.value[1] / nbx) * 5
            ); // 0..1
            ctx.fillStyle = `hsl(${hue},100%,${50 + 40 * simplexValue}%)`;
            ctx.beginPath();
            ctx.arc(
              next.value[0] * step + offsx,
              next.value[1] * step + offsy,
              radius,
              0,
              m2PI
            );
            ctx.fill();
            ++cnt;
          } // for
      } // switch (animState)
    }; // animate
  } // scope for animate

  //--------------------------------------------------------------------

  function clickWindow() {
    events.push({ event: 'click' });
  } // clickWindow

  //--------------------------------------------------------------------

  // beginning of execution

  {
    canv = document.createElement('canvas');
    canv.style.position = 'absolute';
    canv.style.cursor = 'pointer';
    canv.setAttribute('title', 'click me');
    document.body.appendChild(canv);
    ctx = canv.getContext('2d');
  } // canvas creation

  document.addEventListener('click', clickWindow);
  events = [{ event: 'reset' }]; // to reset animate (and make events an Array)
  requestAnimationFrame(animate);
};
