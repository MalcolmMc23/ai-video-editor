'use client';

import { useState } from 'react';
import { useUser } from '@clerk/nextjs';

export default function WaitlistPage() {
  const { user, isLoaded } = useUser();
  const [isJoining, setIsJoining] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleJoinWaitlist = async () => {
    if (!isLoaded || !user) {
      setError('Please sign in to join the waitlist');
      return;
    }

    setIsJoining(true);
    setError(null);

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to join waitlist');
      }

      setHasJoined(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#174D38] via-[#174D38] to-transparent text-white flex items-center justify-center">
      <div className="text-center px-4">
        {hasJoined ? (
          <>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-center px-4 text-white drop-shadow-lg">
              You're on the list!
            </h1>
            <p className="mt-3 block text-white/90 text-center text-base sm:text-lg px-4 max-w-xl drop-shadow-md">
              We'll notify you when Anni Video is ready.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-center px-4 text-white drop-shadow-lg">
              Want to get notified when the waitlist is done?
            </h1>
            <div className="mt-8 flex flex-col items-center">
              <button
                onClick={handleJoinWaitlist}
                disabled={isJoining || !isLoaded}
                className="bg-white hover:bg-white/90 text-[#174D38] px-8 py-4 rounded-lg font-medium text-lg shadow-lg transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isJoining ? 'Joining...' : 'Join the waitlist?'}
              </button>
              {error && (
                <p className="mt-4 text-red-200 text-sm">{error}</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
