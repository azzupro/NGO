import PageLoader from '@/components/ui/page-loader';

export default function SiteLoading() {
  return <PageLoader label="Loading the site" minDuration={400} />;
}
