import { Helmet } from 'react-helmet-async';

import { TempyLandingView } from 'src/sections/tempy-landing/view';


const metadata = {
  title: 'Tempy - Find the right care. Compare bids, choose with confidence.',
  description:
    'Post your care or staffing requirements and compare bids from agencies, home care providers and independent professionals. Review rates, experience, feedback and verified credentials in one place.',
};

export default function Page() {
  return (
    <>
      <Helmet>
        <title>{metadata.title}</title>
        <meta name="description" content={metadata.description} />
      </Helmet>

      <TempyLandingView />
    </>
  );
}
