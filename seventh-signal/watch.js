// The clock only moves on explicit advance. Views and pacing never change the route.
(() => {
  'use strict';
  const browser = typeof module === 'undefined';
  const nav = browser ? Navigation07 : require('./navigation.js');
  const launch = browser ? Launch : require('../sixth-signal/launch.js');
  const sky = globalThis.Sky06;

  class Watch {
    constructor(id) {
      this.id = id;
      this.p = launch.profile(id);
      this.turns = (this.p.ignite - this.p.insert) / this.p.period;
      this.prediction = null;
      this.log = [];
      this.route = null;
      this.time = this.p.insert;
      this.mid = sky[id].mid;
      this.end = sky[id].end;
      this.stops = [this.p.insert, this.p.ignite, this.mid,
        ...[60,45,30,15,10,0].map(min => this.end - 60 * min)];
    }
    get stage() {
      if (this.time < this.p.ignite) return 'orbit';
      if (this.time < this.mid) return 'restart';
      if (this.time < this.end - 3600) return 'correction';
      if (this.time < this.end - 900) return 'sight';
      if (this.time < this.end) return 'contact';
      return 'finish';
    }
    get next() {
      if (!this.prediction || (this.time === this.mid && this.route === null)) return null;
      return this.stops.find(t => t > this.time) ?? null;
    }
    get reading() {
      return this.log.findLast(item => item.type === 'reading');
    }
    get firstReport() {
      return this.log.find(item => item.type === 'report' && item.status === 'sent' && item.reading.ready);
    }
    observe() {
      return nav.observe(this.id, this.time, this.route !== false);
    }
    predict(n) {
      if (this.prediction || ![1,2].includes(n)) return;
      this.prediction = n;
      this.log.push({type:'turns', time:this.time, n});
    }
    choose(corrected) {
      if (this.time !== this.mid || this.route !== null || typeof corrected !== 'boolean') return;
      this.route = corrected;
      this.log.push({type:'burn', time:this.time, corrected});
    }
    // dt is mission seconds. Never spend the remainder beyond a crew stop.
    advance(dt) {
      const next = this.next;
      if (next === null || !(dt > 0)) return;
      this.time = Math.min(next, this.time + dt);
    }
    // Retain the finite departure burn during the tour. Residual time may
    // cross rate boundaries but never a crew stop.
    tick(seconds,real) {
      const stop=this.next;
      if(stop===null)return;
      if(real){ this.advance(seconds); return; }
      const {ignite,tli}=this.p;
      const prev=this.stops[this.stops.indexOf(stop)-1];
      const legs=stop===this.mid ?
        [[ignite,tli,6],[tli,tli+650,2],[tli+650,this.mid,8]] :
        [[prev,stop,12]];
      for(const [a,b,wall] of legs) {
        if(this.time>=b)continue;
        const rate=(b-a)/wall;
        const remaining=(b-this.time)/rate;
        if(seconds<remaining){this.advance(seconds*rate);break;}
        this.time=b;
        seconds-=remaining;
      }
    }
    measure() {
      if (!['sight','contact'].includes(this.stage) || this.reading?.time === this.time) return;
      const reading = {type:'reading', time:this.time, ...nav.measure(this.observe())};
      this.log.push(reading);
      return reading;
    }
    get lastValid() {
      return this.log.findLast(item => item.type === 'reading' && item.angle !== null);
    }
    get canSend() {
      return this.lastValid && this.time < this.end &&
        !this.log.some(item=>item.type==='report' && item.time===this.time && item.reading===this.lastValid);
    }
    send() {
      if (!this.canSend) return;
      const visibility = this.observe().earthView;
      const report = {type:'report', time:this.time, reading:this.lastValid,
        status:visibility==='clear' ? 'sent' : visibility==='partial' ? 'uncertain' : 'held'};
      this.log.push(report);
      return report;
    }
    // Replay replaces the current watch, never splicing one route's log into the other.
    replay() {
      const other = new Watch(this.id);
      other.predict(this.prediction);
      other.advance(Infinity);
      other.advance(Infinity);
      return other;
    }
  }
  if (browser) globalThis.Watch07 = Watch;
  else module.exports = Watch;
})();
