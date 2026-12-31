/* MIT, Jaron Mohammed (LICENSE.txt). Direct browser implementation of
   biomech-teleop/demo/run_pipeline.py and JointKalman. All angles in
   the filter are radians. Plotting and error reports use degrees. */
'use strict';
const Tracking = (() => {
  const dt = .005, rad = Math.PI / 180, size = WALK.rate.length;
  const start = 4108, end = 4208;  // 20.540 s <= t < 21.040 s
  function curve(arr, phase) {
    const n = arr.length, x = ((phase % 1 + 1) % 1) * (n - 1);
    const i = Math.floor(x), t = x - i;
    const a = arr[(i - 1 + n) % n], b = arr[i], c = arr[(i + 1) % n], d = arr[(i + 2) % n];
    return .5 * (2*b + (-a+c)*t + (2*a-5*b+4*c-d)*t*t + (-a+3*b-3*c+d)*t*t*t);
  }
  function simulate(cut) {
    const truth = new Float64Array(size), pose = new Float64Array(size).fill(NaN);
    const fused = new Float64Array(size), last = new Int32Array(size);
    const q = 80**2;
    let theta = WALK.knee[0]*rad, rate = 0, xx = 1, xy = 0, yy = 1;
    // Scalar observation, with H = (1,0) for angle or (0,1) for angular rate.
    // Joseph covariance update, keeping the symmetric off-diagonal once.
    function observe(angle, z, variance) {
      const h = +angle, g = 1-h;
      const denom = (angle ? xx : yy) + variance;
      const a = (angle ? xx : xy) / denom, b = (angle ? xy : yy) / denom;
      const residual = z - (angle ? theta : rate);
      theta += a * residual;
      rate += b * residual;
      const u = 1-a*h, v = -a*g, w = -b*h, l = 1-b*g;
      const ap00 = u*xx + v*xy, ap01 = u*xy + v*yy;
      const ap10 = w*xx + l*xy, ap11 = w*xy + l*yy;
      xx = ap00*u + ap01*v + variance*a*a;
      xy = ap00*w + ap01*l + variance*a*b;
      yy = ap10*w + ap11*l + variance*b*b;
    }
    let seen = -1;
    for (let i=0; i<size; i++) {
      truth[i] = curve(WALK.knee, .95 * (i*dt));
      theta += rate*dt;
      xx += 2*xy*dt + yy*dt*dt + .25*q*dt**4;
      xy += yy*dt + .5*q*dt**3;
      yy += q*dt*dt;
      observe(false, WALK.rate[i]/1e7, .05**2);
      if (i % 7 === 0 && WALK.pose[i/7] !== null && !(cut && i>=start && i<end)) {
        const observation = WALK.pose[i/7]/1e7;
        observe(true, observation, (3*rad)**2);
        pose[i] = observation/rad;
        seen = i;
      }
      last[i] = seen;
      fused[i] = theta/rad;
    }
    function score(arr, mask) {
      let n=0, sum=0;
      for(let i=801;i<size;i++) {
        if(!Number.isFinite(mask[i]))continue;
        n++;
        sum += (truth[i]-arr[i])**2;
      }
      return { n, rmse: Math.sqrt(sum/n) };
    }
    const scores = {cam:score(pose,pose), joint:score(fused,pose), fused:score(fused,fused)};
    return { truth, pose, fused, last, scores };
  }
  return { simulate, curve, size, dt, start, end, rad };
})();
