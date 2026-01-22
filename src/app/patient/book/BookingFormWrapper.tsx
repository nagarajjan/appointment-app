'use client';

import dynamic from 'next/dynamic';

const BookingForm = dynamic(() => import('./BookingForm'), {
    ssr: false,
    loading: () => <p className="p-4 text-center">Loading booking form...</p>
});

export default function BookingFormWrapper(props: any) {
    return <BookingForm {...props} />;
}
