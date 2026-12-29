import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { changeMember } from '@/features/account';
import { forgetBookings } from '@/features/booking';
import { requestCode, signOut, verifyCode } from './authApi';

export const useRequestCode = () => useMutation({ mutationFn: requestCode });

export function useSignIn() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: verifyCode,
    onSuccess: (member) => changeMember(client, member),
  });
}

/** Signs out, goes home, and leaves nothing of this person behind in the tab. */
export function useSignOut() {
  const client = useQueryClient();
  const navigate = useNavigate();
  const isSignedOut = useRef(false);
  // The member is forgotten when the account has left the screen. Any earlier, and the account
  // would ask to sign in again instead of going home.
  useEffect(
    () => () => {
      if (isSignedOut.current) changeMember(client, null);
    },
    [client],
  );
  return useMutation({
    mutationFn: signOut,
    onSuccess: async () => {
      isSignedOut.current = true;
      await forgetBookings();
      await navigate('/');
    },
  });
}
