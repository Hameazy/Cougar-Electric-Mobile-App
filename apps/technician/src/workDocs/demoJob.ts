// Sample job for trying the forms locally. Only used when the app runs in
// development and the URL has ?demo=1 (same rule as the CE-44 navigation demo).
// Nothing here is ever written to Firebase.

export type WorkDocJob = {
  id: string;
  customerName: string;
  issue: string;
  address: string;
};

export const DEMO_WORK_DOC_JOB: WorkDocJob = {
  id: 'demo-job-not-in-firebase',
  customerName: 'Sarah M.',
  issue: 'Outlet not working · "Kitchen outlet stopped working this morning."',
  address: '6000 J Street, Sacramento, CA 95819',
};
