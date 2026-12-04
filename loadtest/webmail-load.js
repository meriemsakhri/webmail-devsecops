// k6 test for the Roundcube Webmail
// PROFILE=load   (default): realistic traffic, 100 VUs, ~1 s think time
// PROFILE=stress           : 300 VUs, ~0.1 s think time, to find the limits
import http from 'k6/http';
import { check, sleep } from 'k6';
import exec from 'k6/execution';

const BASE = __ENV.BASE_URL || 'http://192.168.232.129:8080';
const PROFILE = __ENV.PROFILE || 'load';

const USERS = [
  { user: 'alice@lab.local', pass: 'alice123' },
  { user: 'bob@lab.local',   pass: 'bob123' },
];

const PROFILES = {
  demo: {
    think: [0.5, 1.0],
    duration: '2m30s',
    stages: [
      { duration: '30s', target: 100 },
      { duration: '1m30s', target: 100 },
      { duration: '30s', target: 0 },
    ],
  },
  load: {
    think: [0.5, 1.0],                 // 0.5 - 1.5 s between requests
    duration: '8m',
    stages: [
      { duration: '1m', target: 30 },
      { duration: '2m', target: 30 },
      { duration: '1m', target: 100 },
      { duration: '3m', target: 100 },
      { duration: '1m', target: 0 },
    ],
  },
  stress: {
    think: [0.05, 0.1],                // 0.05 - 0.15 s between requests
    duration: '8m',
    stages: [
      { duration: '1m', target: 100 },
      { duration: '2m', target: 300 },
      { duration: '4m', target: 300 },  // hold peak long enough for alerts (for: 2m)
      { duration: '1m', target: 0 },
    ],
  },
};
const P = PROFILES[PROFILE];

export const options = {
  scenarios: {
    visitors: {
      executor: 'ramping-vus',
      exec: 'visitor',
      startVUs: 0,
      stages: P.stages,
      gracefulRampDown: '10s',
    },
    mail_users: {
      executor: 'constant-vus',
      exec: 'mailUser',
      vus: 2,
      duration: P.duration,
    },
  },
  // Same SLOs for both profiles: in stress mode we EXPECT them to be broken
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1000'],
    checks: ['rate>0.99'],
  },
};

export default function () {
  visitor();
}

export function visitor() {
  const res = http.get(`${BASE}/`, { tags: { page: 'login' } });
  check(res, {
    'login page is 200': (r) => r.status === 200,
    'login form present': (r) => r.body && r.body.includes('rcmloginuser'),
  });
  sleep(P.think[0] + Math.random() * P.think[1]);
}

export function mailUser() {
  const me = USERS[(exec.vu.idInTest - 1) % USERS.length];

  if (exec.vu.iterationInScenario === 0) {
    const page = http.get(`${BASE}/`, { tags: { page: 'login' } });
    const m = page.body ? page.body.match(/name="_token" value="([^"]+)"/) : null;
    const res = http.post(`${BASE}/?_task=login`, {
      _token: m ? m[1] : '',
      _task: 'login',
      _action: 'login',
      _timezone: 'Europe/Paris',
      _url: '',
      _user: me.user,
      _pass: me.pass,
    }, { tags: { page: 'login_submit' } });
    check(res, {
      'logged in': (r) => r.status === 200 && r.url.includes('_task=mail'),
    });
  }

  const inbox = http.get(`${BASE}/?_task=mail&_mbox=INBOX`, { tags: { page: 'inbox' } });
  check(inbox, { 'inbox is 200': (r) => r.status === 200 });
  sleep(1 + Math.random());

  const contacts = http.get(`${BASE}/?_task=addressbook`, { tags: { page: 'contacts' } });
  check(contacts, { 'contacts is 200': (r) => r.status === 200 });
  sleep(1 + Math.random());
}
