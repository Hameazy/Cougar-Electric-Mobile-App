import { router, type Href } from 'expo-router';

export type OnSiteRoute =
  | '/on-site/customer-details'
  | '/on-site/estimate-builder'
  | '/on-site/materials-used'
  | '/on-site/labor-hours'
  | '/on-site/photos'
  | '/on-site/customer-signature'
  | '/on-site/complete-job';

export type OnSiteLinkItem = {
  key: string;
  step: string;
  title: string;
  detail: string;
  icon: string;
  color: string;
  route: OnSiteRoute;
  isFinalStep?: boolean;
};

export const ON_SITE_LINKS: readonly OnSiteLinkItem[] = [
  {
    key: 'customer-details',
    step: '01',
    title: 'Customer Details',
    detail: 'View customer contact info, address, and reported issue',
    icon: '◉',
    color: '#65ABFF',
    route: '/on-site/customer-details',
  },
  {
    key: 'estimate-builder',
    step: '02',
    title: 'Estimate Builder',
    detail: 'Prepare scope of work and pricing estimate for approval',
    icon: '▤',
    color: '#F5B900',
    route: '/on-site/estimate-builder',
  },
  {
    key: 'materials-used',
    step: '03',
    title: 'Materials Used',
    detail: 'Record parts, breakers, wiring, and supplies installed',
    icon: '◫',
    color: '#F5B900',
    route: '/on-site/materials-used',
  },
  {
    key: 'labor-hours',
    step: '04',
    title: 'Labor Hours',
    detail: 'Log billable on-site technician labor time',
    icon: '◷',
    color: '#65ABFF',
    route: '/on-site/labor-hours',
  },
  {
    key: 'photos',
    step: '05',
    title: 'Photos',
    detail: 'Attach before, during, and completed work photos',
    icon: '◩',
    color: '#65ABFF',
    route: '/on-site/photos',
  },
  {
    key: 'customer-signature',
    step: '06',
    title: 'Customer Signature',
    detail: 'Capture customer sign-off on completed work',
    icon: '✎',
    color: '#F5B900',
    route: '/on-site/customer-signature',
  },
  {
    key: 'complete-job',
    step: '07',
    title: 'Complete Job',
    detail: 'Review documentation and mark the service job complete',
    icon: '✓',
    color: '#20CC79',
    route: '/on-site/complete-job',
    isFinalStep: true,
  },
] as const;

export function normalizeRequestId(
  value: string | string[] | undefined,
): string | undefined {
  const item = Array.isArray(value) ? value[0] : value;
  const trimmed = item?.trim();
  return trimmed ? trimmed : undefined;
}

export function buildOnSiteHref(
  pathname: OnSiteRoute | '/on-site',
  requestId?: string,
): Href {
  if (requestId) {
    return {
      pathname,
      params: { requestId },
    };
  }
  return pathname;
}

export function goBackToOnSite(requestId?: string) {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace(buildOnSiteHref('/on-site', requestId));
}
